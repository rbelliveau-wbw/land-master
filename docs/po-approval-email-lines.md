# Purchase Order Approval Email Lines

Approval requests show the first 10 lines from the current PO revision. The email and the PO Lines worksheet use Cost Code, Vendor, Description, Qty, UOM, Unit Price and Total. The attachment retains every line and the existing detailed and supplemental worksheets. Quantity cells remain numeric and use General formatting. Proposed Budget Changes shows the saved reallocation reason beneath its cost code row when a reason exists.

PO approval emails and standalone Budget Modification approval and rejection emails attach genuine XLSX workbooks. Creator converts the typed workbook source with the same SheetJS library used by the in-app PO download. A conversion failure prevents sending and leaves the delivery unstamped. PO Activity records the preparation failure for the existing retry flow. The in-app download uses its existing contract.

Request subjects, totals, unit prices and the net modification amount use thousands separators. Supplemental outcome messages insert the formatted family total literally to preserve the surrounding HTML.

Creator functions are poExcelWorkbook, sendPurchaseOrderEmail and renderPurchaseOrderOutcomeEmail. The changes read the existing Payment_Request vendor, amount, line count and revision and the current PO_Item cost code, description, quantity, UOM, unit price and amount. There are no schema, Custom API, routing or recipient changes.

Regression coverage includes standard and supplemental requests, escaping, more than 10 lines, numeric quantities, missing manual pricing, exact links and duplicate-send prevention. Release requires publishing the three functions together in Creator. Roll back by publishing their prior function bodies together.

## Creator Release for XLSX Attachments

Publish `approvalWorkbookXlsx` (NodeJs with the `spreadsheetXml` string argument), `approvalWorkbookXlsxFile`, `sendPurchaseOrderEmail` and `sendModificationEmail` together. Install `creator/functions/approvalWorkbookXlsx.cjs` as the cloud function's entry point and upload `widgets/land-master/src/app/vendor/xlsx.full.min.js` into its `node_modules` folder. There are no schema, Custom API, recipient or widget dependencies to promote. The PO sender reads the verified `Budget_Modification.Reason` already included in the captured approval bundle.

Verify with a synthetic workbook through both Creator runtimes and reopen fixtures for PO and Budget Modification attachments. Check reason escaping, multiline text, supplemental worksheets, formulas, typed cells and failure before delivery. Roll back by restoring and publishing the prior two sender bodies.

## Approval Email Review Details

PO requests list completed earlier approvers before the request details and show Total PO Request between Line Items and Budget Modifications. Budget Element Details groups cost codes in numeric order and highlights rows with a charge or credit on this PO. The attached PO Lines worksheet ends with the saved request total as a numeric currency cell. A supplement represents the amount of its new lines and keeps the family totals on the existing supporting worksheet.

PO, Budget Modification, and Budget approval emails omit the generated budget creation date from the display label. Request and need-by dates remain visible. Budget Modification, Budget, and Pro Forma requests show prior approvers from the same approval route. Contract emails already show the approval chain.

Apply the updated `sendPurchaseOrderEmail`, `poExcelWorkbook`, `renderPurchaseOrderOutcomeEmail`, `sendModificationEmail`, `sendApprovalEmail`, and `Send_Proforma_Approval_Email_With_Context` functions together in Creator. Roll back by restoring those six previous function bodies. This change uses the existing XLSX conversion functions and has no widget release or environment mapping.

## Approval Matrices And Outcome Workbooks

Financial approval emails use Role, Approver, and Status columns. PO outcomes attach the captured cost-code summary and keep the configured recipient set. Notification-only PO recipients see the status rows with names withheld. Budget request and reminder emails attach the relevant track workbook. Standalone modification requests, reminders, and rejected notices keep the signed detail workbook.

Standalone Budget Modification and final two-track Budget completion messages are queued only after the approved decision is saved. The existing daily approval reminder job processes the completion queue for assigned approvers, with one delivery per address and approval cycle. Each completion includes the captured approval summary workbook. Failed preparation is bounded and ambiguous sends are retained for review. The reminders keep their established financial approval cadence.

Install the private helpers `approvalEmailMatrix`, `approvalEmailWorkbook`, `financialApprovalCompletionFacts`, `queueFinancialApprovalCompletion`, and `processFinancialApprovalCompletions` before updating the affected senders and approval functions. Publish those changes with `buildPurchaseOrderOutcomeEmail`, `sendPurchaseOrderOutcomeEmail`, `sendPurchaseOrderEmail`, `sendApprovalEmail`, `sendModificationEmail`, `handleApprovalAction`, `sendApprovalReminders`, and `Send_Proforma_Approval_Email_With_Context`. The existing XLSX converter and Activity Log provide workbook generation and retry identity. To roll back, restore the changed callers first, then remove the new private helpers after reviewing queued completion plans. No widget release is required.
