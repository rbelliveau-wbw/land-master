## Pro Forma Approval Step Deletion

Reuse the Pro Forma progress dialog for Deleting Approval Step, Updating Approval
Order and Checking Remaining Route. Success requires the targeted check-delete
response to identify the exact string parent/step IDs, confirm absence and a
nonempty contiguous route. Errors retain Check Status without replaying Delete.
No delivery phase applies. Existing pending decisions continue without reset.

## Supplemental PO Approval Predicates

Reuse the managed PO controller/progress modal and exact operation receipts.
The saved destination is the supplement with its original ID, sequence,
captured baseline and new-line count. Submit requires its fresh captured chain;
decisions require the existing sequential/financial/delivery predicates plus
the unchanged approved baseline. Full-line review/workbooks mark additions;
only those additions and their modifications are approved in this round.
Original lines and prior decisions remain unchanged. Unknown results use the
same actor/budget/token read-only Check and never recreate a supplement.
See [the supplemental PO handoff](../../docs/po-supplemental-2026-11-11.md).

# Approval progress pattern

## Approved Budget PDF

Verify the saved final decision and both approval tracks before starting the
approved PDF. Use the existing progress dialog while the batched export runs.
An attachment issue leaves the saved approval visible. Keep the approval
retry hidden for an attachment-only warning and direct the approver to
Attachments after an uncertain response. Confirm attachment success through
the existing upload verification.

## PO Rejection Review — November 10, 2026

Review PO after a saved rejection reloads the exact saved PO through the
existing Get and Balances readers. Restore its persisted reallocation reasons
and reservation before exposing committing controls. A decision response and
the pre-decision editor are insufficient to reconstruct an editable plan.
This read does not repeat Reject or send notifications; failed reads keep the
existing Unavailable / Retry behavior. The PO email helpers use the established
explicit native email validator; retry and unknown-send guards are unchanged.

Repository-wide rule for applicable surfaces; see [scope and exceptions](README.md).

This is Robby's preferred interaction for sending, advancing, rejecting, and completing approvals in Land Master. Read this document **before designing or changing an approval flow in any module**, including a new module. The module's business rules determine who approves and what is finalized; this document defines how the user sees and safely recovers from that work.

## The experience

1. Open an **in-widget modal immediately** when the user commits an approval action. Do not use `window.alert`, `window.confirm`, `window.prompt`, a toast as the only feedback, or an indefinite spinner. If a separate confirmation is required, open progress immediately after the user confirms.
2. Show three named phases with a navy gradient header, progress bar, numbered rows, clear Running / Up next / Done / Failed / Needs retry chips, and a footer with live status and actions. Follow the existing Pro Forma **Submit to Legal** visual treatment. Keep copy short and specific to the object and action.
3. Pace **the display only** so fast operations can be read: the current implementations advance visible phases about every **560 ms** and hold the terminal result until the user dismisses it. Start the write and verification immediately; never delay them for animation. Respect reduced-motion preferences.
4. Keep the modal open until a **verified terminal state**: success, notification warning, or conflict/error. Never auto-close success. Keep Close disabled while a request is still in flight or reconciliation is running.
5. Block duplicate approval and submission actions while progress is active. A lost response must not invite a second blind write.

### Phase labels in current modules

The Pro Forma Send for Approvals tooltip directs users to complete the Offer:
"Complete all required fields in the Offer section before sending for approval."
Once its deferred options load, retain the specific missing-field reasons.
Draft saves accept missing company, broker and parcel details. Supplied values
still need valid formats, and new shared catalog rows need an identifying name
or property ID. When sending for approval, check the saved worksheet for broker
entries and compare property acreage and amount per acre with General Information.
Resolve those discrepancies before confirmation.
For Pro Forma users with Edit All Proformas, known incomplete Offer details
become a Send Anyway confirmation instead of a submission blocker. Explain
blank/incomplete approval emails/PDFs, Offer acreage/estimated price and Legal
submission/PSA/LOI documents in readable 14px text. Keep the independent send
grant and every other submission guard. Deferred reads do not disable Edit All
users' entry action: clicking loads complete references first, then shows the
actual warning. Failed, superseded or denied reads cannot submit. Restore the
originating list/editor before confirmation so Cancel leaves a usable screen.
The native function resolves the signed-in grant.
Keep the approval header in a positioned layer above the route and its numbered
steps so the tooltip remains readable on hover and keyboard focus.

