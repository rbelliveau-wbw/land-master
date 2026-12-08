import assert from 'node:assert/strict';
import { clone, header, ID, OTHER, ready } from './fixtures/proforma-sdk-v2-harness.mjs';

const sale = { ...header(), Land_Sale: '3676464.01', Sale_Installments: '2' };
const locked = { ...sale, ID: OTHER, Lock_Inputs: true };
const h = await ready({ storage: { All_Pro_Formas_All_Fields: [sale, locked] } });
const { document, widget } = h;
const host = document.getElementById('edPanes');
const field = key => document.querySelector('[data-k="' + key + '"]');
const rows = () => widget.S.ed.model.saleInstallments;
const renderedRows = () => document.querySelectorAll('#gridSale tr[data-kind="sale"]');
const amounts = () => rows().map(row => Number(row.Cost));
function change(input, value) {
  input.value = value;
  host.oninput({ target: input });
  host.onchange({ target: input });
}

await widget.openEdit(ID, 'land');
assert.equal(widget.S.ed.dirty, true, 'the generated draft can be saved explicitly');
assert.equal(h.storage.All_Land_Installments.length, 0, 'opening never writes');
assert.deepEqual(clone(amounts()), [1838232.01, 1838232]);
assert.equal(renderedRows().length, 2);
const first = rows()[0];
change(renderedRows()[0].querySelector('[data-ik="Month1"]'), '17');
assert.equal(first.Month1, '17');

const count = field('Sale_Installments');
count.focus();
count.value = '1';
host.oninput({ target: count });
assert.equal(rows().length, 2, 'an intermediate digit never removes a row');
assert.equal(document.activeElement, count);
count.value = '12';
host.oninput({ target: count });
host.onchange({ target: count });
assert.equal(field('Sale_Installments'), count, 'resizing only replaces the grid');
assert.equal(renderedRows().length, 12);
assert.equal(rows()[0], first);
assert.equal(first.Month1, '17');

const add = document.getElementById('btnAddSaleInstallment');
host.onclick({ target: add });
assert.equal(renderedRows().length, 13);
assert.equal(count.value, '13');
assert.equal(document.activeElement, renderedRows()[12].querySelector('[data-ik="Month1"]'));

change(count, '2.5');
assert.equal(rows().length, 13);
change(count, '1201');
assert.equal(rows().length, 13);
change(count, '2');
assert.equal(rows().length, 2);
assert.equal(rows()[0], first);
const draftAmount = field('Land_Sale');
const month = renderedRows()[0].querySelector('[data-ik="Month1"]');
change(draftAmount, '200.01');
assert.equal(renderedRows()[0].querySelector('[data-ik="Month1"]'), month);
assert.equal(Math.round(amounts().reduce((sum, amount) => sum + amount, 0) * 100), 20001);
assert.equal(widget.buildSavePayload(widget.S.ed.model, widget.modelToCalc(widget.S.ed.model)).saleInstallments.length, 2);
change(count, '');
change(draftAmount, '');
assert.equal(rows().length, 0);
const cleared = widget.buildHeaderData(widget.S.ed.model, widget.modelToCalc(widget.S.ed.model));
assert.equal(cleared.Sale_Installments, '0');
assert.equal(cleared.Land_Sale, '0');

const readOnly = await ready({ storage: { All_Pro_Formas_All_Fields: [locked] } });
await readOnly.widget.openEdit(OTHER, 'land');
assert.equal(readOnly.widget.S.ed.id, OTHER);
assert.equal(readOnly.widget.S.ed.dirty, false);
assert.equal(readOnly.document.querySelectorAll('#gridSale tr[data-kind="sale"]').length, 0);
assert.equal(readOnly.document.getElementById('btnAddSaleInstallment').disabled, true);

console.log('PASS Land Sale draft recovery, typing, Add Installment, count validation, cent totals and edit locks.');
