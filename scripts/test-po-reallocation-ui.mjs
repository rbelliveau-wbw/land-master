import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

// Actual shipped UI adapters/save functions; deterministic DOM surfaces and
// native-shaped DTOs only. No browser, Creator writes or notifications.
const source=fs.readFileSync('widgets/budget-manager/src/app/po-ui.js','utf8');
const CONTRACT='po-reallocation-v1',ITEM='90071992547409931',BUDGET='90071992547409930';
const clone=value=>JSON.parse(JSON.stringify(value));
const zeros=()=>({'1':'0.00','2':'0.00','3':'0.00','4':'0.00','5':'0.00'});
function helper(name){const start=source.search(new RegExp('    (?:async )?function '+name+'\\('));assert.ok(start>=0,name);const next=/\n    (?:async )?function /.exec(source.slice(start+1));assert.ok(next,name+' end');return source.slice(start,start+1+next.index);}
function native(){return {budgetItemId:ITEM,reallocationContract:CONTRACT,componentBaselineAvailable:true,issuedComponentsAllocated:true,unallocatedIssuedCents:'0',unallocatedModificationCents:'0',unallocatedModificationCount:0,finalCents:'3400000',modCents:'0',issuedCents:'0',availableCents:'3400000',pendingModificationCents:'0',subdivisionCode:'EP01',minorCode:'3240',componentBalances:['2000000','0','0','1400000','0'].map((value,index)=>({costElement:String(index+1),finalCents:value,modCents:'0',issuedCents:'0',availableCents:value,pendingModificationCents:'0',pendingReductionCents:'0'}))};}
function surface(){
  const nodes=new Map(),events={};let html='',rebuilds=0;
  return {events,nodes,hidden:false,get rebuilds(){return rebuilds;},get innerHTML(){return html;},set innerHTML(value){html=value;rebuilds++;},addEventListener(name,fn){events[name]=fn;},querySelector(selector){if(!nodes.has(selector))nodes.set(selector,{innerHTML:'',textContent:'',hidden:false,dataset:{},setAttribute(name,value){this[name]=value;},classList:{toggle(){}},contains(){return false;}});return nodes.get(selector);}};
}
function fixture(){
  const host=surface(),sends=[],errors=[],changes=[],timers=new Map();let timer=0,creation=true,editor=false,busy=false;
  const c=vm.createContext({setTimeout:fn=>{timers.set(++timer,fn);return timer;},clearTimeout:id=>timers.delete(id)});c.root=c;
  for(const filename of ['po-domain.js','po-reallocation.js','po-reallocation-ui.js'])vm.runInContext(fs.readFileSync('widgets/budget-manager/src/app/'+filename,'utf8'),c);
  c.model={id:'90071992547409938',revision:'native-draft',budgetId:BUDGET,vendorId:'90071992547409937',vendors:[{ID:'90071992547409937'}],amount:'33000.00',description:'Fixture PO',requestDate:'2026-11-09',dateNeeded:'2026-11-11',loadState:'loaded',status:'Draft',commitmentState:'None',approvalState:'Not Configured',canEditDraft:true,editable:false,balanceState:'loaded',reallocationContract:CONTRACT,balances:[native()],reservedLines:[],lines:[{key:'one',budgetItemId:ITEM,description:'Concrete',uom:'LS',costElement:'4',pricingMode:'Manual',quantity:null,unitPrice:null,finalAmount:'33000.00'}]};
  c.model.department='Construction';
  c.itemRows=()=>[{id:ITEM,department:'Construction'}];
  c.options={canCreate:()=>creation,canEdit:()=>editor,canEditInFlight:()=>editor,userAccessId:()=> '90071992547409939'};
  c.progress=false;c.visualBusy=false;c.current=()=>true;c.generation=1;c.previewGeneration=0;c.previewTimer=null;c.deleteReview=false;
  c.error=message=>errors.push(message);c.uid=()=> 'reallocation-ui-fixture-token';c.lineCode=()=> 'C_EP01-3240-4';c.mountProgress=()=>{};c.controller={begin:async payload=>sends.push(clone(payload))};
  c.money=value=>'$'+value;c.card={querySelector:()=>({innerHTML:''})};c.patchApprovers=()=>{};
  for(const name of ['canAmend','canCompose','canSubmitSavedDraft','readOnly','totals','allocationRows','save'])vm.runInContext(helper(name),c);
  vm.runInContext(source.slice(source.indexOf('  function dateValid('),source.indexOf('  // Give')),c);
  const ui=c.LMPOReallocationUI.create({host,model:()=>c.model,locked:()=>c.readOnly()||c.model.status==='Submitted'&&c.model.approvalState==='Pending',busy:()=>busy,hidden:()=>false,items:()=>[{id:ITEM,code:'C_EP01-3240',name:'Curb & Gutter'}],money:c.money,error:c.error,changed:plan=>{c.model.reallocationPlan=plan;changes.push(clone(plan));}});c.reallocationUI=ui;
  return {c,ui,host,sends,errors,changes,timers,setCreation:value=>creation=value,setEditor:value=>editor=value,setBusy:value=>busy=value};
}
function reset(h){const target={hasAttribute:name=>name==='data-po-rea-reset',closest:()=>target};h.host.events.click({target});}
function direction(h,element,value,amount='0.00'){const input={value:amount,dataset:{}},target={dataset:{poReaDirection:value,item:ITEM,element},hasAttribute:()=>false,setAttribute(){},closest:selector=>selector==='button'?target:{querySelector:()=>input},parentElement:{querySelectorAll:()=>[target]}};h.host.events.click({target});return input;}
function input(h,element,value,negative=false){const target={dataset:{item:ITEM,element,negative:String(negative)},value,selectionStart:value.length,selectionEnd:value.length,hasAttribute:name=>name==='data-po-rea-amount'};h.host.events.input({target});assert.equal(target.value,value,'Typing never rewrites the active input');assert.equal(target.selectionStart,value.length);return target;}
function reason(h,value){const target={dataset:{item:ITEM},value,hasAttribute:name=>name==='data-po-rea-reason'};h.host.events.input({target});}

