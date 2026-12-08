import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const app='widgets/land-master/src/app/';
const source=fs.readFileSync(app+'widget.html','utf8').replace(/\r\n/g,'\n');
function actual(name){const a=source.indexOf('function '+name+'('),b=source.indexOf('\nfunction ',a+1);assert.ok(a>=0&&b>a,name);return source.slice(a,b);}
const clone=value=>JSON.parse(JSON.stringify(value));
async function settle(){for(let i=0;i<90;i++)await Promise.resolve();}
function deferred(){let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});return{promise,resolve,reject};}
const ID='90071992547409931', ID2='90071992547409932', PARENT='90071992547409933';
function harness({create,read,reload}={}){
  const nodes=new Map(),writes=[],reads=[],statuses=[],toasts=[],audits=[],server={},inputs=[];let generation=0,renders=0,reloads=0;
  function node(id){if(!nodes.has(id))nodes.set(id,{textContent:'',innerHTML:'',disabled:false,value:'',style:{},attributes:{},classList:{add(){},remove(){},toggle(){}},setAttribute(name,value){this.attributes[name]=String(value);},getAttribute(name){return this.attributes[name]??null;},insertAdjacentText(where,text){this.textContent+=text;}});return nodes.get(id);}
  function input(field,value,original=''){const el={value,disabled:false,getAttribute:key=>({'data-field':field,'data-ftype':'text','data-original':original}[key]||'')};inputs.push(el);return el;}
  const c=vm.createContext({document:{querySelectorAll:selector=>selector.includes('data-req')?[]:inputs,getElementById:node},CFG:{reportCandidates:{}},
    S:{demo:false,liveSDK:true,coreRefreshing:false,panelLoading:false,panelSaving:false,editorNew:true,editorType:'property',editorId:null,editorDraft:{},panelDirty:true,modalOpen:true,modalTab:'details',navigationToken:0,properties:[],projects:[],subdivisions:[],companies:[],externalMappings:[],lots:[]},
    LandData:{coreReady:()=>true,generation:()=>generation},$ :node,diag:(...args)=>audits.push(args),setStatus:(kind,message)=>statuses.push(message),renderCounts(){},renderPanel(){renders++;c.updatePanelActionState();},closeRecordModal(){c.S.modalOpen=false;},loadData(){reloads++;return reload?reload():Promise.resolve();},showToast:message=>toasts.push(message),lookupLabel:()=>'',defaultSubName:seq=>'Fixture phase '+seq,
    currentEditor(){return c.S.editorNew?c.S.editorDraft:c.listForType(c.S.editorType).find(row=>row.ID===c.S.editorId);},
    ZOHO:{CREATOR:{DATA:{
      addRecords:async config=>{writes.push(clone(config));return create?create(config,writes.length,server):{code:3000,data:{ID}};},
      updateRecordById:async config=>{writes.push(clone(config));return{code:3000,data:{ID:config.id,status:' FAILURE ',error:'Denied'}};},
      getRecordCount:async config=>{reads.push({kind:'count',...clone(config)});const rows=read?await read(config,server):server[config.report_name]||[];return{code:3000,result:{records_count:String(rows.length)}};},
      getRecords:async config=>{reads.push({kind:'records',...clone(config)});return{code:3000,data:clone(read?await read(config,server):server[config.report_name]||[])};}
    }}}});c.window=c;
  vm.runInContext(fs.readFileSync(app+'runtime-context.js','utf8'),c);c.LMRuntime.apply({envUrlFragment:'/environment/development',loginUser:'fixture'});
  vm.runInContext(fs.readFileSync(app+'creator-data.js','utf8'),c);
  vm.runInContext(fs.readFileSync(app+'land-data.js','utf8'),c);
  vm.runInContext(fs.readFileSync(app+'property-subtypes.js','utf8'),c);
  for(const name of ['errMeta','errorResponseCode','responseBad','isEmptyCode','candidates','sdkGetAll','isSuccess','requireMutationSuccess','updateRecord','formForType','extractRecordId','landCreateFreeze','landCreateScope','landCreateGeneration','landCreateKey','landCreateStore','landCreateReviewForEditor','landCreateCandidateId','landCreateFailure','landCreatedRow','landCreateFieldType','landCreateDecimal','landCreateDate','landCreateLookup','landCreateComparable','landCreatePayloadMatches','showLandCreateReview','recheckLandCreate','landCreateResponseFailure','requireCreateSuccess','landCreatedRecordId','refreshLandCreatedCollection','createdProjectNeedsId','createRecord','reportForType','listForType','inputRaw','normalizedRaw','panelHasChanges','updatePanelActionState','payloadValue','applyLocalField','externalMappingDraftHasChanges','performExternalMappingOperation','finishExternalMappingSave','saveExternalMappings','projectFieldValue','subdivisionDraftHasRows','subdivisionPayloadFromRow','createStagedSubdivisions','allowTableEdit','landSuccessLabel','validatePropertySubtypePanel','savePanel','addExternalMappingRow','syncExternalMappingInput','addSubdivisionRow','syncSubdivisionInput'])vm.runInContext(actual(name),c);
  c.esc=value=>String(value).replace(/[<>&"]/g,'');
  return{c,nodes,node,input,inputs,writes,reads,statuses,toasts,audits,server,advance:()=>generation++,renders:()=>renders,reloads:()=>reloads};
}

// Actual generic editor/native add path: immutable payload, input locks, no unknown retry.
{
  const held=deferred(),h=harness({create:()=>held.promise}),c=h.c,field=h.input('Common_Name','Fixture property');
  c.savePanel();await settle();assert.equal(h.writes.length,1);assert.equal(field.disabled,true);assert.equal(c.S.panelSaving,true);
  assert.equal(c.addExternalMappingRow(),false);assert.equal(c.addSubdivisionRow(),false);assert.equal(c.syncExternalMappingInput({}),false);assert.equal(c.syncSubdivisionInput({}),false,'Public draft mutation callbacks cannot change captured work during the native create');
  assert.equal(c.savePanel(),undefined);assert.equal(h.writes.length,1);held.reject(new Error('Native reply lost after dispatch'));await settle();
  assert.equal(c.S.editorNew,true);assert.equal(field.value,'Fixture property');assert.equal(field.disabled,true);assert.equal(h.node('btnPanelSave').disabled,true);assert.equal(c.savePanel(),false);assert.equal(h.writes.length,1);assert.equal(h.toasts.length,0);
  h.server.All_Property=[{ID,Common_Name:'Fixture property'}];assert.equal(await c.recheckLandCreate('property'),false,'A matching name cannot identify an unknown created record ID');
  assert.equal(h.writes.length,1);assert.ok(c.S.createReviews.property);assert.ok(h.reads.every(call=>!call.criteria&&(!call.field_config||call.field_config==='all')));assert.equal(field.value,'Fixture property');
}
// An accepted native add may omit its body/ID. Closing and display reload do not
// quarantine the draft or turn an unrelated read failure into a create failure.
for(const response of [undefined,null,{code:3000},{code:3000,result:[]},{code:3000,data:{ID:123}}])for(const reloadFails of [false,true]){
  const h=harness({create:()=>response,reload:()=>reloadFails?Promise.reject(new Error('Display read failed')):Promise.resolve()}),c=h.c;h.input('Property_ID','Created without response ID');
  c.savePanel();await settle();assert.equal(h.writes.length,1);assert.equal(c.S.modalOpen,false);assert.equal(c.S.editorNew,false);assert.equal(c.S.createReviews.property,undefined);assert.equal(c.S.panelSaving,false);assert.equal(h.reloads(),1);assert.equal(h.toasts.length,1);assert.ok(h.statuses.includes('Created'));assert.ok(!h.audits.some(event=>event[0]==='Record create failed'));assert.equal(h.reads.length,0,'An ordinary accepted create does not require a verification read');
  if(reloadFails)assert.ok(h.audits.some(event=>event[0]==='Created record display refresh unavailable'));
}
// A project parent is accepted without an ID, but no child can target an
// absent, numeric, or competing ID. Keep its unsent phase draft accessible.
for(const response of [{code:3000},{code:3000,data:{ID:123}},{result:[{data:{ID}},{data:{ID:ID2}}]}]){
  const h=harness({create:()=>response}),c=h.c;c.S.editorType='project';h.input('Project_Name','Created parent');const phases=[{key:'a',name:'Retained phase',code:'a',phase:'1',status:'Active',seq:1}];c.S.subdivisionDraft={key:'new',rows:phases};
  c.savePanel();await settle();assert.equal(h.writes.length,1);assert.equal(h.writes[0].form_name,'Project');assert.equal(c.S.modalOpen,true);assert.equal(c.S.editorDraft._landCreatedWithoutId,true);assert.equal(c.S.subdivisionDraft.rows,phases);assert.equal(c.S.subdivisionDraft.rows.length,1);assert.equal(c.S.createReviews.project,undefined);assert.equal(h.toasts[0],'Project created.');assert.match(h.node('panelMsg').textContent,/Project created.*Phases are retained/);assert.equal(h.node('btnPanelSave').disabled,true);
  c.updatePanelActionState();h.inputs[0].value='Changed after native success';c.updatePanelActionState();assert.equal(h.node('btnPanelSave').disabled,true);assert.equal(c.savePanel(),false);assert.equal(h.writes.length,1);assert.equal(c.S.subdivisions.length,0);
}
{
  const h=harness(),c=h.c;c.S.editorType='project';c.S.subdivisionDraft={key:'new',rows:[{key:'a'}]};
  for(const parent of ['',null,undefined,123,'not-an-id']){const outcome=await c.createStagedSubdivisions(parent);assert.equal(outcome.parentIdMissing,true);}
  assert.equal(h.writes.length,0);assert.equal(c.S.subdivisionDraft.rows.length,1);
}
// Session drift before dispatch does not claim that an unsent insert is unknown.
{
  const h=harness(),c=h.c,held=deferred();c.LMData={...c.LMData,request:(_name,run)=>held.promise.then(run)};const saving=c.createRecord('property',{Property_ID:'Unsent'});c.LMRuntime.apply({envUrlFragment:'',loginUser:'changed actor'});held.resolve();await assert.rejects(saving,/session changed/);assert.equal(h.writes.length,0);assert.equal(c.S.createReviews.property,undefined);assert.equal(c.S.createPending.property,undefined);
}
// Late verification cannot repaint a newer panel, and a core generation/session change cannot clear a quarantine.
for(const change of ['navigation','generation','actor']){
  const h=harness({create:(config,n,server)=>{server.All_Property=[{ID,...clone(config.payload.data)}];return{code:3000,data:{ID,success:false}};}}),c=h.c;h.input('Common_Name','Captured property');c.savePanel();await settle();
  const held=deferred(),native=c.ZOHO.CREATOR.DATA.getRecords;c.ZOHO.CREATOR.DATA.getRecords=config=>held.promise.then(()=>native(config));const checking=c.recheckLandCreate('property');await settle();
  if(change==='navigation'){c.S.navigationToken++;c.S.editorType='company';c.S.editorNew=true;c.S.editorDraft={};h.inputs.splice(0);h.input('Company_Name','Later company draft');}
  if(change==='generation')h.advance();if(change==='actor')c.LMRuntime.apply({envUrlFragment:'',loginUser:'another actor'});
  const renders=h.renders();held.resolve();const result=await checking;assert.equal(h.writes.length,1);
  if(change==='navigation'){assert.equal(result,true);assert.equal(c.S.editorType,'company');assert.equal(h.inputs[0].value,'Later company draft');assert.equal(h.renders(),renders,'An old verification must not rerender the new editor');}
  else{assert.equal(result,false);assert.ok(c.S.createReviews.property);assert.equal(c.S.properties.length,0);assert.equal(c.S.editorNew,true);}
}
// Response layout does not turn a resolved native create into a failed save.
for(const response of [{code:3000,data:{ID},result:[{code:3000,data:{ID}}]},{code:3000,result:[{code:3000,data:{ID}},{code:3000,data:{ID}}]},{code:3000,result:[{code:3000,data:{ID},result:[{code:3000,data:{ID:ID2}}]}]}]){
  const h=harness({create:()=>response}),c=h.c;h.input('Common_Name','Native property');c.savePanel();await settle();assert.equal(c.S.createReviews.property,undefined);assert.equal(c.S.modalOpen,false);assert.equal(h.writes.length,1);assert.equal(h.toasts.length,1);
}
{
  const h=harness({create:(config,n,server)=>{server.All_Property=[{ID,...clone(config.payload.data)}];return{code:3000,data:{ID,status:'failure'}};}}),c=h.c;h.input('Common_Name','Fixture property');
  c.savePanel();await settle();assert.equal(h.writes.length,1);assert.equal(c.S.editorNew,true);assert.equal(c.S.createReviews.property.id,ID);
  h.server.All_Property[0].Common_Name='Different';assert.equal(await c.recheckLandCreate('property'),false);assert.equal(c.S.editorNew,true);assert.ok(c.S.createReviews.property);
  h.server.All_Property[0].Common_Name='Fixture property';assert.equal(await c.recheckLandCreate('property'),true);assert.equal(h.writes.length,1);assert.equal(c.S.editorNew,false);assert.equal(c.S.editorId,ID);assert.equal(c.S.properties.length,1);assert.equal(c.S.properties[0].ID,ID);assert.equal(c.S.createReviews.property,undefined);assert.ok(h.reads.filter(call=>call.kind==='records').every(call=>call.criteria==='(ID == '+ID+')'&&call.field_config==='all'));
}
// Fresh readback compares native lookup objects/multi-ID sets against the immutable write payload.
{
  const h=harness({create:(config,n,server)=>{server.All_Property=[{ID,Website:{url:'https://different.test/',metadata:{label:'Different',options:['one']}}}];return{code:3000,data:{ID,success:false}};}}),c=h.c;
  await assert.rejects(c.createRecord('property',{Website:{metadata:{options:['one'],label:'Captured'},url:'https://captured.test/'}}));
  assert.equal(await c.recheckLandCreate('property'),false,'Distinct nested URL/value objects cannot collapse to the same object string');assert.ok(c.S.createReviews.property);assert.equal(c.S.properties.length,0);assert.equal(h.writes.length,1);
  h.server.All_Property[0].Website={url:'https://captured.test/',metadata:{label:'Captured',options:['one']}};assert.equal(await c.recheckLandCreate('property'),true,'Equivalent recursive objects compare independent of key order');assert.equal(h.writes.length,1);assert.equal(c.S.properties.length,1);
  assert.notEqual(JSON.stringify(c.landCreateComparable({ID:'invalid',url:'one'})),JSON.stringify(c.landCreateComparable({ID:'invalid',url:'two'})),'Invalid lookup IDs cannot erase the remaining object fields');
}
{
  const h=harness({create:(config,n,server)=>{server.All_Property=[{ID,Common_Name:'Fixture lookup',Company1:{ID:PARENT,display_value:'Company'},Projects:[{ID:ID2,display_value:'B'},{ID,display_value:'A'}]}];return{code:3000,data:{ID,success:false}};}}),c=h.c,data={Common_Name:'Fixture lookup',Company1:PARENT,Projects:[ID,ID2]};
  await assert.rejects(c.createRecord('property',data));data.Projects.push('90071992547409935');assert.equal(c.S.createReviews.property.payload.Projects.length,2);assert.equal(Object.isFrozen(c.S.createReviews.property.payload.Projects),true);assert.equal(await c.recheckLandCreate('property'),true);assert.equal(h.writes.length,1);assert.equal(c.S.properties.length,1);
}
{
  const h=harness(),c=h.c;h.input('Common_Name','Fixture property');c.savePanel();await settle();assert.equal(h.writes.length,1);assert.equal(c.S.properties.length,1);assert.equal(c.S.properties[0].ID,ID);assert.equal(c.S.editorNew,false);assert.equal(h.toasts.length,1);assert.equal(h.writes[0].skip_workflow,undefined);assert.equal(h.writes[0].payload.skip_workflow,undefined);
}
// Default workflows and known rejection behavior remain; workflow/server errors never prove absence.
for(const code of [2899,2945,3001,3002])for(const singleResult of [false,true]){
  const rejected={code,message:'Fixture native error'},response=singleResult?{code:3000,result:[rejected]}:rejected;
  const h=harness({create:()=>response}),c=h.c;h.input('Common_Name','Fixture property');c.savePanel();await settle();
  if(code===2899||code===2945){assert.equal(c.S.createReviews.property,undefined);assert.equal(h.node('btnPanelSave').disabled,false);c.savePanel();await settle();assert.equal(h.writes.length,2);}else{assert.ok(c.S.createReviews.property);assert.equal(c.savePanel(),false);assert.equal(h.writes.length,1);}
}
// Preserve the entire native envelope: an inner rejection cannot authorize another public create when a sibling/competing leaf looks applied.
for(const code of [2899,2945])for(const response of [
  {code:3000,result:[{code:3000,data:{ID}},{code,message:'Later record failed'}]},
  {code:3000,data:{ID},result:[{code,message:'Competing record failed'}]},
  {code:3000,data:{ID},result:[{code,data:{ID},message:'Matching competing record failed'}]},
  {code:3000,data:{ID},result:[{code,data:{ID:ID2},message:'Conflicting competing record failed'}]},
  {code:3000,result:[{code,result:[{code:3000,data:{ID}}],message:'Nested record failed'}]}
]){
  const property=harness({create:()=>response}),pc=property.c;property.input('Common_Name','Retained compound property');pc.savePanel();await settle();
  const propertyReview=pc.S.createReviews.property;assert.ok(propertyReview);assert.equal(propertyReview.id,'');assert.equal(String(propertyReview.error.code),String(code));assert.equal(propertyReview.error.raw,response);assert.equal(propertyReview.error.response,response);assert.equal(propertyReview.error.noReplay,true);
  assert.equal(pc.savePanel(),false);assert.equal(property.writes.length,1);assert.equal(property.inputs[0].value,'Retained compound property');assert.equal(pc.S.properties.length,0);assert.equal(property.toasts.length,0);
  const mapping=harness({create:()=>response}),mc=mapping.c;mc.S.editorNew=false;mc.S.editorType='subdivision';mc.S.editorId=PARENT;mc.S.modalTab='externalMappings';
  const mappingRow={key:'compound',id:'',system:'GP',code:'000073',isNew:true};mc.S.mappingDraft={subdivisionId:PARENT,rows:[mappingRow]};mc.saveExternalMappings();await settle();
  const mappingReview=mc.S.createReviews.externalMapping;assert.ok(mappingReview);assert.equal(mappingReview.id,'');assert.equal(String(mappingReview.error.code),String(code));assert.equal(mappingReview.error.raw,response);assert.equal(mc.saveExternalMappings(),false);assert.equal(mapping.writes.length,1);assert.equal(mappingRow.code,'000073');assert.equal(mappingRow.isNew,true);assert.equal(mc.S.externalMappings.length,0);
  const staged=harness({create:()=>response}),sc=staged.c;sc.S.editorNew=false;sc.S.editorType='project';sc.S.editorId=PARENT;sc.S.subdivisionDraft={key:PARENT,rows:['a','b'].map((key,index)=>({key,name:'Retained '+key,code:key,phase:String(index+1),status:'Active',generateForecasts:false,seq:index+1}))};
  const outcome=await sc.createStagedSubdivisions(PARENT),phaseReview=sc.S.createReviews.subdivision;assert.equal(outcome.unknown,true);assert.equal(outcome.created,0);assert.ok(phaseReview);assert.equal(phaseReview.id,'');assert.equal(String(phaseReview.error.code),String(code));assert.equal(phaseReview.error.raw,response);await sc.createStagedSubdivisions(PARENT);assert.equal(staged.writes.length,1);assert.deepEqual(Array.from(sc.S.subdivisionDraft.rows,row=>row.key),['a','b']);assert.equal(sc.S.subdivisions.length,0);
}
// Actual editor rejects failure flags inside native data and never applies a local-only Saved change.
{
  const h=harness(),c=h.c;c.S.editorNew=false;c.S.editorId=ID;c.S.properties=[{ID,Notes:'persisted'}];h.input('Notes','unsaved','persisted');c.savePanel();await settle();assert.equal(c.S.properties[0].Notes,'persisted');assert.equal(h.toasts.length,0);assert.equal(c.S.modalOpen,true);assert.ok(!h.statuses.includes('Saved'));
}
// The modal saves unrelated edits without submitting a historical Offer Subtype.
{
  const h=harness(),c=h.c;c.S.editorNew=false;c.S.editorId=ID;
  c.S.properties=[{ID,Land_Type:'Offer',Subtype:'Tract',Notes:'persisted'}];
  for(const [field,value] of [['Land_Type','Offer'],['Subtype','Tract']]){
    const input=h.node('f_'+field);input.value=value;input.setAttribute('data-original',value);
    h.input(field,value,value);
  }
  h.input('Notes','Updated note','persisted');c.savePanel();await settle();
  assert.deepEqual(h.writes[0].payload.data,{Notes:'Updated note'});
  assert.equal(c.S.properties[0].Subtype,'Tract');
}
// Actual external mapping batch preserves confirmed rows and quarantines the unknown row before another insert.
{
  const h=harness({create:(config,n,server)=>{if(n===1)return{code:3000,data:{ID}};server.All_External_System_Mappings=[{ID:ID2,...clone(config.payload.data)}];return{code:3000,data:{ID:ID2,success:false}};}}),c=h.c;
  c.S.editorNew=false;c.S.editorType='subdivision';c.S.editorId=PARENT;c.S.modalTab='externalMappings';const rows=[{key:'a',id:'',system:'GP',code:'one',isNew:true},{key:'b',id:'',system:'HCSS',code:'two',isNew:true}];c.S.mappingDraft={subdivisionId:PARENT,rows};
  c.saveExternalMappings();await settle();assert.equal(h.writes.length,2);assert.equal(rows[0].id,ID);assert.equal(rows[0].isNew,false);assert.equal(rows[1].isNew,true);assert.equal(c.S.externalMappings.length,1);assert.equal(c.saveExternalMappings(),false);assert.equal(h.writes.length,2);
  assert.equal(await c.recheckLandCreate('externalMapping'),true);assert.equal(rows[1].id,ID2);assert.equal(rows[1].isNew,false);assert.equal(c.S.externalMappings.length,2);c.saveExternalMappings();await settle();assert.equal(h.writes.length,2,'Recovered and confirmed mapping creates are never resent');
}
// Accepted mapping rows without returned IDs are not retained as unsent inserts
// if a later row fails. Optional display reads cannot reverse the accepted add.
{
  const h=harness({create:(config,n,server)=>{if(n===1){server.All_External_System_Mappings=[{ID,...clone(config.payload.data)}];return{code:3000};}return{code:2899,message:'Second row denied'};}}),c=h.c;c.S.editorNew=false;c.S.editorType='subdivision';c.S.editorId=PARENT;c.S.modalTab='externalMappings';const rows=[{key:'a',id:'',system:'GP',code:'one',isNew:true},{key:'b',id:'',system:'HCSS',code:'two',isNew:true}];c.S.mappingDraft={subdivisionId:PARENT,rows};
  c.saveExternalMappings();await settle();assert.equal(h.writes.length,2);assert.deepEqual(Array.from(c.S.mappingDraft.rows,row=>row.code),['two']);assert.equal(c.S.externalMappings[0].ID,ID);assert.equal(c.S.createReviews.externalMapping,undefined);c.saveExternalMappings();await settle();assert.equal(h.writes.length,3);assert.equal(h.writes[2].payload.data.External_Code,'two','The accepted IDless first row is never resent');
}
// Accepted phase children count as created and leave the staged queue, without
// fabricated row IDs. A display read may later append real Creator IDs.
{
  const h=harness({create:(config,n,server)=>{(server.All_Subdivisions||(server.All_Subdivisions=[])).push({ID:n===1?ID:ID2,...clone(config.payload.data)});return{code:3000};}}),c=h.c;c.S.editorNew=false;c.S.editorType='project';c.S.editorId=PARENT;c.S.subdivisionDraft={key:PARENT,rows:['a','b'].map((key,index)=>({key,name:'Phase '+key,code:key,phase:String(index+1),status:'Active',generateForecasts:false,seq:index+1}))};
  const outcome=await c.createStagedSubdivisions(PARENT);await settle();assert.equal(outcome.created,2);assert.equal(outcome.failed,0);assert.equal(h.writes.length,2);assert.equal(c.S.subdivisionDraft.rows.length,0);assert.deepEqual(Array.from(c.S.subdivisions,row=>row.ID),[ID,ID2]);assert.ok(c.S.subdivisions.every(row=>/^\d+$/.test(row.ID)));await c.createStagedSubdivisions(PARENT);assert.equal(h.writes.length,2);
}
// Actual staged phases retain unsent drafts and stop at an unknown child; recovering the exact child leaves only unsent work.
{
  const h=harness({create:(config,n,server)=>{if(n===1)return{code:3000,data:{ID}};if(n===2){server.All_Subdivisions=[{ID:ID2,...clone(config.payload.data),Project:{ID:PARENT}}];return{code:3000,data:{ID:ID2,error:'Unconfirmed'}};}return{code:3000,data:{ID:'90071992547409934'}};}}),c=h.c;
  c.S.editorNew=false;c.S.editorType='project';c.S.editorId=PARENT;c.S.subdivisionDraft={key:PARENT,rows:['a','b','c'].map((key,index)=>({key,name:'Fixture '+key,code:key,phase:String(index+1),status:'Active',generateForecasts:false,seq:index+1}))};
  const result=await c.createStagedSubdivisions(PARENT);assert.equal(result.created,1);assert.equal(result.unknown,true);assert.equal(h.writes.length,2);assert.deepEqual(Array.from(c.S.subdivisionDraft.rows,row=>row.key),['b','c']);await c.createStagedSubdivisions(PARENT);assert.equal(h.writes.length,2);
  assert.equal(await c.recheckLandCreate('subdivision'),true);assert.deepEqual(Array.from(c.S.subdivisionDraft.rows,row=>row.key),['c']);assert.equal(c.S.subdivisions.length,2);await c.createStagedSubdivisions(PARENT);assert.equal(h.writes.length,3);assert.equal(c.S.subdivisions.length,3);assert.equal(c.S.subdivisionDraft.rows.length,0);
}
// Import's uniqueness scope remains per Lot_Code: another code is distinct work, the unknown code is never replayed.
{
  const h=harness({create:()=>{throw new Error('Native transport reply lost');}}),c=h.c;await assert.rejects(c.createRecord('lot',{Lot_Code:'AA-B01-L001'}));await assert.rejects(c.createRecord('lot',{Lot_Code:'AA-B01-L001'}));assert.equal(h.writes.length,1);await assert.rejects(c.createRecord('lot',{Lot_Code:'AA-B01-L002'}));assert.equal(h.writes.length,2);assert.equal(h.writes[0].payload.data.Lot_Code,'AA-B01-L001');
}
// A committed ambiguous insert can be recovered from equivalent native formatting.
// The same captured record stays quarantined for an actual lost cent, malformed date,
// changed identifier, duplicate lookup, or a missing requested field.
{
  const payload={Common_Name:'Typed recovery',Facility_ID:'000073',Purchase_Price:'12500109.92',cost_per_acre_FT:'52868.000000',Acres:'236.440000',Purchase_Date:'2026-10-05',Insured:'true',Company1:PARENT,Projects:[ID,ID2]},
    saved={ID,Common_Name:'Typed recovery',Facility_ID:'000073',Purchase_Price:'$ 12,500,109.920000',cost_per_acre_FT:'$52,868.00',Acres:'236.44',Purchase_Date:'05-Oct-2026',Insured:true,Company1:{ID:PARENT,zc_display_value:'Company'},Projects:[{ID:ID2},{ID}]};
  const h=harness({create:(config,n,server)=>{server.All_Property=[clone(saved)];return{code:3000,data:{ID,success:false}};}}),c=h.c;
  await assert.rejects(c.createRecord('property',payload));
  const cases=[
    {Purchase_Price:'$12,500,109.90'}, {Facility_ID:'73'}, {Purchase_Date:'2026-02-30'},
    {Purchase_Date:'2026-10-06'}, {Purchase_Price:'$12,50,109.92'}, {Projects:[{ID},{ID}]},
    {Company1:Number(PARENT)}, {Acres:'236.440001'}, {Insured:'false'}, {Purchase_Price:undefined}
  ];
  for(const change of cases){h.server.All_Property=[{...clone(saved),...change}];assert.equal(await c.recheckLandCreate('property'),false,JSON.stringify(change));assert.ok(c.S.createReviews.property);assert.equal(c.S.properties.length,0);await assert.rejects(c.createRecord('property',payload));assert.equal(h.writes.length,1,'An unverified committed create is never replayed');}
  h.server.All_Property=[clone(saved)];assert.equal(await c.recheckLandCreate('property'),true);assert.equal(c.S.createReviews.property,undefined);assert.equal(c.S.properties[0].Purchase_Price,saved.Purchase_Price);assert.equal(h.writes.length,1);assert.ok(h.reads.filter(call=>call.kind==='records').every(call=>call.field_config==='all'&&call.criteria==='(ID == '+ID+')'));
}
// These are form-specific native field types, not inference from numeric-looking text.
for(const credit of ['-$12,500,109.920000','$-12,500,109.920000','($ 12,500,109.920000)','−$12,500,109.920000','$ −12,500,109.920000']){
  const payload={Common_Name:'Credit recovery',Purchase_Price:'-12500109.92'},h=harness({create:(config,n,server)=>{server.All_Property=[{ID,...payload,Purchase_Price:credit}];return{code:3000,data:{ID,success:false}};}}),c=h.c;
  await assert.rejects(c.createRecord('property',payload));assert.equal(await c.recheckLandCreate('property'),true,credit);assert.equal(h.writes.length,1);assert.equal(c.S.properties[0].Purchase_Price,credit);assert.equal(c.S.createReviews.property,undefined);
}
for(const credit of ['-$12,500,109.90','$12,500,109.92','-$-12,500,109.92','(-$12,500,109.92)','$12,50,109.92','($12,500,109.92']){
  const payload={Common_Name:'Unverified credit',Purchase_Price:'-12500109.92'},h=harness({create:(config,n,server)=>{server.All_Property=[{ID,...payload,Purchase_Price:credit}];return{code:3000,data:{ID,success:false}};}}),c=h.c;
  await assert.rejects(c.createRecord('property',payload));assert.equal(await c.recheckLandCreate('property'),false,credit);assert.ok(c.S.createReviews.property);await assert.rejects(c.createRecord('property',payload));assert.equal(h.writes.length,1);
}
{
  const c=harness().c;
  for(const [type,payload,saved]of [
    ['subdivision',{Phase:'02.000',Engineering_Markup:'12.345678',Project:PARENT},{Phase:'2',Engineering_Markup:'12.345678%',Project:{ID:PARENT}}],
    ['lot',{Base_Price:'-12345678.125000',Lot_Number:'001',Close_Date:'2026-10-05'},{Base_Price:'($ 12,345,678.125)',Lot_Number:1,Close_Date:'10/05/2026'}],
    ['forecastYear',{Forecast_Year:'2027',Full_Year_Forecast:'40'},{Forecast_Year:'2027.0',Full_Year_Forecast:'40.000000'}],
    ['builderTakedown',{Interest_Rate_7:'1.250000',Date7_1:'2026-10-05'},{Interest_Rate_7:'1.25%',Date7_1:'05-Oct-2026'}],
    ['additionalItem',{Amount:'12.34',Quantity:'2.0'},{Amount:'$12.340000',Quantity:2}],
    ['company',{Facility_ID:'000073',Account_Number:'000049'},{Facility_ID:'000073',Account_Number:'000049'}],
    ['externalMapping',{External_Code:'000073',Subdivision1:PARENT},{External_Code:'000073',Subdivision1:{ID:PARENT}}]
  ])assert.equal(c.landCreatePayloadMatches(saved,payload,type),true,type);
  for(const [type,payload,saved]of [
    ['company',{Facility_ID:'000073'},{Facility_ID:'73'}],
    ['company',{Account_Number:'000049'},{Account_Number:'49'}],
    ['externalMapping',{External_Code:'000073'},{External_Code:'73'}],
    ['property',{Property_ID:'000073'},{Property_ID:'73'}],
    ['forecast',{Forecast_Year:'02027'},{Forecast_Year:'2027'}],
    ['property',{Purchase_Price:'12500109.92'},{Purchase_Price:'12500109.90'}],
    ['property',{Acres:'9007199254740993.123456'},{Acres:'9007199254740993.123455'}],
    ['property',{ID},{ID:ID2}]
  ])assert.equal(c.landCreatePayloadMatches(saved,payload,type),false,type);
  const forms={property:'Property',project:'Project',subdivision:'Subdivision',company:'Company',milestone:'Milestones',forecast:'Forecast',forecastYear:'Forecast_Year',takedown:'Takedown_Schedule',builderTakedown:'Builder_Takedown',builder:'Builder',lot:'Lots',additionalItem:'Additional_Items',externalMapping:'External_System_Mapping'},aliases={USD:'currency',decimal:'number',checkbox:'bool'};
  for(const [type,form]of Object.entries(forms))for(const field of JSON.parse(fs.readFileSync('creator/generated/fields/'+form+'.json','utf8')).fields){
    if(type==='company'&&['Facility_ID','Account_Number'].includes(field.link_name))continue;
    const expected=field.values&&/\.ID$/.test(field.values)?(field.type==='list'?'multilookup':'lookup'):(aliases[field.type]||field.type);
    if(['currency','number','percentage','date','bool','lookup','multilookup'].includes(expected))assert.equal(c.landCreateFieldType(type,field.link_name),expected,type+'.'+field.link_name+' matches generated schema');
  }
  const descriptor=actual('descriptor'),branches=[...descriptor.matchAll(/(?:if|else if)\(type==="([^"]+)"\)/g)],nativeKinds=['currency','number','percentage','date','bool','lookup','multilookup'];
  for(let i=0;i<branches.length;i++){
    const type=branches[i][1],branch=descriptor.slice(branches[i].index,branches[i+1]?.index||descriptor.length);
    for(const field of branch.matchAll(/F\("([^"]+)","[^"]*","([^"]+)"/g)){
      if(field[2]==='ro')continue;
      assert.equal(c.landCreateFieldType(type,field[1]),nativeKinds.includes(field[2])?field[2]:'text',type+'.'+field[1]+' matches current editor type');
    }
  }
}
assert.ok(source.includes("createCheck.getAttribute('data-recheck-land-create')"),'Mounted panel action invokes the same read-only controller');
console.log('PASS: Land native creates accept resolved replies without shape/ID gates, retain native errors and lost-reply guards, preserve dependent drafts, avoid replay/synthetic IDs, and keep typed manual recovery.');

