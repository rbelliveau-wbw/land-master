import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {createContractTestDOM} from './contract-sdk-v2-test-dom.mjs';

const source=fs.readFileSync('widgets/land-master/src/app/widget.html','utf8');
function section(start,end){const a=source.indexOf(start),b=source.indexOf(end,a);assert.ok(a>=0&&b>a);return source.slice(a,b);}
assert.match(source,/widgets\/version\/2\.0\/widgetsdk-min\.js/);
assert.match(source,/<script src="creator-data\.js"><\/script>/);
assert.doesNotMatch(source,/CREATOR\.API|CREATOR\.init\(|buildEnvelopes|tryEnvelopes|buildAddEnvelopes|tryAddEnvelopes/);

const calls=[],requests=[];
const deletionAdapter=vm.createContext({});
vm.runInContext(fs.readFileSync('shared/creator-data.js','utf8'),deletionAdapter);
let response={code:3000,result:[{code:3000,data:{ID:'90071992547409931'}}]};
const context=vm.createContext({S:{liveSDK:true,demo:false},CFG:{reportCandidates:{All_Lots_All_Fields:['All_Lots_All_Fields','All_Active_Lots']}},diag(){},
  auditOnly(){},LMData:{request:async(task,fn)=>{requests.push(task);return fn();},code:value=>String(value?.code||''),confirmDeletion:(...args)=>deletionAdapter.LMData.confirmDeletion(...args),readAll:async()=>[{ID:'90071992547409931'}]},
  ZOHO:{CREATOR:{DATA:{addRecords:async args=>{calls.push({method:'add',args});return response;},updateRecordById:async args=>{calls.push({method:'update',args});return response;},deleteRecords:async args=>{calls.push({method:'delete',args});return response;},invokeCustomApi:async args=>{calls.push({method:'custom',args});return response;}}}},
  reportForType:type=>type==='externalMapping'?'All_External_System_Mappings':undefined});
context.window=context;
vm.runInContext(section('function responseBad','/* record descriptors */'),context);
vm.runInContext(section('function invokeErrorApi','function sendQueuedErrorEmail'),context);
const id='90071992547409931',data={Facility_ID:'000073',Notes:'',Subdivision:'90071992547409932'};
const created=await context.createRecord('lot',data);
assert.equal(context.extractRecordId(created),id);
assert.equal(calls[0].args.form_name,'Lots');assert.equal(JSON.stringify(calls[0].args.payload.data),JSON.stringify(data));
assert.equal(calls[0].args.payload.data.Facility_ID,'000073');assert.equal(calls[0].args.skip_workflow,undefined,'default Creator workflows remain enabled');
await context.updateRecord(id,data,'All_Lots_All_Fields');
assert.equal(calls[1].args.id,id);assert.equal(calls[1].args.report_name,'All_Lots_All_Fields');assert.equal(calls[1].args.payload.data,data);
await context.deleteRecord('externalMapping',id);
assert.equal(calls[2].args.report_name,'All_External_System_Mappings');assert.equal(calls[2].args.payload.criteria,'(ID == '+id+')');
let before=calls.length;
await assert.rejects(context.deleteRecord('externalMapping','bad'),e=>e.message==='Invalid record ID');
await assert.rejects(context.updateRecord('bad',data,'All_Lots_All_Fields'),e=>e.message==='Invalid record ID');assert.equal(calls.length,before);
response={code:3000,result:[{code:2899,message:'Denied'}]};
for(const action of [()=>context.createRecord('lot',data),()=>context.updateRecord(id,data,'All_Lots_All_Fields'),()=>context.deleteRecord('externalMapping',id)])await assert.rejects(action(),e=>String(e.code)==='2899');
assert.equal(calls.length,before+3,'inner failures must not trigger guessed-envelope retries');
response={code:'3000',result:[{code:'3000',data:{ID:id}}]};assert.equal(context.isSuccess(response),true);
context.S.createReviews={};response={code:3000,result:[{code:3000,data:{ID:id}},{code:2945,message:'Invalid input'}]};assert.equal(context.isSuccess(response),false);
await assert.rejects(context.createRecord('lot',data),e=>String(e.code)==='2945'&&e.raw===response&&e.response===response&&e.noReplay===true&&e.uncertain===true,'a success item cannot hide a later failed item or lose its original envelope');
assert.equal(context.S.createReviews.lot.id,'','a mixed acknowledgement cannot select its successful sibling as the created ID');
before=calls.length;await assert.rejects(context.createRecord('lot',data),e=>e.noReplay===true);assert.equal(calls.length,before,'a later Create click cannot replay a mixed acknowledgement');
context.S.createReviews={};response={code:3000,data:{ID:id}};assert.equal(context.extractRecordId(await context.createRecord('lot',data)),id,'native single-record success must remain supported');
for(const anomaly of [{status:' ERROR '},{status:'failed'},{status:'failure'},{success:false}])for(const nested of [false,true]){
  context.S.createReviews={};const record={code:3000,data:{ID:id},...anomaly};response=nested?{code:3000,result:[record]}:record;
  assert.equal(context.isSuccess(response),false,'Native failure status cannot be reported as saved');const requestCount=calls.length;
  for(const action of [()=>context.createRecord('lot',data),()=>context.updateRecord(id,data,'All_Lots_All_Fields'),()=>context.deleteRecord('externalMapping',id)])await assert.rejects(action());
  assert.equal(calls.length,requestCount+3,'Explicit failure anomalies must not trigger mutation replay');
}
for(const malformed of [{code:3000},{code:3000,result:[]},{code:3000,data:{}},{code:3000,data:{ID:123}},{data:{ID:id}},{code:3000,result:[{code:3000}]}]){
  context.S.createReviews={};response=malformed;assert.equal(context.isSuccess(response),false);const requestCount=calls.length;
  assert.equal(await context.createRecord('lot',data),malformed,'Resolved native creates do not require an acknowledgement shape or returned ID');
  assert.equal(context.S.createReviews.lot,undefined,'Accepted creates must not enter recovery');
  for(const action of [()=>context.updateRecord(id,data,'All_Lots_All_Fields'),()=>context.deleteRecord('externalMapping',id)])await assert.rejects(action(),e=>e.message==='Creator did not confirm the record change.'&&e.response===malformed);
  assert.equal(calls.length,requestCount+3,'Create acceptance and unrelated update/delete guards never replay writes');
}
for(const accepted of [undefined,null,'',{code:3000,result:{data:{ID:id}}},[{code:3000,data:{ID:id}}],JSON.stringify({code:3000,result:[{code:3000,data:{ID:id}}]}),{code:3000,data:{ID:id},result:[{code:3000,data:{ID:id}}]},{status:'success',output:{ID:id}}]){
  context.S.createReviews={};response=accepted;const requestCount=calls.length;
  assert.equal(await context.createRecord('lot',data),accepted,'Resolved native creates accept missing bodies, JSON text, arrays, and irregular successful wrappers');
  assert.equal(calls.length,requestCount+1);assert.equal(context.S.createReviews.lot,undefined);
}
for(const rejected of [
  {code:3000,details:{responseText:JSON.stringify({code:2945,message:'Invalid native field'})}},
  [{code:3000},{code:2899,message:'Native permission denied'}],
  JSON.stringify({code:3000,result:[{code:3000,data:{error:'Workflow rejected'}}]}),
  {code:3000,output:{response:{success:false,message:'Native failure'}}}
]){
  context.S.createReviews={};response=rejected;const requestCount=calls.length;
  await assert.rejects(context.createRecord('lot',data));assert.equal(calls.length,requestCount+1,'Nested native failures are preserved without replay');
}
context.S.liveSDK=false;await assert.rejects(context.createRecord('lot',data),e=>e.message==='Creator connection required.');context.S.liveSDK=true;
for(const malformed of [{code:3000,data:{ID:'90071992547409932'}},{code:3000,result:[{code:3000,data:{ID:id}},{code:3000,data:{ID:id}}]},{code:3000,data:{ID:id},result:{code:3000,data:{ID:id}}}]){
  response=malformed;const requestCount=calls.length;
  for(const action of [()=>context.updateRecord(id,data,'All_Lots_All_Fields'),()=>context.deleteRecord('externalMapping',id)])await assert.rejects(action(),error=>error.noReplay===true&&error.response===malformed);
  assert.equal(calls.length,requestCount+2,'Wrong/multiple record confirmations never replay or mark the intended row saved');
}
const deleteReads=[],deleteAudit=[];
context.LMData.readAll=async options=>{deleteReads.push(options);return [];};
context.auditOnly=(label,detail)=>deleteAudit.push({label,detail});
response={code:3000};before=calls.length;
assert.equal(await context.deleteRecord('externalMapping',id),response);
assert.equal(calls.length,before+1,'Ambiguous acknowledgement never replays a delete');
assert.equal(deleteReads.length,1);
assert.equal(deleteReads[0].reportName,'All_External_System_Mappings');
assert.equal(deleteReads[0].criteria,'(ID == '+id+')');assert.equal(deleteReads[0].fresh,true);
assert.equal(deleteAudit[0].detail.response,response,'Reconciliation retains native diagnostic evidence');
response={code:3000,result:[{code:3000,data:{ID:id}}]};
await context.deleteRecord('externalMapping',id);assert.equal(deleteReads.length,1,'Exact native acknowledgement needs no additional read');
response={code:3000,result:[{code:2899,message:'Denied'}]};
await assert.rejects(context.deleteRecord('externalMapping',id),e=>String(e.code)==='2899');
assert.equal(deleteReads.length,1,'Explicit failures cannot be converted into success by absence');
// Actual Development native response: the deleted ID is rounded as a number.
// Keep the captured string in both DELETE criteria and the recovery query.
{
 const captured='4410926000005950006';response={result:[{code:3000,data:{ID:4410926000005950000},message:'Record Deleted Successfully'}],code:3000};
 const priorCalls=calls.length,priorReads=deleteReads.length;
 assert.equal(await context.deleteRecord('externalMapping',captured),response);
 assert.equal(calls.length,priorCalls+1,'Numeric-ID reconciliation never sends another delete');
 assert.equal(calls.at(-1).args.payload.criteria,'(ID == '+captured+')');
 assert.equal(deleteReads.length,priorReads+1);assert.equal(deleteReads.at(-1).criteria,'(ID == '+captured+')');assert.equal(deleteReads.at(-1).fresh,true);
 assert.notEqual(deleteReads.at(-1).criteria,'(ID == '+String(response.result[0].data.ID)+')','The rounded reply ID is never used as a destination');
 assert.equal(deleteAudit.at(-1).detail.response,response,'Retain the observed native reply for diagnostics');
}
context.LMData.readAll=async()=>{throw new Error('Read unavailable');};response={code:3000};
await assert.rejects(context.deleteRecord('externalMapping',id),e=>e.noReplay&&e.uncertain,'A failed reconciliation cannot report a deletion as saved');
const custom={api_name:'Get_Land_Master_Choices_DEV',http_method:'GET'};response={code:3000,result:{City:[]}};await context.invokeErrorApi(custom);assert.equal(calls.at(-1).args,custom);assert.equal(requests.at(-1),'custom:Get_Land_Master_Choices_DEV');
assert.equal(Object.hasOwn(calls.at(-1).args,'query_params'),false,'no-argument GET calls must omit query_params');
const audit={api_name:'Report_Proforma_Widget_Error_DEV',http_method:'POST',content_type:'application/json',payload:{payload:JSON.stringify({subject:'test',body:'example'})}};await context.invokeErrorApi(audit);assert.equal(calls.at(-1).args,audit);assert.equal(JSON.parse(calls.at(-1).args.payload.payload).subject,'test');assert.equal(Object.hasOwn(calls.at(-1).args,'query_params'),false);

const readCalls=[],progress=[];
context.LMData.readAll=async options=>{readCalls.push(options);if(options.reportName==='All_Lots_All_Fields')throw {code:2894};options.onProgress({page:1,count:1,expected:1,done:true});return [{ID:id,Facility_ID:'000073',Notes:'full editor field'}];};
const rows=await context.sdkGetAll('All_Lots_All_Fields','(Subdivision == 90071992547409932)',info=>progress.push(info));
assert.equal(rows[0].Notes,'full editor field');assert.equal(readCalls.length,2);
assert.ok(readCalls.every(c=>c.fresh===true&&c.fields===undefined&&c.criteria==='(Subdivision == 90071992547409932)'));
assert.equal(progress.at(-1).report,'All_Lots_All_Fields');assert.equal(progress.at(-1).expected,1);
for(const error of [{code:2898,message:'Denied'},{code:2899,message:'Denied'},new Error('All_Lots_All_Fields: loaded 10000 of 10100 records. Refresh to retry a complete snapshot.'),new Error('Load superseded.')]){
  readCalls.length=0;context.LMData.readAll=async options=>{readCalls.push(options);throw error;};
  await assert.rejects(context.sdkGetAll('All_Lots_All_Fields'),e=>e===error);
  assert.equal(readCalls.length,1,'denied, incomplete, and canceled reads must not switch to a narrower report');assert.equal(readCalls[0].reportName,'All_Lots_All_Fields');
}
context.LMData.readAll=async()=>{throw {code:2894};};await assert.rejects(context.sdkGetAll('All_Companies'),e=>String(e.error.code)==='2894');

function initHarness({framed=true,getInitParams=async()=>({appLinkName:'land',envUrlFragment:'/environment/development',loginUser:'native-fixture'})}={}){
  const statuses=[],events=[],timers=new Map();let next=0,loaded=0,demo=0,applied=0,handshakes=0;
  const c=vm.createContext({S:{liveSDK:false,demo:false,errorQueue:[]},document:{referrer:framed?'https://creatorapp.zoho.com/example/land/':''},
    setTimeout(fn){timers.set(++next,fn);return next;},clearTimeout(id){timers.delete(id);},setStatus:(kind,text)=>statuses.push({kind,text}),loadDemo(){demo++;},loadData:async()=>{loaded++;},auditOnly(){},queueErrorEmail(){},scheduleErrorEmail(){},diag(){},
    LMPerf:{start(name){events.push(name+':start');},end(name,meta){events.push({name,...meta});}},LMData:{},
    ZOHO:{CREATOR:{UTIL:{getInitParams(){handshakes++;return getInitParams();}},DATA:{getRecords(){}}}},location:{href:'https://example.test/widget.html'}});
  c.window=c;c.parent=framed?{}:c;
  vm.runInContext(fs.readFileSync('widgets/land-master/src/app/runtime-context.js','utf8'),c);
  const apply=c.LMRuntime.apply;c.LMRuntime.apply=params=>{applied++;return apply(params);};
  vm.runInContext(section('function creatorFrameContext','S.tablePageSize=CFG.tablePageSize'),c);
  return {c,statuses,events,timers,handshakes:()=>handshakes,stats:()=>({loaded,demo,applied})};
}
let h=initHarness();await h.c.initializeCreatorV2();assert.deepEqual(h.stats(),{loaded:1,demo:0,applied:1});assert.equal(h.c.S.liveSDK,true);assert.equal(h.timers.size,0);assert.equal(h.handshakes(),1);
h=initHarness();h.c.LMFrontendContext={params:{appLinkName:'cached-routing-only',envUrlFragment:'/environment/development'}};await h.c.initializeCreatorV2();assert.deepEqual(h.stats(),{loaded:1,demo:0,applied:1});assert.equal(h.handshakes(),1,'cached loader parameters must not skip the fresh native handshake');
h=initHarness({getInitParams:async()=>{throw {code:5000};}});h.c.LMFrontendContext={params:{appLinkName:'land'}};await h.c.initializeCreatorV2();assert.deepEqual(h.stats(),{loaded:0,demo:0,applied:0});assert.equal(h.c.S.liveSDK,false);assert.equal(h.statuses.at(-1).text,'Creator connection failed');assert.equal(h.handshakes(),1);
h=initHarness({framed:false,getInitParams:async()=>{throw new Error('outside Creator');}});await h.c.initializeCreatorV2();assert.equal(h.stats().demo,1);assert.equal(h.stats().loaded,0);
let release,retry=false;h=initHarness({getInitParams:()=>retry?Promise.resolve({appLinkName:'land',envUrlFragment:'/environment/development',loginUser:'retry-fixture'}):new Promise(resolve=>{release=resolve;})});const initialization=h.c.initializeCreatorV2();await Promise.resolve();h.timers.values().next().value();assert.equal(h.c.S.liveSDK,false);assert.equal(h.statuses.at(-1).text,'Creator connection failed');retry=true;await h.c.initializeCreatorV2();assert.deepEqual(h.stats(),{loaded:1,demo:0,applied:1});assert.equal(h.handshakes(),2);release({appLinkName:'late-production',envUrlFragment:'',loginUser:'late-fixture'});await initialization;assert.deepEqual(h.stats(),{loaded:1,demo:0,applied:1});assert.equal(h.c.LMRuntime.current().environment,'DEVELOPMENT');assert.equal(h.c.LMRuntime.current().user,'retry-fixture','expired native reply cannot replace successful retry actor');
for(const params of [{},[],null,7,'native-context',{envUrlFragment:'/environment/development'},{envUrlFragment:'/environment/development',loginUser:[]},{envUrlFragment:'/environment/development',loginUser:{}},{envUrlFragment:'/environment/development',loginUser:7},{envUrlFragment:'/environment/development',loginUser:false},{envUrlFragment:'/environment/development',loginUser:'(unknown)'},{loginUser:'native-fixture'}]){
  h=initHarness({getInitParams:async()=>params});await h.c.initializeCreatorV2();assert.equal(h.stats().loaded,0,'missing/malformed context or actor must not start report reads');assert.equal(h.stats().demo,0);assert.equal(h.c.S.liveSDK,false);assert.equal(h.c.S.demo,false);assert.equal(h.statuses.at(-1).text,'Creator connection failed');assert.equal(h.timers.size,0);
}
for(const fixture of [c=>{c.ZOHO.CREATOR.loginUser='global-fixture';},c=>{c.ZOHO.CREATOR.LOGIN_USER='global-fixture';},c=>{c.appsetup={loginUser:'global-fixture'};}]){
  h=initHarness({getInitParams:async()=>({envUrlFragment:'/environment/development'})});fixture(h.c);await h.c.initializeCreatorV2();assert.equal(h.stats().loaded,1);assert.equal(h.c.S.liveSDK,true);assert.equal(h.c.LMRuntime.current().user,'global-fixture','real native global actor remains a valid fallback');
}
for(const actor of [{},[],7,false]){
  h=initHarness({getInitParams:async()=>({envUrlFragment:'/environment/development'})});h.c.ZOHO.CREATOR.loginUser=actor;await h.c.initializeCreatorV2();assert.equal(h.stats().loaded,0,'nonstring native global actor cannot start reads');assert.equal(h.c.S.liveSDK,false);assert.equal(h.c.LMRuntime.current().user,'(unknown)');
}

console.log('Land Master SDK v2: documented CRUD, per-record failures, custom APIs, full-field fallback reads, string IDs, real initialization failures, fresh native handshake with cached loader context, and late-handshake guards passed.');
await import('./test-land-master-lazy-data.mjs');

await import('./test-land-master-create-safety.mjs');

await import('./test-land-master-lookup-labels.mjs');

// Actual Subdivision panel/tab/save functions: synced dates are display-only.
{
  const dom=createContractTestDOM(source),writes=[],confirmations=[];
  const c=vm.createContext({document:dom.document,CFG:{version:'test',tablePageSize:100},OPTS:{},
    knownLandCount:()=>null,propertyWorkspace:{afterRender(){}},landCreateReviewForEditor:()=>null,
    allowTableEdit:()=>true,setStatus(){},diag(){},renderCounts(){},showToast(){},closeRecordModal(){},
    showAppConfirm:(...args)=>confirmations.push(args),
    updateRecord:async(id,data,report)=>{writes.push({id,data:JSON.parse(JSON.stringify(data)),report});return{code:3000,data:{ID:id}};}
  });c.window=c;
  vm.runInContext(fs.readFileSync('widgets/land-master/src/app/land-data.js','utf8'),c);
  vm.runInContext(fs.readFileSync('widgets/land-master/src/app/property-subtypes.js','utf8'),c);
  vm.runInContext(section('var S =','function $(id)'),c);
  function actual(name){return section('function '+name+'(','\nfunction ');}
  vm.runInContext(actual('createdProjectNeedsId'),c);
  for(const name of ['$', 'esc','num','asList','lookupId','relHasId','findIn','toDateInput','toZohoDate','dateText','valText','truthy','brToNl','nlToBr',
    'typeLabel','F','listForType','recordFor','reportForType','descriptor','lookupOptions','lookupLabel','optionsHTML','fieldHTML','currentEditor','recordTitle',
    'milestonesForSub','relatedTable','subdivisionMilestonesTasksHTML','tabHTML','panelActionsHTML','renderPanel','panelHasChanges','updatePanelActionState','withDiscardConfirm',
    'switchRecordTab','inputRaw','normalizedRaw','savePanelRoute','savePanel','inheritSubdivisionTerritory','payloadValue','applyLocalField','landSuccessLabel','errMeta'])vm.runInContext(actual(name),c);
  const SUB='900719925474099391',OTHER='900719925474099392';
  const schedule={CP_Release_Goal:'10/26/2026',CP_Release_Estimate:'2026-10-28',Construction_Start_Goal:'03-Nov-2026',Construction_Start_Estimate:'11/05/2026',Final_Acceptance_Due_Date:'2027-03-15'};
  const row={ID:SUB,Subdivision_Name:'Schedule phase',Subdivision_Code:'S01',Status:'Active',Phase:'1',...schedule};
  Object.assign(c.S,{subdivisions:[row,{ID:OTHER,Subdivision_Name:'Blank phase'}],milestones:[
    {ID:'900719925474099401',Subdivision1:[{ID:SUB}],Milestone_Name:'Rough Cut',Start_Date:'11/03/2026',End_Date:'2026-12-15',Sequence:'3'},
    {ID:'900719925474099402',Subdivision1:[{ID:SUB}],Milestone_Name:'Municipal Review',Start_Date:'2026-09-01',End_Date:'10/26/2026',Sequence:'1'},
    {ID:'900719925474099403',Subdivision1:[{ID:SUB}],Milestone_Name:'Plans <release> & start',Start_Date:'10/26/2026',End_Date:'11/03/2026',Sequence:'2'},
    {ID:'900719925474099404',Subdivision1:[{ID:'another-subdivision'}],Milestone_Name:'Unrelated milestone',Start_Date:'2026-01-01'}
  ],editorType:'subdivision',editorId:SUB,editorNew:false,modalOpen:true,modalTab:'milestones'});
  assert.deepEqual(Array.from(c.descriptor('subdivision',row).tabs,t=>t.label),['Details','Milestones & Tasks','Forecasts','Takedown Schedules','Builder Takedowns','Additional Items','External Mappings']);
  c.renderPanel();
  assert.match(dom.node('recordTabs').innerHTML,/data-record-tab="milestones"/);
  assert.doesNotMatch(dom.node('recordTabs').innerHTML,/zohoProjects/,'The two previous tabs are combined');
  assert.deepEqual(Array.from(dom.node('panel').querySelectorAll('[data-schedule-field]'),n=>n.getAttribute('data-schedule-field')),Object.keys(schedule));
  assert.deepEqual(Array.from(dom.node('panel').querySelectorAll('[data-schedule-field]'),n=>n.textContent),['10/26/2026','10/28/2026','11/03/2026','11/05/2026','03/15/2027']);
  const milestoneRows=dom.node('panel').querySelectorAll('.related-table tbody tr');
  assert.deepEqual(Array.from(milestoneRows,n=>n.querySelector('td').textContent),['Municipal Review','Plans <release> & start','Rough Cut'],'All linked milestones remain sorted and scoped by exact Subdivision ID');
  assert.match(dom.node('panel').innerHTML,/Plans &lt;release&gt; &amp; start/);
  assert.ok(dom.node('panel').innerHTML.indexOf('schedule-dates')<dom.node('panel').innerHTML.indexOf('related-table'),'Summary first retains the full milestone table below the date summary');
  assert.equal(dom.node('panel').querySelectorAll('[data-open-type="milestone"],.related-remove').length,0,'Milestones remain read-only');
  assert.equal(dom.node('panel').querySelectorAll('input,select,textarea,.pf').length,0,'Zoho dates have no input carriers or serialized field controls');
  assert.equal(c.panelHasChanges(),false);assert.equal(dom.node('btnPanelSave').disabled,true);c.savePanelRoute();assert.equal(writes.length,0,'Invoking Save from the read-only source tab performs no write');
  c.S.editorId=OTHER;c.renderPanel();assert.deepEqual(Array.from(dom.node('panel').querySelectorAll('[data-schedule-field]'),n=>n.textContent),Array(5).fill('—'),'A different record with missing fields cannot retain prior dates');
  assert.equal(dom.node('panel').querySelectorAll('.related-table tbody tr').length,0,'A different Subdivision cannot retain milestone rows');
  c.S.editorId=SUB;c.renderPanel();c.switchRecordTab('details');
  const phase=dom.node('f_Phase');phase.value='2';c.updatePanelActionState();assert.equal(c.S.panelDirty,true);
  c.switchRecordTab('milestones');assert.equal(confirmations.length,1);assert.equal(c.S.modalTab,'details','Switching to the combined tab retains the existing unsaved-change guard');assert.equal(phase.value,'2');
  c.savePanelRoute();for(let i=0;i<8;i++)await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(writes,[{id:SUB,data:{Phase:'2'},report:'All_Subdivisions'}],'An ordinary Details save sends only the changed editable field');
  for(const [field,value]of Object.entries(schedule))assert.equal(row[field],value,'Details save preserves '+field);
  c.S.editorNew=true;assert.equal(c.descriptor('subdivision',row).tabs.some(t=>t.id==='milestones'),false,'New records do not display the combined tab');
  assert.doesNotMatch(c.tabHTML('project',{},'milestones'),/schedule-dates|Read only/,'The combined tab is scoped to Subdivision');
  console.log('PASS Subdivision Milestones & Tasks: summary-first five read-only dates and complete scoped/sorted milestones, native formats/blanks, record isolation, existing tab/discard behavior, no source Save and unchanged Details-only payload.');
}