let h=fixture();h.ui.update();assert.equal(h.ui.payload(),null);assert.doesNotMatch(h.host.innerHTML,/Add Reallocation|Remove Reallocation|data-po-rea-toggle/);assert.equal((h.host.innerHTML.match(/data-po-rea-row=/g)||[]).length,5);assert.equal((h.host.innerHTML.match(/data-po-rea-amount/g)||[]).length,5);assert.doesNotMatch(h.host.innerHTML,/<input[^>]*data-po-rea-amount[^>]*readonly|data-po-rea-direction[^>]*disabled/,'Ready rows are editable immediately');assert.match(h.host.innerHTML,/data-po-rea-reason/,'Reason is directly editable too');assert.equal(h.host.querySelector('[data-po-rea-reset]').hidden,true);assert.doesNotMatch(h.host.innerHTML,/One approval round for the PO and all linked Bud Mods[.]|po-rea-approval/);assert.equal(h.c.readOnly(),false,'Existing create-only own-Draft capability is sufficient; no Budget edit role is fabricated');
const focused={value:'19,000.00',hasAttribute:name=>name==='data-po-rea-amount'};h.host.events.focusin({target:focused});assert.equal(focused.value,'19000.00');h.host.events.focusout({target:focused});assert.equal(focused.value,'19,000.00');assert.equal(h.ui.payload(),null,'Focus/field-exit formatting alone never opts into a custom request');
const mounted=h.host.rebuilds;direction(h,'1','Decrease');assert.equal(h.c.model.reallocation.items[0].components['4'],'19000.00','First direction edit starts from the computed defaults');assert.equal(h.host.querySelector('[data-po-rea-reset]').hidden,false);assert.match(h.host.innerHTML,/Required \$19000.00/);assert.throws(()=>h.ui.payload(),/reason/);
input(h,'1','20,000.00',true);reason(h,'Julie changes 34000 to 33000');h.ui.update();assert.equal(h.host.rebuilds,mounted,'First edit and later amount/reason changes keep controls mounted');assert.equal(h.ui.plan().net,'-1000.00');assert.equal(h.ui.payload().items[0].components['1'],'-20000.00');assert.match(h.host.querySelector('[data-po-rea-totals]').innerHTML,/\$-1000.00/);
input(h,'4','19000.01');assert.equal(h.ui.plan().valid,false);assert.throws(()=>h.ui.payload(),/increase must equal/);input(h,'4','19000.00');
await h.c.save('Submit');assert.deepEqual(h.errors,[]);assert.equal(h.sends.length,1);assert.equal(h.sends[0].amount,'33000.00');assert.equal(h.sends[0].reallocationContract,CONTRACT);assert.deepEqual(h.sends[0].reallocation.items[0].components,{...zeros(),'1':'-20000.00','4':'19000.00'});assert.deepEqual(h.sends[0].expectedComponentBalances,{[ITEM+'|4']:'1400000',[ITEM+'|1']:'2000000'},'Offset elements without a PO line also carry fresh component expectations');assert.deepEqual(h.sends[0].expectedComponentPendingModifications,{[ITEM+'|4']:'0',[ITEM+'|1']:'0'});assert.equal(h.sends[0].automaticModifications,true);
await h.c.save('Save');assert.equal(h.sends[1].action,'Save');assert.equal(h.sends[1].reallocation.items[0].reason,'Julie changes 34000 to 33000');

