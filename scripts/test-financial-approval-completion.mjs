import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {compileDelugePO} from './test-po-test-cfo-backend.mjs';
import {approvalXlsxFixture,readApprovalXlsx} from './lib/approval-xlsx-fixture.mjs';

const names=['approvalEmailMatrix','approvalEmailWorkbook','activityEmailClaim','financialApprovalCompletionFacts','queueFinancialApprovalCompletion','processFinancialApprovalCompletions'];
const programs=names.map(name=>compileDelugePO(fs.readFileSync('creator/functions/'+name+'.dg','utf8')
 .replace('sort by ID range from 0 to 3','sort by ID'))+';thisapp.'+name+'='+name+';').join('\n');
const context=vm.createContext({approvalXlsxFixture});
vm.runInContext(`
 function wrap(value){if(Array.isArray(value))return value.map(wrap);if(!value||typeof value!=='object'||Object.hasOwn(value,'get'))return value;
  for(const key of Object.keys(value))value[key]=wrap(value[key]);
  return Object.defineProperties(value,{get:{value(key){return this[key]??null;}},put:{value(key,entry){this[key]=wrap(entry);}},toString:{value(){return JSON.stringify(this);}}});
 }
 function recordValues(...pairs){const result={};for(let i=0;i<pairs.length;i+=2)result[pairs[i]]=pairs[i+1];return wrap(result);}
 function Map(){return wrap({});} function List(){return [];} function choose(condition,yes,no){return condition?yes:no;} function ifnull(value,fallback){return value??fallback;}
 Array.prototype.add=function(value){this.push(value);};Array.prototype.contains=function(value){return this.includes(value);};
 Array.prototype.count=Array.prototype.size=function(){return this.length;};
 String.prototype.toMap=function(){return wrap(JSON.parse(this));};
 String.prototype.matches=function(regex){return new RegExp('^(?:'+regex+')$').test(this);};
 String.prototype.toLong=String.prototype.toDecimal=Number.prototype.toDecimal=Number.prototype.toLong=function(){return Number(this);};
 String.prototype.replaceAll=function(regex,replacement){return this.replace(new RegExp(regex,'g'),replacement);};
 let fails=false, workbookFails=false;
 const mails=[], tables={Activity_Log:[],User_Access:[{ID:21,Approver_Email:'avery@example.test',Full_Name:'Avery Reed'}], Add_Budget:[{ID:7,Archived:false,Budget_Name:'Pine Run - 06/17/2025',Budget_Grand_Total:250000}],Budget_Modification:[],Budget_Approvals:[]};
 tables.Budget_Modification=[{ID:8,Status:'Approved',Budget:tables.Add_Budget[0],Budget_Item:{Item_Name:'Grading'},Amount:800,Modification_Type:'Decrease'}];
 tables.Budget_Approvals=[
  {ID:31,Budget:7,Type1:'Development',Sort_Order:1,Title:'VP',Approver:'avery@example.test',Status:'Approved',Responded_Date:'2026-12-01'},
  {ID:32,Budget:7,Type1:'Construction',Sort_Order:2,Title:'CFO',Approver:'AVERY@example.test',Status:'Approved',Responded_Date:'2026-12-02'},
  {ID:41,Budget_Modification:8,Type1:'Modification',Sort_Order:1,Title:'VP',Approver:'avery@example.test',Status:'Approved',Responded_Date:'2026-12-03'},
  {ID:42,Budget_Modification:8,Type1:'Modification',Sort_Order:2,Title:'CFO',Approver:'morgan@example.test',Status:'Approved',Responded_Date:'2026-12-03'}];
 function query(form,predicate,sort){const rows=tables[form].filter(predicate);if(sort)rows.sort((a,b)=>a[sort]-b[sort]);
  return new Proxy(rows,{get(target,key){return key in target||typeof key==='symbol'?target[key]:target[0]?.[key]??null;},
   set(target,key,value){if(!target.length)throw Error('Missing record');target[0][key]=value;return true;}});
 }
 function insertRecord(form,data){if(tables[form].some(row=>row.Claim_Key===data.Claim_Key))throw Error('Duplicate claim');
  data.ID=100+tables[form].length;tables[form].push(data);return data.ID;
 }
 function sendMail(message){if(fails)throw Error('Timeout without acknowledgment');mails.push(message);}
 const zoho={currenttime:'2026-12-03T17:30:00',loginuser:'owner',encryption:{sha256(value){return value;}}};
 const thisapp={approvalWorkbookXlsxFile(xml,name){return workbookFails?wrap({success:false}):wrap({success:true,file:approvalXlsxFixture(xml,name)});}};
 `+programs,context);
const run=code=>vm.runInContext(code,context);
assert.match(run('queueFinancialApprovalCompletion("Budget","7")'),/queued/);
assert.match(run('queueFinancialApprovalCompletion("Budget","7")'),/Review/);
assert.equal(run('tables.Activity_Log.length'),1);
run('tables.Add_Budget[0].Budget_Grand_Total=250999; processFinancialApprovalCompletions(); processFinancialApprovalCompletions();');
let mails=run('mails');
assert.equal(mails.length,1,'the same email in both tracks receives one copy: '+run('JSON.stringify(tables.Activity_Log)'));
assert.equal(mails[0].to,'avery@example.test');
assert.match(mails[0].message,/Development · VP[^]*Avery Reed[^]*Approved[^]*Construction · CFO/);
assert.equal(readApprovalXlsx(mails[0].Attachments).Sheets['Approval Summary'].B4.v,250000,'completion sends the captured amount');
run('queueFinancialApprovalCompletion("Budget Modification","8"); workbookFails=true; processFinancialApprovalCompletions();');
assert.equal(mails.length,1,'workbook failure never sends a partial message');
run('workbookFails=false; processFinancialApprovalCompletions();');
assert.deepEqual(Array.from(mails.slice(1),mail=>mail.to),['avery@example.test','morgan@example.test']);
assert.equal(readApprovalXlsx(mails[1].Attachments).Sheets['Approval Summary'].B4.v,-800);
run('tables.Budget_Approvals[2].Responded_Date="2026-12-04"; queueFinancialApprovalCompletion("Budget Modification","8"); fails=true; processFinancialApprovalCompletions(); fails=false; processFinancialApprovalCompletions();');
assert.equal(mails.length,3,'ambiguous sends are never retried');
assert.equal(run('tables.Activity_Log.filter(row=>row.Status==="Unknown").length'),3);
console.log('Completion emails: exact approval cycle, assigned recipients only, one copy, signed workbooks, safe retry and ambiguous-send protection.');