Legal's Review badge loads on module startup and refresh without delaying the
Contracts page. Count a proposed contract and all its actions once, each proposed
action on an existing contract once, and each pending LOI once. The badge shows
the whole queue regardless of page filters; patch its mounted count as background
data arrives. Denied or pending LOI reads retain an explicitly incomplete count.

| Action | Phase 1 | Phase 2 | Phase 3 |
| --- | --- | --- | --- |
| Budget, non-final Approve | Recording approval | Activating the next approver | Sending approval email |
| Budget, final Approve | Recording approval | Completing approval track | Finalizing budget |
| Budget Development/Construction Submit for Approval | Recording approval request | Activating the first approver | Sending approval email |
| Pro Forma Send for Approvals | Recording approval request | Activating the first approver | Sending approval email |
| Budget Modification, create or submit Draft | Recording modification | Activating the first approver | Sending approval email |
| Contract Send for Approvals | Recording approval request | Activating approvers | Sending approval emails |
| Budget Reject | Recording rejection | Returning to the previous approver | Sending return email |
| Pro Forma Reject | Recording rejection | Restarting approval at VP | Sending return email |
| Budget Modification Reject | Recording rejection | Closing approval chain | Notifying prior approvers |
| Contract Legal LOI Reject | Recording Legal rejection | Returning LOI to Pro Forma | Notifying Acquisition |
| Construction Review Reject | Recording rejection | Saving rejection comment | Notifying submitter |

Use the equivalent three short, truthful phases for a new object. A phase is Done only when the targeted persisted state supports it; an API call returning without an error is not proof of routing, delivery, or finalization.

## Verification contract

All Land Master application emails use `Notifications@wbdevelopment.com` as
their sender. This includes approvals, reminders and recap emails, modification
notices, watchdog reports, LOI decisions, and application error alerts. Keep
recipient selection, approval routing, delivery stamps, and duplicate-send
guards unchanged when updating the sender. `scripts/test-email-senders.mjs`
checks deployable function and workflow source; historical exports remain
snapshots of the application at export time.

- Poll **only the targeted reconciliation API and record/track**, about once per second. Do not refresh an entire report or scan unrelated approval flows to infer success. Use the Creator record ID as a string in browser code.
- Keep a bounded reconciliation window: current flows use **20 seconds**, with **one automatic repair attempt after about 5 seconds** when the targeted persisted state permits a safe repair. No infinite spinner or unbounded retry loop. In Budget progress, start this window after the native mutation settles; the time spent submitting or repairing is not failed verification. Keep Close/Retry and duplicate mutations locked while that request remains pending, including retries. Scope callbacks and timers to the current attempt.
- Prefer the existing Custom API and function when they can safely support targeted `Check` and `Repair` modes. Add a new endpoint only when the existing contract cannot serve the new flow. The server must enforce permissions as well as the widget.
- The check response should identify the target and include the parent state, relevant row IDs/statuses/order, pending and approved counts, delivery stamp, recipient role/address, and any object-specific finalization evidence. Scope counts to that track or approval chain.
- Treat `Sent_Date` (or an equivalent delivery stamp) as evidence **only when the email helper writes it after sendmail succeeds**. Clear a stale stamp before activating a new recipient. A submitted request or queued email is not proof that email was sent.
- If the initial write returns an error or times out, check persisted state before deciding what happened. A repeated Start or Approve must be idempotent or guarded against duplicate rows, delivery, and financial writes.
- If a check mode returns an old text response instead of the targeted status snapshot, stop polling immediately. Show a terminal error that says verification is unavailable and the action may have been saved. Never infer success from the write response, and require the matching Creator function to be published before this modal can verify the flow.

### Creator deployment check