// Busy, stale/readonly and permission-revoked surfaces cannot edit the model.
const retained=clone(h.c.model.reallocation);h.setBusy(true);input(h,'1','1.00',true);reason(h,'wrong');reset(h);assert.deepEqual(clone(h.c.model.reallocation),retained);h.setBusy(false);h.setCreation(false);assert.equal(h.c.readOnly(),true);input(h,'1','1.00',true);reset(h);assert.deepEqual(clone(h.c.model.reallocation),retained);await h.c.save('Submit');assert.equal(h.sends.length,2);h.setCreation(true);

// Changing PO lines or refreshing native balances updates required increases
// while preserving the user's chosen offsets and reason.
h=fixture();h.ui.update();input(h,'1','20000.00',true);reason(h,'Keep this offset');h.c.model.lines[0].finalAmount='32000.00';h.c.model.amount='32000.00';h.ui.update();assert.equal(h.c.model.reallocation.items[0].components['4'],'18000.00');assert.equal(h.c.model.reallocation.items[0].components['1'],'-20000.00');assert.equal(h.c.model.reallocation.items[0].reason,'Keep this offset');assert.match(h.host.innerHTML,/value="18,000.00"/);assert.equal(h.ui.payload().items[0].components['4'],'18000.00');
Object.assign(h.c.model.balances[0].componentBalances[3],{finalCents:'1500000',availableCents:'1500000'});Object.assign(h.c.model.balances[0],{finalCents:'3500000',availableCents:'3500000'});h.ui.update();assert.equal(h.c.model.reallocation.items[0].components['4'],'17000.00','A same-state fresh native balance is still a new calculation context');assert.equal(h.c.model.reallocation.items[0].reason,'Keep this offset');assert.equal(h.ui.plan().net,'-3000.00');
// A source limitation must not trap the requester inside an invalid custom plan.
h.c.model.balances[0].unallocatedModificationCount=1;h.ui.update();assert.equal(h.host.querySelector('[data-po-rea-reset]').hidden,false);reset(h);assert.equal(h.c.model.reallocation,null,'Resetting an unavailable plan restores the established automatic mode');assert.equal(h.host.querySelector('[data-po-rea-reset]').hidden,true);await h.c.save('Submit');assert.equal(h.sends[0].reallocation,undefined,'An unavailable custom baseline cannot trap the ordinary automatic path after Reset');h.c.model.balances[0].unallocatedModificationCount=0;h.ui.update();assert.doesNotMatch(h.host.innerHTML,/<input[^>]*data-po-rea-amount[^>]*readonly/,'Reset leaves recovered default controls editable');assert.equal(h.ui.payload(),null);

// Default controls are immediately usable without changing the request's
// established automatic mode or introducing a reason requirement on Submit.
h=fixture();h.ui.update();h.ui.update();assert.equal(h.ui.payload(),null);await h.c.save('Submit');assert.equal(h.sends.length,1);assert.equal(h.sends[0].reallocation,undefined);assert.deepEqual(h.errors,[]);

h=fixture();
const classification={value:'Purch',disabled:true,parentElement:{hidden:true}};
const context={innerHTML:''};
h.c.card.querySelector=selector=>selector==='[data-po-context]'?context:
  selector==='[data-po-modification-type]'?classification:
  selector==='[data-po-modification-type]:enabled'&&!classification.disabled?classification:null;
