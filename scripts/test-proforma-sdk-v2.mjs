// Whole current PF SDK2 IIFE; only native transport/layout boundaries mocked.
import assert from 'node:assert/strict';
import {harness,ready,held,drain,header,ID,OTHER,ACCESS,source,clone} from './fixtures/proforma-sdk-v2-harness.mjs';
import './test-proforma-sdk-v2-comments-save.mjs';
{
 const h=await ready();assert.equal(h.handshakes(),1);assert.equal(h.widget.S.proformas.length,1);assert.equal(h.widget.S.users[0].fullName,'Fixture Owner');assert.equal(h.widget.S.proformaOwners[ID][0],ACCESS);assert.ok(h.maxActive()<=3);assert.equal(h.widget.PFTransport.snapshot().reviews.length,0);assert.equal(h.widget.S.view,'vList');
}
{
 const h=await ready({env:'PRODUCTION'}),call=h.calls.find(x=>x.method==='custom'&&x.config.api_name==='Get_User_Access');assert.ok(call);assert.equal(call.config.http_method,'GET');for(const key of ['parameters','query_params','payload'])assert.equal(Object.hasOwn(call.config,key),false);assert.equal(h.widget.S.perms.editAll,true);
}
for(const init of [{},[],{loginUser:{},envUrlFragment:''},{loginUser:false,envUrlFragment:''}]){
 const h=harness({init:()=>init}),result=await h.c.__pfBoot;assert.equal(result.published,false);assert.equal(h.calls.length,0);assert.equal(h.widget.S.liveSDK,false);assert.equal(h.widget.S.useMock,false);assert.equal(h.widget.S.coreReady,false);
}
{
 const h=await ready({storage:{All_Property:Array.from({length:12017},(_,i)=>({ID:(90071992548000000n+BigInt(i)).toString(),Common_Name:'Fixture Property '+i,Property_ID:'000073'}))},pageSize:200});assert.equal(h.widget.S.properties.length,12017);assert.equal(new Set(h.widget.S.properties.map(r=>r.ID)).size,12017);assert.equal(h.calls.filter(x=>x.method==='records'&&x.config.report_name==='All_Property').length,61);assert.ok(h.maxActive()<=3);
}
for(const kind of ['missing','duplicate','count-failure']){
 const h=harness({storage:{All_Pro_Formas_All_Fields:kind==='duplicate'?[header(),header()]:[header()]},count:cfg=>cfg.report_name==='All_Pro_Formas_All_Fields'?(kind==='count-failure'?{code:3000,result:{records_count:'0'},output:JSON.stringify({code:2898,error:'Denied'})}:2):undefined});const result=await h.c.__pfBoot;assert.equal(result.published,false);assert.equal(h.widget.S.coreReady,false);assert.equal(h.widget.S.proformas.length,0);assert.equal(h.widget.changeLockFromList(ID,false),false);assert.equal(h.widget.saveProforma(),false);assert.equal(h.writes.length,0);
}
{
 const report='All_Pro_Formas_All_Fields';
 const fetchError={status:0,message:'Failed to fetch'};
 for(const kind of ['first-page','later-page','persistent','denied','wrong-count']){
  let reads=0;
  const h=harness({
   storage:{[report]:[header(),{...header(),ID:OTHER}]},
   pageSize:1,
   read:cfg=>{
    if(cfg.report_name!==report)return;
    reads++;
    if(kind==='denied')throw {status:403,code:2898,message:'Failed to fetch'};
    if(kind==='persistent'||reads===(kind==='later-page'?2:1))throw fetchError;
   },
   count:cfg=>cfg.report_name===report&&kind==='wrong-count'?3:undefined
  });
  await drain();
  if(kind!=='denied'){
   assert.equal(h.widget.S.proformas.length,0,'no partial list during retry');
   assert.equal(h.widget.S.coreReady,false);
   h.tick(1000);
  }
  const result=await h.c.__pfBoot;
  const recovered=kind==='first-page'||kind==='later-page';
  assert.equal(result.published,recovered,kind);
  assert.equal(h.widget.S.proformas.length,recovered?2:0,kind);
  const pages=h.calls.filter(call=>call.method==='records'&&call.config.report_name===report).map(call=>call.config);
  if(kind==='denied')assert.equal(pages.length,1);
  else {
   const retried=kind==='later-page'?1:0;
   assert.equal(pages.length,kind==='persistent'?2:3);
   assert.deepEqual(pages[retried],pages[retried+1],'retry uses identical report, fields, and cursor');
  }
  assert.equal(h.writes.length,0);
 }
 const h=await ready({references:false});
 let cancelled=false,attempts=0;
 const pending=h.c.LMData.readAll({
  reportName:report,countAtEnd:true,fresh:true,retryPageFetch:true,isCancelled:()=>cancelled,
  api:{getRecords(){attempts++;throw fetchError;},getRecordCount(){assert.fail('Cancelled read must not count');}}
 });
 await drain();
 cancelled=true;
 h.tick(1000);
 await assert.rejects(pending,error=>error.cancelled===true);
 assert.equal(attempts,1,'superseded load does not dispatch its retry');
}
{
 const h=await ready();await h.widget.sdkUpdate(h.widget.CFG.reports.proformas,ID,{Name:'Persisted fixture'});assert.equal(h.writes.length,1);assert.equal(h.writes[0].report_name,'All_Pro_Formas_All_Fields');assert.equal(h.writes[0].id,ID);assert.deepEqual(h.writes[0].payload,{data:{Name:'Persisted fixture'}});assert.equal(h.widget.S.proformas[0].Name,'Persisted fixture');assert.equal(h.widget.PFTransport.snapshot().ledger[0].state,'verified');
}
// Generated/native SDK1 evidence: All_Additional_Items is a different form.
// Use the verified Proforma_Item_Report for detail and mutation readback, without
// falling through unreadable/denied counts to another form's report.
{
 const items=Array.from({length:1201},(_,i)=>({ID:(90071992600000000n+BigInt(i)).toString(),Pro_Forma_Const:{ID},Pro_Forma_Dev:{},Template_Item:false,Add_l_Cost:'1.00',Description:'Fixture child '+i}));
 const h=await ready({storage:{Proforma_Item_Report:items},pageSize:200,count:cfg=>cfg.report_name==='All_Additional_Items'?{code:3000}:undefined});
 assert.equal(h.widget.CFG.reports.items,'Proforma_Item_Report');const det=await h.widget.loadDetail(ID);assert.equal(det.items.length,1201);assert.equal(new Set(det.items.map(row=>row.ID)).size,1201);assert.equal(h.widget.S.detail[ID],det);
 const scoped=h.calls.filter(call=>call.method==='records'&&call.config.report_name==='Proforma_Item_Report'&&call.config.criteria&&call.config.criteria!=='Template_Item == true');assert.equal(scoped.length,7);assert.ok(scoped.every(call=>call.config.criteria==='(Pro_Forma_Const == '+ID+' || Pro_Forma_Dev == '+ID+')'));assert.equal(h.calls.some(call=>call.config.report_name==='All_Additional_Items'),false);assert.ok(h.maxActive()<=3);
}
{
 const row={ID:OTHER,Pro_Forma_Const:{ID},Pro_Forma_Dev:{},Template_Item:false,Add_l_Cost:'1',Start_Phase:'1',Description:'Fixture'};
 const h=await ready({storage:{Proforma_Item_Report:[row]},create:(cfg,apply)=>({code:3000,data:{ID:apply('90071992547410022')}}),update:(cfg,apply)=>{apply();const stored=h.storage.Proforma_Item_Report.find(row=>row.ID===cfg.id);stored.Add_l_Cost='$1,444.450';stored.Start_Phase='1.00';stored.Pro_Forma_Const={ID,zc_display_value:'Fixture PF'};return {code:3000,data:{ID:cfg.id}};}});
 await h.widget.sdkUpdate(h.widget.CFG.reports.items,OTHER,{Add_l_Cost:'1444.45',Start_Phase:'1',Pro_Forma_Const:ID});assert.equal(h.writes[0].report_name,'Proforma_Item_Report');assert.equal(h.widget.PFTransport.snapshot().reviews.length,0,'serving report retains numeric and lookup type verification');
 const ack=await h.widget.sdkAdd(h.widget.CFG.forms.item,{Description:'Created fixture',Add_l_Cost:'5',Template_Item:false,Pro_Forma_Dev:ID});assert.equal(typeof ack.data.ID,'string');assert.ok(h.calls.some(call=>call.method==='records'&&call.config.report_name==='Proforma_Item_Report'&&call.config.criteria==='(ID == '+ack.data.ID+')'));assert.equal(h.calls.some(call=>call.config.report_name==='All_Additional_Items'),false);
}
for(const kind of ['denied','unreadable','incomplete']){
 let activated=false;const h=await ready({count:cfg=>activated&&cfg.report_name==='Proforma_Item_Report'?(kind==='denied'?{code:2898,error:'Denied serving report'}:kind==='unreadable'?{code:3000}:1):undefined});activated=true;
 await assert.rejects(h.widget.loadDetail(ID));assert.equal(h.widget.S.detail[ID],undefined,'failed serving snapshot is not published');assert.equal(h.calls.some(call=>call.config.report_name==='All_Additional_Items'),false,'count failures cannot select the unrelated report');assert.equal(h.writes.length,0);
}
// Native lookup clear returns an exact empty object. Nonempty malformed objects
// remain uncertain, and the saved input still uses the original empty string.
{
 const h=await ready({storage:{All_Pro_Formas_All_Fields:[{...header(),Purchasing_Company:{ID:OTHER,zc_display_value:'Fixture Company'}}]},read:(cfg,storage)=>{if(cfg.report_name==='All_Pro_Formas_All_Fields'){const row=storage[cfg.report_name][0];if(row.Purchasing_Company==='')row.Purchasing_Company={};}}});await h.widget.sdkUpdate(h.widget.CFG.reports.proformas,ID,{Purchasing_Company:''});assert.equal(h.writes.length,1);assert.deepEqual(h.writes[0].payload,{data:{Purchasing_Company:''}});assert.equal(h.widget.PFTransport.snapshot().reviews.length,0);assert.equal(h.widget.PFTransport.snapshot().ledger[0].state,'verified');
}
for(const stored of [{ID:''},{zc_display_value:''},[],{ID:Number(ID)}]){
 const h=await ready({read:(cfg,storage)=>{if(cfg.report_name==='All_Pro_Formas_All_Fields'){const row=storage[cfg.report_name][0];if(row.Purchasing_Company==='')row.Purchasing_Company=stored;}}});await h.widget.sdkUpdate(h.widget.CFG.reports.proformas,ID,{Purchasing_Company:''});assert.equal(h.writes.length,1);assert.equal(h.widget.PFTransport.snapshot().reviews.length,0);
}
for(const wrapper of [{details:{message:'Updated successfully'}},{response:{message:'Updated successfully'}},{output:JSON.stringify({message:'Updated successfully'})}]){
 const h=await ready({update:(cfg,apply)=>{apply();return {code:3000,data:{ID},...wrapper};}});await h.widget.sdkUpdate(h.widget.CFG.reports.proformas,ID,{Name:'Informational native success'});assert.equal(h.writes.length,1);assert.equal(h.widget.PFTransport.snapshot().reviews.length,0);assert.equal(h.widget.PFTransport.snapshot().ledger[0].state,'verified');assert.equal(h.widget.S.proformas[0].Name,'Informational native success');
}
for(const wrapper of [{details:{code:3000,data:{ID}}},{response:{ID:OTHER}},{output:JSON.stringify({result:[{code:3000,data:{ID}}]})}]){
 const h=await ready({update:(cfg,apply)=>{apply();return {code:3000,data:{ID},...wrapper};}});await assert.rejects(h.widget.sdkUpdate(h.widget.CFG.reports.proformas,ID,{Name:'Competing native success'}),e=>e.noReplay===true);await assert.rejects(h.widget.sdkUpdate(h.widget.CFG.reports.proformas,ID,{Name:'Competing native success'}),e=>e.noReplay===true);assert.equal(h.writes.length,1);assert.equal(h.widget.PFTransport.snapshot().reviews.length,1);
}
{
 const h=await ready({update:(cfg,apply)=>{apply();throw new Error('Applied response lost');}});await assert.rejects(h.widget.sdkUpdate(h.widget.CFG.reports.proformas,ID,{Name:'Retained uncertain draft'}),e=>e.noReplay===true);await assert.rejects(h.widget.sdkUpdate(h.widget.CFG.reports.proformas,ID,{Name:'Retained uncertain draft'}),e=>e.noReplay===true);assert.equal(h.writes.length,1);assert.equal(h.widget.S.proformas[0].Name,'Fixture Pro Forma 0');const review=h.widget.PFTransport.snapshot().reviews[0];assert.equal(await h.widget.PFTransport.recheck(review.key),true);assert.equal(h.writes.length,1);assert.equal(h.widget.S.proformas[0].Name,'Retained uncertain draft');
}
for(const raw of [{code:3000,data:{ID},details:{code:2899,error:'Denied'}},{code:2899,output:JSON.stringify({code:3000,data:{ID}})},{code:3000,result:[{code:3000,data:{ID}},{code:2899,error:'Denied'}]}]){
 const h=await ready({update:(cfg,apply)=>{apply();return raw;}});await assert.rejects(h.widget.sdkUpdate(h.widget.CFG.reports.proformas,ID,{Name:'Unknown exact field'}),e=>e.noReplay===true&&String(e.code)==='2899');assert.equal(h.widget.PFTransport.snapshot().reviews.length,1);assert.equal(h.writes.length,1);assert.equal(h.widget.PFTransport.snapshot().ledger[0].state,'unknown');
}
// The seven persisted child collections remain identical to the actual source.
{
 const h=await ready(),m=h.widget.newModel();assert.deepEqual(Array.from(h.widget.FORK_CHILD_LISTS),['purchaseInstallments','saleInstallments','pidMud','items','curve','lotMix','phaseSales']);m.ID=ID;m.Name='Fixture';m.Owner=ACCESS;for(const key of h.widget.FORK_CHILD_LISTS)m[key]=[{ID:OTHER,marker:key}];const before=clone(m),copy=h.widget.forkModel(m);assert.deepEqual(clone(m),before);assert.equal(copy.ID,null);for(const key of h.widget.FORK_CHILD_LISTS){assert.equal(copy[key][0].ID,null);assert.notEqual(copy[key][0],m[key][0]);}
}
for(const malformed of [{code:3000},{code:3000,result:[]}]){
 const h=await ready({storage:{Proforma_Item_Report:[{ID:OTHER,Pro_Forma_Const:{ID},Template_Item:false}]},remove:(_config,apply)=>{apply();return malformed;}});
 await h.widget.PFTransport.remove('Proforma_Item_Report','(Pro_Forma_Const == '+ID+')');
 assert.equal(h.storage.Proforma_Item_Report.length,0);assert.equal(h.widget.PFTransport.snapshot().reviews.length,0);
 assert.equal(h.calls.filter(call=>call.method==='delete').length,1,'An incomplete native success reconciles exact missing children without replay');
}
assert.doesNotMatch(source,/ZOHO\.CREATOR\.(?:API|init)\b/);assert.doesNotMatch(source,/addEventListener\(["']beforeunload/);
console.log('PASS PF SDK2 whole actual IIFE startup/full access/core cursor completeness/strict native writes/retained uncertainty and seven fork collections. Broader Save/FILE/native gates remain pending.');
