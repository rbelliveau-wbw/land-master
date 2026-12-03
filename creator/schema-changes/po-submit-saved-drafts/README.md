## Submit Saved Purchase Orders

The `Submit_Saved_Purchase_Orders` decision box in User Access allows the
signed-in employee to submit a saved Draft Purchase Order by any author.
Budget Manager displays **Submit PO** on the read-only draft. The regular
approval route runs as that employee. The grant does not enable draft creation,
editing, deletion, budget changes, or approval decisions.

### Creator Deployment

In Land Master Development, add the default-off decision box under **Budgets**
on the `User_Access` form. Use **Submit Saved Purchase Orders** for the display
label and `Submit_Saved_Purchase_Orders` for the field link name. Save the form
before publishing the updated `managePurchaseOrder` and `poActorResponse`
functions. They reuse the existing `Manage_Purchase_Order` Custom API and
`Payment_Request` and `PO_Operation` fields. No separate API or workflow is required.

Verify a draft from each author with a submit-only test user, including
a stale revision and a draft with a saved modification plan. Verify that editing,
approval decisions, and access without the checkbox are denied. Confirm the
real actor on the submission receipt and the original actor on the draft
creation receipt. Compare the Development functions and field against the
published environment before enabling the grant on an employee record.

### Rollback

Turn off the User Access checkbox to revoke the grant immediately. The
previous Budget Manager release is 122.29.161. Restore the previous functions
before removing the field if a native rollback is needed.