vm.runInContext(helper('patchContext'),h.c);
h.c.patchContext();assert.equal(classification.parentElement.hidden,true,'Older backends hide the Type field');
h.c.model.modificationTypeSupported=true;
h.c.model.modificationClassification='Purch';
h.c.patchContext();assert.equal(classification.parentElement.hidden,false);
await h.c.save('Save');assert.equal(h.sends[0].modificationClassification,undefined);
await h.c.save('Submit');assert.equal(h.sends[1].modificationClassification,'Purch');
h.c.model.lines[0].finalAmount='10000.00';
h.c.patchContext();assert.equal(classification.parentElement.hidden,true);
await h.c.save('Submit');assert.equal(h.sends[2].modificationClassification,undefined);
h.c.model.lines[0].finalAmount='32000.00';h.ui.update();assert.match(h.host.innerHTML,/value="18,000.00"/,'Untouched default amounts follow PO line changes');assert.equal(h.ui.payload(),null,'Refreshing defaults does not initialize a custom plan');
h=fixture();h.ui.update();reason(h,'Use the required increase only');assert.equal(h.ui.payload().items[0].components['4'],'19000.00','Reason can be the first direct edit');assert.equal(h.host.querySelector('[data-po-rea-reset]').hidden,false);reset(h);assert.equal(h.ui.payload(),null);assert.equal(h.host.querySelector('[data-po-rea-reset]').hidden,true);assert.doesNotMatch(h.host.innerHTML,/<input[^>]*data-po-rea-amount[^>]*readonly/,'Reset returns to editable defaults');
h=fixture();h.setEditor(true);Object.assign(h.c.model,{status:'Submitted',approvalState:'Pending',commitmentState:'Reserved',canEditInFlight:true,approvalBundle:{modifications:[],rows:[]}});assert.equal(h.c.canAmend(),true);h.ui.update();assert.equal(h.ui.payload(),null);assert.equal(h.c.canAmend(),true,'Untouched direct controls preserve legacy Pending admin amendment capability');input(h,'1','1.00',true);reason(h,'Cannot change during approval');assert.equal(h.ui.payload(),null,'The panel remains locked during Pending approval');

// Automatic behavior remains available before the Creator capability is live.
h=fixture();h.c.model.reallocationContract=null;delete h.c.model.balances[0].reallocationContract;h.ui.update();assert.match(h.host.innerHTML,/Creator update/);assert.doesNotMatch(h.host.innerHTML,/data-po-rea-amount|Add Reallocation/);input(h,'1','1.00',true);assert.equal(h.c.model.reallocation,undefined);assert.equal(h.errors.length,1);h.errors.length=0;await h.c.save('Submit');assert.equal(h.sends.length,1);assert.equal(h.sends[0].reallocation,undefined);assert.equal(h.sends[0].reallocationContract,undefined);assert.deepEqual(h.errors,[]);
h.c.model.reallocation={contract:CONTRACT,items:[{budgetItemId:ITEM,components:{...zeros(),'4':'19000.00'},reason:'Injected'}]};await h.c.save('Submit');assert.equal(h.sends.length,1,'An injected custom plan cannot bypass native capability');assert.match(h.errors[0],/Creator update/);

// Actual PreviewApprovals request: net-zero gross changes still need the
// combined modification route, chosen by the backend rather than UI roles.
h=fixture();h.ui.update();input(h,'1','19000.00',true);reason(h,'Net zero transfer');assert.equal(h.ui.plan().net,'0.00');assert.equal(h.ui.plan().gross,'38000.00');
const previews=[];h.c.call=async payload=>{previews.push(clone(payload));return {contract:'po-v1',success:true,approvalPreview:{roles:[{role:'VP',order:1},{role:'CFO',order:2}]}};};h.c.patchApprovers=()=>{};vm.runInContext(helper('patchContext'),h.c);h.c.patchContext();assert.equal(h.timers.size,1);await [...h.timers.values()][0]();assert.equal(previews.length,1);assert.equal(previews[0].action,'PreviewApprovals');assert.equal(previews[0].hasBudgetModification,true);assert.equal(h.c.model.previewRoles.length,2);assert.equal(h.c.model.previewRoles[0].role,'VP');assert.equal(h.c.model.previewRoles[1].role,'CFO');

// Reload executes the real Get/readBalances/useBalances path. A Draft retains
// its persisted plan; an older snapshot cannot inherit another PO's plan.
h=fixture();h.ui.update();input(h,'1','20000.00',true);reason(h,'Saved draft reason');const persisted=clone(h.ui.payload()),snapshot={...clone(h.c.model),reallocation:persisted};delete snapshot.reallocationPlan;
let snapshotToRead=snapshot;h.c.loadGeneration=0;h.c.balanceGeneration=0;h.c.captureRecovery=()=>{};h.c.render=()=>h.ui.update();h.c.call=async payload=>payload.action==='Get'?{contract:'po-v1',success:true,snapshot:clone(snapshotToRead)}:{contract:'po-v1',success:true,reallocationContract:CONTRACT,balances:[native()]};
for(const name of ['readBalances','useBalances','get'])vm.runInContext(helper(name),h.c);
await h.c.get(snapshot.id,Promise.resolve());assert.deepEqual(clone(h.c.model.reallocation),persisted);h.ui.update();assert.match(h.host.innerHTML,/Saved draft reason/);
snapshotToRead={...snapshot,id:'90071992547409942',revision:'other-draft'};delete snapshotToRead.reallocation;await h.c.get(snapshotToRead.id,Promise.resolve());assert.equal(h.c.model.reallocation,null,'A different/legacy Draft clears the previous plan');assert.equal(h.c.model.reallocationPlan.items[0].reason,'','Fresh projection cannot inherit another Draft reason');

