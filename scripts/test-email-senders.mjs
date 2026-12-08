import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {translate} from './lib/deluge-pdf-test-runtime.mjs';

const sender = 'Notifications@wbdevelopment.com';
let checked = 0;
for (const directory of ['creator/functions', 'creator/workflows']) {
  for (const name of fs.readdirSync(directory).filter(name => name.endsWith('.dg'))) {
    const file = path.join(directory, name);
    const source = fs.readFileSync(file, 'utf8');
    for (const match of source.matchAll(/^\s*from\s*:\s*("[^"]+"|[\w.]+)/gm)) {
      const expression = match[1];
      let value = expression;
      if (!expression.startsWith('"')) {
        const assignments = [...source.matchAll(new RegExp(`^\\s*${expression.replaceAll('.', '\\.')}\\s*=\\s*("[^"]+"|[\\w.]+)`, 'gm'))];
        assert.ok(assignments.length, `${file}: unresolved sender ${expression}`);
        assert.ok(assignments.every(assignment => assignment[1] === JSON.stringify(sender)), `${file}: sender variable must always use ${sender}`);
        value = assignments[0][1];
      }
      assert.equal(value, JSON.stringify(sender), `${file}: application email sender`);
      checked++;
    }
  }
}
assert.ok(checked > 0, 'Must inspect application sendmail senders');

const legalRecordNotification = fs.readFileSync('creator/functions/notifyLegalRecordAdded.dg', 'utf8');
const legalUrl = legalRecordNotification.match(/viewUrl = "([^"]+)";/)?.[1];
assert.equal(legalUrl, 'https://creatorapp.zoho.com/wbdevelopment/land-master/#Page:Legal');
assert.match(legalRecordNotification, /href='" \+ viewUrl \+ "'[^>]*>Open Legal<\/a>/);

// Exercise the native mail decision with Creator lookup rows and a local outbox.
const intercepted = legalRecordNotification.replace(/sendmail\s*\[[\s\S]*?to\s*:\s*(.+)\r?\n\s*subject\s*:\s*(.+)\r?\n\s*message\s*:\s*(.+)\r?\n\s*\]/, 'outbox.push([$2, $3, JSON.stringify($1)]);');
assert.notEqual(intercepted, legalRecordNotification, 'Fixture must intercept the only sendmail call.');
const outbox = [];
const context = vm.createContext({outbox});
vm.runInContext(`
  function ifnull(value, fallback) { return value == null ? fallback : value; }
  function info() {}
  String.prototype.toLong = function() { return String(this); };
  function List() { return []; }
  String.prototype.toList = function(separator) { return this.split(separator); };
  String.prototype.matches = function(pattern) { return new RegExp(pattern).test(this); };
  Array.prototype.add = function(value) { this.push(value); };
  Array.prototype.contains = function(value) { return this.includes(value); };
  Array.prototype.size = function() { return this.length; };
  var configuredRecipients = ' First@Example.com ; first@example.com, invalid, second@example.com ';
  var currentStatus = 'Proposed';
  var thisapp = {PF_Packet_Escape(value) { return value; }};
  function query(form, predicate) {
    if (form === 'Settings') return {Receive_Legal_Notifications:configuredRecipients};
    var rows = form === 'Contract'
      ? [{ID:'100', Work_Module:'Legal', Contract_Name:'ACQ (LOI) - Fixture', Added_User:'test', Status:currentStatus},
         {ID:'101', Work_Module:'Construction', Contract_Name:'Construction Fixture', Added_User:'test', Status:'Proposed'}]
      : [
        {ID:'201', Contract1:'100', Contract_Action:'Draft LOI', Work_Module:'Legal', Added_User:'test'},
        {ID:'202', Contract1:'100', Contract_Action:'Review LOI', Work_Module:'Legal', Added_User:'test'},
        {ID:'203', Contract1:'100', Contract_Action:'Send LOI', Work_Module:'Legal', Added_User:'test'},
        {ID:'204', Contract1:'100', Contract_Action:'Action Added Later', Work_Module:'Legal', Added_User:'test'},
        {ID:'205', Contract1:'100', Contract_Action:'Template', Work_Module:'Legal', Template_Action:true, Added_User:'test'},
        {ID:'206', Contract1:'101', Contract_Action:'Construction Action', Work_Module:'Construction', Added_User:'test'}
      ];
    return rows.find(predicate) || {ID:null};
  }
`, context);
vm.runInContext(translate(intercepted).js.replace(/\binfo (.+);/g, 'info($1);'), context);
vm.runInContext(`
  notifyLegalRecordAdded('100', '');
  for (const id of ['201','202','203']) notifyLegalRecordAdded('100', id);
  notifyLegalRecordAdded('101', '');
  notifyLegalRecordAdded('101', '206');
  currentStatus = 'New';
  notifyLegalRecordAdded('100', '204');
  notifyLegalRecordAdded('100', '205');
  notifyLegalRecordAdded('100', '206');
  configuredRecipients = 'invalid';
  notifyLegalRecordAdded('100', '');
`, context);
assert.deepEqual(outbox.map(([subject]) => subject), [
  'Contract Added to Approval Queue | ACQ (LOI) - Fixture',
  'Action Added | ACQ (LOI) - Fixture',
]);
assert.match(outbox[1][1], /Action Added Later/);
assert.deepEqual(JSON.parse(outbox[0][2]), ['first@example.com', 'second@example.com']);
assert.deepEqual(JSON.parse(outbox[1][2]), ['legal@wbdevelopment.com']);
console.log(`Application email sender checks passed (${checked} sendmail blocks).`);
