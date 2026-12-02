// Actual native final-decision body plus the actual signed planner, bundle,
// snapshots, balances and rollups. Policy/mail remain local fixture adapters.
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {runtime,payload} from './test-po-reallocation-backend.mjs';

function submitted(options,setup=()=>{}){const r=runtime(),p=payload(options);setup(r,p);const saved=r.call(p);assert.equal(saved.success,true,JSON.stringify(saved));return {r,p,saved};}
function approve(h,index=0){const {r,p,saved}=h,role=saved.snapshot.approvalBundle.rows[index].role,[user,actor]={VP:['vp','19'],CFO:['normal-cfo','12'],COO:['coo','20']}[role];r.c.zoho.loginuser=user;return r.run('handlePurchaseOrderApproval',{action:'Approve',id:saved.snapshot.id,budgetId:'61',approvalId:saved.snapshot.approvalBundle.rows[index].id,expectedRevision:p.token,note:'',userAccessId:actor});}
function business(r){return Object.fromEntries(['Payment_Request','PO_Item','Budget_Modification','Budget_Approvals','Approval_Route_Snapshot','Budget_Item','Budget_Category','Add_Budget'].map(name=>[name,r.tables()[name]]));}
function deniedFinal(h){const before=business(h.r),rollups=h.r.c.rollups,out=approve(h,1);assert.equal(out.success,false,JSON.stringify(out));assert.equal(out.writeState,'not-started');assert.match(out.error,/no longer funds|availability|unavailable/);assert.deepEqual(business(h.r),before,'failed financial preflight cannot record a decision or modify its captured financial records');assert.equal(h.r.c.rollups,rollups);assert.equal(h.r.tables().PO_Phase_Lock.length,0,'known prewrite refusal releases its own decision lock');return out;}

// A donor shift after submission must not be approved solely because the
// aggregate still funds the PO. The first approval still routes as before.
let h=submitted();h.r.c.tables.Budget_Item[0].Labor_Budget=4999;h.r.c.tables.Budget_Item[0].Materials_Budget=9001;
assert.equal(approve(h).success,true,'ordinary nonfinal approval does not impose the final financial gate');deniedFinal(h);
h.r.c.tables.Budget_Item[0].Labor_Budget=5000;h.r.c.tables.Budget_Item[0].Materials_Budget=9000;
assert.equal(approve(h,1).success,true,'restored native funding permits a fresh final approval without replaying the earlier step');
h=submitted({amount:'35000.00',deltas:['-5000.00','-9000.00','-20000.00','35000.00','0.00']});assert.equal(approve(h).success,true);assert.equal(approve(h,1).success,true,'valid net-increase funding reaches final approval through the same gate');assert.equal(h.r.tables().Budget_Item[0].Revised_Final,35000);

// A net-zero transfer still has gross donor changes to protect.
h=submitted({amount:'34000.00',deltas:['-5000.00','-9000.00','-20000.00','34000.00','0.00']});assert.equal(approve(h).success,true);h.r.c.tables.Budget_Item[0].Labor_Budget=4999;h.r.c.tables.Budget_Item[0].Materials_Budget=9001;deniedFinal(h);

// Positive pending credit attached to another PO is not approved donor money.
// Both native requests are valid when made, but the donor transfer waits until
// the other request's approved increase replaces its provisional credit.
h=submitted();const other=payload({amount:'10.00',deltas:['10.00','0.00','0.00','0.00','0.00'],token:'reallocation-second-po-000001'});
other.lines[0].costElement='1';other.lines[0].costCode='C_EP01-3245-1';other.expectedBalances['71']='100000';other.expectedPendingModifications['71']='-100000';Object.assign(other.expectedComponentPendingModifications,{'71|1':'-500000','71|2':'-900000','71|3':'-2000000','71|4':'3300000'});other.expectedComponentBalances['71|4']='-3300000';
const otherSaved=h.r.call(other);assert.equal(otherSaved.success,true,JSON.stringify(otherSaved));assert.equal(approve(h).success,true);deniedFinal(h);

// Aggregate funding is checked independently of any one component.
h=submitted();assert.equal(approve(h).success,true);h.r.c.tables.Budget_Item[0].Budget_Ttl=33999;deniedFinal(h);

// Notification retry remains available to its assigned approver without
// general budget editing, even when a later final approval would be refused.
h=submitted();assert.equal(approve(h).success,true);h.r.c.tables.Budget_Item[0].Labor_Budget=4999;h.r.c.tables.Budget_Item[0].Materials_Budget=9001;h.r.c.zoho.loginuser='normal-cfo';h.r.c.tables.User_Access.find(user=>user.ID===12).Edit_All_Budgets=false;h.r.c.tables.Budget_Approvals[1].Sent_Date=null;
const retried=h.r.run('handlePurchaseOrderApproval',{action:'RetryEmail',id:h.saved.snapshot.id,budgetId:'61',approvalId:h.saved.snapshot.approvalBundle.rows[1].id,expectedRevision:h.p.token,note:'',userAccessId:'12'});assert.equal(retried.success,true,JSON.stringify(retried));assert.equal(retried.snapshot.approvalState,'Pending');assert.equal(h.r.tables().Budget_Modification[0].Status,'Submitted');