// Returning from a CFO rejection must use the persisted PO plan, not the
// decision response or the stale pending editor. Reproduce a mixed decrease
// with its PO reservation still present in the native balances.
h=fixture();h.setEditor(true);h.ui.update();input(h,'1','20000.00',true);reason(h,'Keep the saved reallocation reason');
const rejectedPlan=clone(h.ui.payload()),rejectedLines=clone(h.c.model.lines);
const rejectedMod={id:'90071992547409955',budgetItemId:ITEM,status:'Rejected',componentReallocation:true,modificationType:'Decrease',amount:'1000.00',components:{...zeros(),'1':'20000.00','4':'-19000.00'},signedComponents:{...zeros(),'1':'-20000.00','4':'19000.00'},reason:rejectedPlan.items[0].reason};
const rejectedSnapshot={...clone(h.c.model),status:'Submitted',commitmentState:'Reserved',approvalState:'Rejected',reallocation:rejectedPlan,approvalBundle:{modifications:[rejectedMod],rows:[]}};
const reservedBalance=native();Object.assign(reservedBalance.componentBalances[0],{pendingModificationCents:'-2000000',pendingReductionCents:'2000000'});Object.assign(reservedBalance.componentBalances[3],{issuedCents:'3300000',availableCents:'-1900000',pendingModificationCents:'1900000'});Object.assign(reservedBalance,{issuedCents:'3300000',availableCents:'100000',pendingModificationCents:'-100000'});
const reloadCalls=[];h.c.loadGeneration=0;h.c.balanceGeneration=0;h.c.captureRecovery=()=>{};h.c.render=()=>h.ui.update();h.c.call=async payload=>{reloadCalls.push(payload.action);return payload.action==='Get'?{contract:'po-v1',success:true,snapshot:clone(rejectedSnapshot)}:{contract:'po-v1',success:true,reallocationContract:CONTRACT,balances:[reservedBalance]};};
for(const name of ['readBalances','useBalances','get','reviewSnapshot'])vm.runInContext(helper(name),h.c);
const decisionSnapshot=clone(rejectedSnapshot);delete decisionSnapshot.reallocation;h.c.progress=true;
await h.c.reviewSnapshot({decision:true,payload:{action:'Reject'},snapshot:decisionSnapshot});
assert.deepEqual(reloadCalls,['Get','Balances'],'Review reloads only; never repeats Reject or sends a notification');assert.equal(h.c.model.loadState,'loaded');assert.equal(h.c.progress,false);assert.deepEqual(clone(h.c.model.reservedLines),rejectedLines);assert.equal(h.ui.plan().valid,true);assert.equal(h.ui.payload().items[0].reason,'Keep the saved reallocation reason');assert.match(h.host.innerHTML,/Keep the saved reallocation reason/);assert.equal(h.c.readOnly(),false);
const saveButtons=[{},{}];h.c.overlay={};h.c.card.querySelectorAll=()=>saveButtons;vm.runInContext(helper('patchReallocationGate'),h.c);h.c.patchReallocationGate();assert.ok(saveButtons.every(button=>button.disabled===false),'Save Draft and Resubmit PO unlock with the restored valid plan');
await h.c.save('Submit');assert.equal(h.sends.length,1);assert.equal(h.sends[0].preserveReservation,true);assert.deepEqual(h.sends[0].reallocation,rejectedPlan);assert.deepEqual(h.errors,[]);
h.c.call=async payload=>{if(payload.action==='Get')throw Error('Saved PO read denied');return {contract:'po-v1',success:true,reallocationContract:CONTRACT,balances:[reservedBalance]};};
await h.c.reviewSnapshot({decision:true,snapshot:decisionSnapshot});assert.equal(h.c.model.loadState,'unavailable');assert.equal(h.c.readOnly(),true,'A failed restoration cannot expose a stale editable plan');await h.c.save('Submit');assert.equal(h.sends.length,1,'A failed read cannot resubmit or replay the saved rejection');