GitHub Pages promotion does not deploy Deluge functions. Before publishing Creator, compare the Development editor with the matching `creator/functions/` source for every changed approval function. After publishing, run a read-only targeted check through the Production Custom API using an existing record. Confirm that it returns the structured snapshot expected by the widget; a successful write or an old text response is insufficient. The current rejection checks are `handleApprovalAction` (`CheckReject`), `Handle_Proforma_Approval_Action` (`CheckReject`), `modificationAdmin` (`check-reject`), and `Review_LOI_Request` (`CHECK_REJECT`). Never run a repair mode merely to test deployment.

### Current success predicates

| Flow | Verified success requires |
| --- | --- |
| Budget, non-final Approve | Triggering row is **Approved**; its **immediate successor** is the **only Pending** row in that track; `emailSent === true`; `Sent_Date` is populated; recipient role and address are known. |
| Budget, final Approve | Triggering row and all rows in the track are **Approved**; no row is Pending; the parent budget track is **Approved**; the relevant financial finalization state and totals reconcile. There is no next-approver email phase. |
| Budget Development/Construction start | The selected track is **Pending**; its first row is the **only Pending** row; no row is Approved; the first row ID matches the targeted row; `emailSent` is true and `Sent_Date`, role, and address are populated. `startApprovalChain` refuses to restart an already active track. |
| Pro Forma Send for Approvals | Parent is **Pending Approval** and locked; a chain exists; the first row is the **only Pending** row; no row is Approved; `Sent_Date`, role, and address are populated. |
| Budget Modification create or Draft submit | Modification is **Submitted**; linked approval rows exist; the first row is the **only Pending** row; no row is Approved; `Sent_Date`, role, and address are populated. Both entry paths use the same progress flow. |
| Contract Send for Approvals | The contract is **Awaiting Approvals**; every approver selected at submission is **Awaiting Approval**; each has `Last_Reminder_Date` stamped by the email helper after `sendmail`; recipient addresses are known. The Contract Custom API checks only the selected row IDs and can repair unsent rows once. |
| Budget Reject | The triggering row is **Rejected**; its immediate predecessor is the only **Pending** row in the track; the parent track is **Pending**; and that predecessor has a role, address, and `Sent_Date` stamped after the return email succeeds. `RepairReject` can activate only that predecessor and send only missing mail. |
| Pro Forma Reject | The rejecting row is **Rejected** (or the first row is back to **Pending** after rejecting itself); VP is the only Pending row, no row is Approved, the parent is **Pending Approval**, and VP has a delivery stamp, role, and address. For a first-row self-restart, a lost response cannot always be distinguished from a previously saved identical note; show an error instead of claiming success or blindly resending. |
| Budget Modification Reject | The targeted row and parent modification are **Rejected**, its note matches, and no row remains Pending. The email result can confirm notifications during the active request. There is no persistent rejection-notification stamp; an ambiguous email response yields a warning and cannot be resent automatically. |
| Contract Legal LOI Reject | The target Pro Forma has `LOI_Legal_Status=Rejected`, the Legal note matches, and the approval token is cleared. The write response confirms an Acquisition notification only after `sendmail` succeeds. If the response is lost, show a warning; a guarded retry may repeat the decision only while the LOI is still Pending Approval. |

For a new module, write its equivalent parent, row, delivery, and finalization predicates before building the modal. Do not copy Budget's financial rules or Pro Forma's role order into an unrelated object.

## Terminal states and recovery

Purchase Order prewrite rejection receipts (`writeState: "not-started"`) say
**Purchase Order Not Saved** and **No changes were saved. Review the error before
trying again.** Keep the actual error visible and offer the existing draft
review/Close actions. Do not ask for saved-status recovery for a definitive
rejection. Unknown replies retain **Check status** and their no-replay guard.
Budget Manager 122.29.106 covers both paths in `scripts/test-po-progress.mjs`.

Saved PO View/Edit/Attachments may open a fresh read-only record while that
unknown operation remains retained. Show the warning and Check Status without
restoring progress automatically. Explicit Check targets the original actor,
budget and token; superseded saved-record reads cannot replace its captured
model. Keep the same write lock through close/reopen and failed reads. Budget
Manager 122.29.114 covers this in `scripts/test-po-unresolved-open.mjs`, included
by the controller validation entry.