// An unrelated item's unknown historic element allocation is outside this
// final-decision scope; selected items and changed elements remain the gate.
h=submitted();h.r.c.tables.Budget_Item.push({ID:72,Budget:61,Budget_Category:81,Template_Item:false,Cost_Code:3246,Budget_Ttl:100,Revised_Final:100});h.r.c.tables.Payment_Request.push({ID:302,Budget:61,Request_Type:'Purchase Order',Budget_Item:72,Request_Amount:10,Element:null,PO_Revision:''});assert.equal(approve(h).success,true);assert.equal(approve(h,1).success,true);

// The production line limit and phase size are independent sources of work.
const capacityCases=[
  {name:'250-line PO',lines:250,items:5,used:5,history:0},
  {name:'short PO on a busy phase',lines:1,items:227,used:1,history:120}
];
for(const scenario of capacityCases){
  const selectedItems=Array.from({length:scenario.used},(_,index)=>String(71+index));
  const fixture=submitted(undefined,(r,p)=>{
    const [line]=p.lines;
    p.reallocation.items[0].components["4"]=(33000/scenario.used).toFixed(2);
    p.lines=Array.from({length:scenario.lines},(_,index)=>{
      const codeIndex=index%scenario.used;
      return {...line,key:'capacity-'+index,budgetItemId:selectedItems[codeIndex],costCode:'C_EP01-'+(3245+codeIndex)+'-4',finalAmount:scenario.lines===250?'132.00':line.finalAmount};
    });
    for(let index=1;index<scenario.items;index++){
      const selected=index<scenario.used;
      const id=71+index;
      const base=selected?7000:100;
      r.c.tables.Budget_Item.push({...r.c.tables.Budget_Item[0],ID:id,Cost_Code:3245+index,Budget_Ttl:base,Revised_Final:base,Labor_Budget:selected?0:base,Materials_Budget:0,Equipment_Budget:0,Subcontractor_Budget:selected?base:0});
      if(selected){
        p.expectedBalances[id]='700000';
        p.expectedPendingModifications[id]='0';
        p.expectedComponentBalances[id+'|4']='700000';
        p.expectedComponentPendingModifications[id+'|4']='0';
      }
    }
  });
  for(let index=0;index<scenario.history;index++){
    fixture.r.c.tables.Payment_Request.push({ID:600+index,Budget:61,Request_Type:'Purchase Order',Budget_Item:72+index,Request_Amount:5,Element:'1',PO_Revision:''});
  }
  assert.equal(approve(fixture).success,true,scenario.name);
  vm.runInContext(`
    var finalBalanceScopes=[],finalOutcomeCalls=0;
    var originalScopedBalances=thisapp.poBudgetBalancesForItems;
    thisapp.poBudgetBalancesForItems=function(budgetId,items){
      finalBalanceScopes.push({budgetId,items});
      return originalScopedBalances(budgetId,items);
    };
    thisapp.poBudgetBalances=function(){throw Error('Final approval cannot use the full balance reader');};
    var originalOutcome=thisapp.sendPurchaseOrderOutcomeEmail;
    thisapp.sendPurchaseOrderOutcomeEmail=function(...args){finalOutcomeCalls++;return originalOutcome(...args);};
  `,fixture.r.c);
  const final=approve(fixture,1);
  assert.equal(final.success,true,scenario.name+': '+JSON.stringify(final));
  assert.equal(final.writeState,'verified');
  assert.equal(final.snapshot.approvalState,'Approved');
  assert.equal(final.snapshot.lines.length,scenario.lines);
  assert.equal(final.snapshot.amount,'33000.00');
  assert.deepEqual(JSON.parse(JSON.stringify(fixture.r.c.finalBalanceScopes)),[{budgetId:'61',items:selectedItems},{budgetId:'61',items:['71']}]);
  assert.equal(fixture.r.c.finalOutcomeCalls,1);
  const saved=fixture.r.tables();
  assert.equal(saved.Budget_Modification[0].Status,'Approved');
  assert.equal(saved.Budget_Item[0].Revised_Final,33000/scenario.used);
  assert.equal(saved.Add_Budget[0].Modified_Final_Grand_Total,33000/scenario.used+(scenario.used-1)*7000+(scenario.items-scenario.used)*100);
  assert.equal(saved.PO_Phase_Lock.length,0);
  console.log('PO final approval capacity: '+scenario.name+' passed ('+scenario.items+' budget items, '+scenario.history+' historic POs).');
}

console.log('PO final reallocation approval: actual native locked prewrite check, shifted donor budgets, gross zero-net transfers, pending-credit donor exclusion, aggregate funding, no partial decision/rollup/lock, scoped unrelated data and unchanged nonfinal/assigned notification behavior passed.');