// Readonly historical saved plans show captured changes and totals even after
// approval changes the current baseline, without treating them as a new edit.
h=fixture();h.ui.update();input(h,'1','20000.00',true);reason(h,'Historical plan');h.c.model.preview=true;h.c.model.status='Submitted';h.c.model.approvalState='Approved';h.c.model.approvalBundle={reallocationContract:CONTRACT,modifications:[],rows:[]};const nativeAfter=h.c.model.balances[0];Object.assign(nativeAfter.componentBalances[0],{modCents:'-2000000',availableCents:'0'});Object.assign(nativeAfter.componentBalances[3],{modCents:'1900000',issuedCents:'3300000',availableCents:'0'});Object.assign(nativeAfter,{modCents:'-100000',issuedCents:'3300000',availableCents:'0'});h.c.model.reservedLines=clone(h.c.model.lines);h.ui.update();assert.match(h.host.innerHTML,/Saved Change/);assert.match(h.host.querySelector('[data-po-rea-totals]').innerHTML,/\$-1000.00/);assert.doesNotMatch(h.host.innerHTML,/data-po-rea-reset/);assert.equal(h.host.querySelector('[data-po-rea-notice]').hidden,true,'Historical saved allocations are not revalidated as new changes against the approved baseline');

// Show $0 is a local visibility choice over the already mounted element rows.
h=fixture();h.ui.update();const row=element=>h.host.querySelector('[data-po-rea-row="'+ITEM+'|'+element+'"]'),toggle=()=>{const target={hasAttribute:name=>name==='data-po-rea-show-zero',closest:()=>target};h.host.events.click({target});};
assert.match(h.host.innerHTML,/role="switch" aria-checked="false"/);assert.match(h.host.innerHTML,/<strong>\(1\) Labor<\/strong>/);assert.match(h.host.innerHTML,/aria-label="Increase C_EP01-3240 \(1\) Labor"[^>]*><svg/);assert.match(h.host.innerHTML,/M12 6v12M6 12h12/);assert.match(h.host.innerHTML,/M6 12h12/);assert.doesNotMatch(h.host.innerHTML,/>Increase<|>Decrease<|data-po-rea-mode/);
assert.equal(row('1').hidden,false);assert.equal(row('4').hidden,false);for(const element of ['2','3','5'])assert.equal(row(element).hidden,true,'Zero-budget elements default hidden');
const before=JSON.stringify(h.c.model),paintCount=h.host.rebuilds,changeCount=h.changes.length,sameRow=row('2');toggle();assert.equal(row('2').hidden,false);assert.equal(h.host.querySelector('[data-po-rea-show-zero]')['aria-checked'],'true');toggle();assert.equal(row('2').hidden,true);assert.equal(row('2'),sameRow);assert.equal(h.host.rebuilds,paintCount);assert.equal(h.changes.length,changeCount,'View toggle does not recalculate or notify financial totals');assert.equal(JSON.stringify(h.c.model),before);assert.equal(h.sends.length,0);assert.equal(h.ui.payload(),null);
toggle();h.c.document={activeElement:{}};sameRow.contains=node=>node===h.c.document.activeElement;toggle();assert.equal(sameRow.hidden,false,'Filtering preserves a focused editor');const leaving=h.c.document.activeElement;leaving.value='0.00';leaving.hasAttribute=name=>name==='data-po-rea-amount';h.host.events.focusout({target:leaving});assert.equal(sameRow.hidden,true,'A zero editor hides after field exit');delete h.c.document;
h.setBusy(true);toggle();assert.equal(row('2').hidden,false,'Read-only/busy visibility does not grant editing');assert.equal(h.sends.length,0);h.setBusy(false);
h=fixture();for(const part of h.c.model.balances[0].componentBalances)Object.assign(part,{finalCents:'0',availableCents:'0'});Object.assign(h.c.model.balances[0],{finalCents:'0',availableCents:'0'});h.ui.update();assert.equal(row('4').hidden,false,'Required increase on a zero-budget element stays visible');assert.equal(row('1').hidden,true);
console.log('PO reallocation UI/save: numbered elements, centered signed controls, local Show $0 filtering without writes/rebuilds/total changes, required/focused rows, stable editors, permission locks and retained signed save/recovery behavior passed.');