| State | What the modal says and does |
| --- | --- |
| Success | State the verified outcome. For a non-final Budget approval: **“Approved and routed to {role}. Email sent to {address}.”** For final Budget approval: **“Approval track complete. Budget finalized.”** Offer **Done**; keep the result visible until dismissed. |
| Notification warning | Use only when the next or first approver is verified active but email delivery is not. Say the approver is active and the email could not be verified. Offer **Retry email** and **Close**. Retry checks current state first, then sends only the missing email to that active approver. |
| Conflict/error | Explain the failed or unknown verification concisely, without claiming routing succeeded. Examples: **“Approval was recorded, but routing or finalization could not be verified.”** or **“The approval could not be verified. Check its status before trying again.”** Offer **Try again** and **Close**. |

`Try again` must first re-read the targeted persisted state. It may perform one safe, idempotent repair or retry appropriate to that state; it must not blindly repeat a create, send duplicate mail, advance a second successor, or replay partial financial finalization. If a create response lacks an ID, resolve a unique persisted record before reconciling; otherwise show an error that asks the user to inspect the list. The next retry attempt still has its own deadline and terminal result.

For terminal rejections with no persisted notification stamp, use **Try again** to recheck the record. Do not label it **Retry email** or resend an ambiguous notification. A successful status check proves the rejection, not email delivery.

The modal can show a failure on phase 1, 2, or 3 according to what is known. A notification warning marks routing Done and email Needs retry. Never mark a later phase Done based only on elapsed time.

## Accessibility and interaction

- Use `role="dialog"`, `aria-modal="true"`, a programmatic title and description, and an `aria-live="polite"` status region. Announce phase and terminal changes without announcing each animation frame.
- Move focus into the modal on open, trap Tab and Shift+Tab, prevent interaction with the page behind it, and return focus to the original action when it closes.
- Escape and Close work **only after the request reaches a terminal, safe-to-dismiss state**. While work or reconciliation is active, keep focus in the dialog and explain that it is still working.
- Give Retry email, Try again, Close, and Done visible labels and keyboard focus styles. Keep the layout usable on narrow screens and under reduced motion.

## Implementation references

- [Budget Approval Progress and Budget Modification send flow](../../widgets/budget-manager/src/app/widget.html): `approvalProgress*`, `inspectApprovalProgress`, `openModificationProgress`.
- [Pro Forma Send for Approvals flow](../../widgets/proforma-manager/src/app/widget.html): `pfApproval*`, `runStartProformaApproval`.
- [Budget reconciliation function](../../creator/functions/handleApprovalAction.dg), [Modification reconciliation function](../../creator/functions/modificationAdmin.dg), and [Pro Forma start/check/repair function](../../creator/functions/Start_Proforma_Approval_Chain.dg).
- [Contract Send for Approvals flow](../../widgets/contract-management/src/app/widget.html) and [targeted Contract reconciliation function](../../creator/functions/Send_Contract_Approvals.dg).
- [Focused regression checks](../../scripts/test-send-approval-progress.mjs) and module-specific rules in [Budget](../modules/budget.md) and [Pro Forma](../modules/proforma.md).

For each new approval flow, verify immediate open, fast success with readable phases, delayed routing, email failure and Retry email, stale/conflicting rows, ambiguous write response, timeout, safe Try again, duplicate clicks, final-step reconciliation if applicable, keyboard focus/Tab/Escape, narrow viewport, and reduced motion. Document the object-specific predicates, Creator function/API contract, permissions, and rollback in that module's knowledge page.

## Contracts Review Accept — October 6, 2026

The explicit request makes contract/action Accept a direct action with no
confirmation or progress modal. Show Accepting on the row, disable duplicate
commits, verify proposed actions before releasing their parent, and retain
unknown writes for read-only checking. Decline retains its confirmation. Require
a confirmed Approval Queue grant; Proposed is read-only outside Review. This
exception does not change token-based LOI review or other approval progress dialogs.

## Pro Forma Settings routing — October 14, 2026

Unsent route cards show each recipient without a repeated Settings attribution.
Saved routes retain their sent/responded metadata.

