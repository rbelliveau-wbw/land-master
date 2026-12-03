import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync('widgets/budget-manager/src/app/widget.html', 'utf8').replaceAll('\r\n', '\n');
const listeners = {blur: [], focusin: []};
const document = {
  nodeType: 9,
  addEventListener(type, callback, capture) {
    if (type === 'blur') assert.equal(capture, true, 'Recipient blur must be captured');
    listeners[type].push(callback);
  }
};
const saves = [];
const importActions = [];
let exportCloses = 0;
const context = vm.createContext({
  document,
  approvalProgress: null,
  cleanVal: value => String(value ?? '').trim(),
  saveApprovalRecipient: (...args) => saves.push(args),
  closeFullBudgetExportMenu: () => { exportCloses++; },
  closeAllImportCombos: () => importActions.push('close'),
  openImportCombo: (id, query) => importActions.push([id, query])
});

// Load the widget's document-level delegated focus listeners with their real bodies.
const helper = source.match(/^function closestFocusTarget\([^\n]*\)\s*\{(?:[^\n]*\}$|[\s\S]*?^\})/m);
if (helper) vm.runInContext(helper[0], context);
const registrations = /^document\.addEventListener\("(?:blur|focusin)",\s*function\b[\s\S]*?\}\s*(?:,\s*true)?\);[ \t]*$/gm;
for (const [registration] of source.matchAll(registrations)) vm.runInContext(registration, context);
function dispatch(type, target) {
  for (const listener of listeners[type]) listener({target});
}
function control(selector, props = {}) {
  return {nodeType: 1, closest(query) { return query === selector ? this : null; }, ...props};
}

for (const target of [document, {nodeType: 3}, null, {}]) {
  dispatch('blur', target);
  dispatch('focusin', target);
}
assert.deepEqual(saves, []);
assert.deepEqual(importActions, []);

const recipient = control('.appr-recipient-edit', {
  value: ' first@example.test ', dataset: {apprrecip: '4410926000000000001', lastSaved: 'first@example.test'}
});
dispatch('blur', control('input'));
dispatch('blur', recipient);
assert.deepEqual(saves, [], 'Unchanged or unrelated fields must not save');
recipient.value = ' second@example.test ';
dispatch('blur', recipient);
dispatch('blur', recipient);
assert.deepEqual(saves, [[recipient.dataset.apprrecip, 'second@example.test', recipient]]);

const beforeExport = exportCloses;
dispatch('focusin', control('#fullBudgetExportWrap'));
assert.equal(exportCloses, beforeExport, 'Focus within the export menu keeps it open');
dispatch('focusin', control('input'));
assert.equal(exportCloses, beforeExport + 1, 'Focus outside the export menu closes it');

let selections = 0;
dispatch('focusin', control('.bmi', {select: () => { selections++; }}));
assert.equal(selections, 1);
dispatch('focusin', control('[data-imp-combo-input]', {
  value: 'Engineering', getAttribute: key => key === 'data-imp-combo-input' ? 'row-4' : null
}));
assert.deepEqual(importActions, ['close', ['row-4', 'Engineering']]);
console.log('PASS Budget Manager document focus events, approval recipient saves, export menu, numeric selection and import search.');