Pro Forma submissions now preview Settings through a safe read-only Check
request with `settingsPreview: true`. Confirm the ordered recipients before
the committing send and check that intent before native execution-row writes.
An old native response blocks submission. A definite Settings preflight failure
is reconciled once and ends with its reason; Repair cannot activate untouched
Draft defaults. Existing submitted recipients and approval-progress terminal
predicates remain in force. See [the routing contract](../../docs/proforma-settings-approval-routing-2026-10-14.md).

## Purchase Order results — October 13, 2026

Use Legal's compact approval progress/result treatment for managed PO actions.
Keep the editor's large worksheet dimensions separate. Use the navy header,
slim bar, colored numbered stages and outcome, with saved lines/modifications/
captured approval statuses collapsed under Saved items. Done dismisses; Review
PO returns to the saved record. Check status appears only after an unknown reply
and retains the existing read-only controller recovery. Notification warnings
must not look like verified delivery. Keep focus, inert background, pending
locks and display-only pacing; this styling does not change approval routing.

## Compact progress width — October 20, 2026

Routine save/submission/approval progress should be about 540px wide, bounded by
the viewport. It does not need the width of the originating worksheet. Scope
editor-only width rules away from progress mode, including relational :has()
selectors for a hidden sidebar. The same compact shell applies to pending,
finished and recovery states. Wider destination tables may retain their existing
width when their actual columns require it. Preserve progress, focus and pending
Close/duplicate-write locks; this is a presentation rule, not a timing change.

## Fresh Contract Recipients — November 3, 2026

Internal Approvals reads the opened parent and its approval rows before showing
recipients, including extra VPs inserted by native creation hooks. Keep Send
disabled during failed or pending reads and offer a bounded read-only Retry.
Refresh the exact parent route again before recipient confirmation; preserve
completed/read-only history, local inline repaints, actor/modal scope and the
existing native Send/Check/Repair flow. These business preconditions do not
change save acknowledgement handling or introduce post-save field comparisons.

## Pro Forma Resend Placement — November 5, 2026

Pending Pro Forma cards place **Resend** before **Save Note** in the approval
action row. Users with scoped send access but no approval-edit permission see
Resend alone. Both reuse the existing resend handler; this presentation change
does not change resend progress, delivery verification or Settings routing.

## Pro Forma Completion Email Owners — November 5, 2026

The approved **Owners at top** layout adds a pale blue **Pro Forma Owners**
section first in the fully approved / Ready for Legal Module email body,
directly below the mail client's attachment area. Reuse the existing saved-owner
lookup, display-name fallbacks, deduplication and HTML escaping. This section is
limited to completion mail and changes no approval routing, recipient list,
PDF packet, progress phase, reconciliation or retry behavior. The source change
requires user publication of `Send_Proforma_Approval_Email_With_Context` in
Creator; Pages promotion does not publish it.


## Construction Review Rejection — November 6, 2026

The Construction Reject dialog requires a reason, then opens compact progress
for the saved decision, comment and submitter notification. Its authenticated
`manageConstructionReview` action stores an immutable original snapshot and
unique decision/email-attempt claims. Reuse the existing Construction review
permission; CFO and Dev/Land Acq submit defaults do not become review grants.

Confirmed notification success requires the saved Rejected parent, matching
decision operation, recorded comment and a matching email attempt stamped only
after sendmail succeeds. Missing recipient or confirmed mail failure leaves the
rejection saved with a warning and permits only a guarded email retry. An
ambiguous sending/unknown attempt permits read-only Check, never automatic
resend. Preserve acknowledged-save policy, pending duplicate locks, focus,
reduced motion and targeted lost-reply recovery. See [the feature
contract](../../docs/construction-rejection-2026-11-06.md) for native guards,
profile checks, environment API suffixes and deployment evidence.

Construction **View Rejection** and read-only **Check Status** use checking/loading
stage labels and **Rejection Details** on success. They must not present a saved
decision read as a new rejection or a new notification send. Patch the mounted
stage labels when a guarded email retry changes the action.

## PO Outcome Notifications — November 10, 2026

Final PO Approved/Rejected decisions have separate outcome mail. Keep existing
decision, chain, reserved commitment, financial and phase-lock predicates. Start
outcome mail only after a verified terminal decision releases its lock; a mail
problem leaves that decision saved. Intermediate approvals retain the existing
next-Pending-approver email path. Read-only CheckDecision never starts outcome
mail or repeats finalization.

Terminal success may say **Outcome notifications sent** only when the exact
PO/Budget/revision outcome snapshot has `contract: po-outcome-email-v1`,
`state: Sent`, `emailSent: true` and stamped send evidence. API success or the
Approved/Rejected parent alone proves no email success. A missing, Failed,
Partial, Preparing or Unknown notification keeps the saved decision visible and
offers **Email Activity**, with the final stage **Confirm Outcome Email** marked
for attention. Sent means Creator accepted the send request, not recipient
delivery/read. A stamped Skipped address can reuse an already confirmed send.

Activity retry is distinct from approving/rejecting again. Only the latest
confirmed Failed recipient attempt in the same revision and with a server
grant exposes Retry Email. Capture the exact activity/operation and stable
`recipientKey`; an address corrected after failure cannot inherit another
recipient's sent status. Configuration-only failures reconcile their newly
captured plan as a whole. Sending/Unknown/Preparing never permits blind resend.
A lost retry reply retains its operation through close/reopen and offers
read-only Check Status. That read uses checking labels rather than pretending
to send another notification.

Every settled email result, including Unknown, offers **Back To Activity**.
Return to the history list and refresh it read-only; do not trap the Budget log
behind a retained result screen. Close clears result presentation, so reopen
also shows history. Retain exact unresolved identities per recipient/operation
across other row actions and replacement reads. Only that unresolved target is
Check-only; other confirmed Failed recipients remain usable. A lost initial or
plan-level send retains its aggregate no-replay guard until an exact check.

A server-confirmed Not Started outcome may expose an explicit initial retry.
An interrupted plan with `canResumeEmail` and its exact plan ID may expose
Resume Outcome Emails for never-claimed recipients only; it cannot replay
existing attempts. Retain compact mounted progress, pending close/duplicate
locks, inert background, focus/Escape behavior, truthful phases and display-only
pacing/reduced motion. The outcome email contains concise cost-code totals and
no workbook attachment; existing Pending-approver mail keeps its attachment.

See [the PO feature contract](../../docs/po-outcome-notifications-2026-11-10.md)
for native claims, activity DTO/actions, configuration, verification and
rollback. Native publication and release evidence remain separately recorded.

### PO Packet Budget Element Details

The email and workbook show Current Bud Mod between Available and This PO.
Remaining includes that PO's captured pending signed element change: Available
+ Current Bud Mod − This PO. Keep approved changes in Approved Mods only and
unknown allocations unavailable. Use readable 14px email table text and the
same shared native row producer in both outputs. These read-only display
changes do not advance approvals, send mail or change progress behavior.

### Legacy PO Rule Migration

An existing PO policy whose saved route differs from the fixed VP → CFO → conditional COO route exposes Save Rule in its editor. Opening is read-only; Save Rule uses the existing audited save progress and retains the exact published policy ID, scope and enabled state. Already normalized rules retain ordinary inline saves.

## PO Approval Email Content — November 12, 2026

Regular and supplemental requests share sendPurchaseOrderEmail and its navy
header, exact environment-aware Review Purchase Order link and Excel attachment.
Build the supplemental title/reference/baseline text before assembling HTML;
never regex-replace rendered HTML with currency text. Native Deluge returns null
for the unescaped dollar amounts in the old replacement. Show PO_Description
and current-revision PO_Item.Description with HTML escaping and preserved line
breaks. Supplemental lines are the additions under review. Keep native routing,
permissions, workbook generation and delivery/retry guards unchanged.


## Pro Forma Packet Approval List

Printed packets show Approved By: in the identity header as two columns of role,
assigned name and actual status, using the adjacent metadata size approved by the
user. Preserve overflow identities in continuation pages. A completed packet
shows Fully Approved and the existing completion email sends it to all distinct
route approvers; do not add another sender or replay completed approvals.
