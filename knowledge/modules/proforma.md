## Gross Profit Column in the Pro Formas Report

The Pro Formas report labels its sortable profit column Gross Profit, matching
the Dashboard and Edit Pro Forma. Values and sorting still use the existing
Creator field Add_Pro_Forma.Net_Profit. The Dashboard Sensitivity label also
uses Title Case.

Production rollback: Proforma Manager widget release 1.80.164.

## Gross Profit Card in Edit Pro Forma

In the two-column editor, the navy Gross Profit card stays at the top of
the workspace as the form scrolls. Inflows, Outflows, Timeline and the
editor actions scroll with the form. Gross Profit uses the same calculation
as the Dashboard.

Production rollback: Proforma Manager widget release 1.80.163.

## Offer Company Facility ID — 1.80.152, November 13, 2026

Create Purchasing Company accepts exactly three suffix digits. The existing
Development Group entity (Development Services) adds 5; Land Investment adds 4.
For example, 007 produces Facility ID 5007 or 4007. The company name retains
Series 007. Preview, validation and submission use the same entity mapping;
existing companies and Property Facility IDs are unchanged.

Affected fields: Company.Company_Name and Company.Facility_ID through the existing
Save_PF quick_create_company operation (proforma_save). No Creator changes or
publication are required. Regression: both entities, leading zeroes, entity
switches, invalid input and the submitted native payload. Rollback: 1.80.151.

## Approval Delete Icon — 1.80.151

The saved approval Delete action uses the existing attachment trashcan SVG in a compact bottom-right icon button. Permissions, confirmation and routing are unchanged. No Creator update is required. Rollback: 1.80.149.

## Delete A Saved Approval Step — November 12, 2026

Users with User_Access.Edit_All_Proformas may Delete Approval on a saved
non-Pending step. Approval-only or owned-record grants do not grant deletion.
The server checks the current logged-in actor, exact parent/approval IDs,
current status and at least one surviving step. It deletes only the selected
Budget_Approvals row and renumbers Sort_Order, preserving other decisions,
notes, dates, recipients and Add_Pro_Forma status/lock. Settings remains the
source for new routes; add/rename/reorder/recipient editing stays retired.
Deleting the last future step makes the preceding approver the final step.
The existing decision function routes using the revised Sort_Order and completes
the chain when its final remaining approver approves. No email is sent by deletion.

Manage_Proforma_Approval_Config retains its six string arguments and now accepts
delete and read-only check-delete. Both require Edit All Pro Formas. The
proforma-approval-delete-v1 response contains string parent/target IDs, deleted,
contiguous, rowCount and remaining route IDs/orders/statuses. The progress dialog
checks this exact target and nonempty contiguous route before declaring success.
Unknown results offer Check Status only; they never replay Delete automatically.
The surviving approval rows use the shared keyed movement animation.

Affected forms/fields: User_Access.User/Edit_All_Proformas (read),
Budget_Approvals.Proforma/Status (guards), ID (delete), Sort_Order (renumber);
Add_Pro_Forma.ID (read). No new schema or API signatures. Creator compilation
and publication of Manage_Proforma_Approval_Config are required.
Regression: native-source permission/status/scope/last-row/replay guards,
first/middle/last removal, preserved pending note/delivery/parent state,
read-only recovery and unchanged Settings configuration guards.
Widget rollback: 1.80.146; restore the prior retired Creator function if needed.
Deleted execution rows require their own data restore; rollback does not recreate them.

## Native Delete Reconciliation November 11 2026

Resolved native delete replies with an ambiguous acknowledgement are recovered
using fresh captured-ID absence checks. Explicit Creator errors still fail and
no delete is automatically replayed. See [scope, verification and rollback](../../docs/native-delete-reconciliation-2026-11-11.md).

## Cold Approval Menu Fix — 1.80.144, November 10, 2026

Edit All Proformas users with send access now have an enabled Send For Approvals
action before the deferred Offer reference data loads. Pending reads are a
preparation state, not confirmed incomplete data. Clicking still loads the full
actor-bound reference snapshot before checking actual completeness, resolving
the route or showing Send Anyway. Failed/denied/superseded reads cannot submit.
The list or editor is restored before confirmation; Cancel no longer leaves the
loading screen behind. Correct the menu's malformed aria-disabled quote and
handle the normal list state where the editor has no model during cleanup.

Changed: widget HTML/config, manifest, release/environment mapping, lazy-startup
and Settings-routing regressions, this guide and approval-progress guide. This
follow-up adds no forms, fields, functions or API arguments. It uses the
Start_Proforma_Approval_Chain Edit All exception from 1.80.143. The user explicitly
authorized publishing that Creator change on November 10. Regression executes
the actual cold main-list button and deferred native read boundaries, held and
denied reads, both list/editor return paths, real warning/Cancel and zero writes
before confirmation. Existing permission, archive/history and routing tests stay.
Run npm run validate and npm run build:pages. Widget rollback: 1.80.143; that
restores the cold-menu issue, so prefer a forward fix. No real approval email is
sent as a test.

Creator Production is already at 9.181, with no pending Development changes.
Its version-history comparison includes Start_Proforma_Approval_Chain, and the
new side matches the repository body ignoring Creator whitespace. No additional
Creator publication is required for 1.80.144.

## Incomplete Offer Approval Exception — 1.80.143, November 10, 2026

Users with both Edit All Proformas and Send Pro Formas for Approvals may
submit an incomplete Offer for approvals from the list menu or Approvals tab.
The shared gate permits only known incomplete Offer data; unavailable reference
reads, unsaved edits, archive and existing approval history retain their guards.
Send With Incomplete Offer? explains that approval emails/PDFs may have missing
buyer/seller/property details, Offer acreage/estimated price may be incomplete,
and Legal submission or PSA/LOI documents may be blocked or incomplete. Cancel
performs no write; Send Anyway uses the unchanged Settings route and progress.
Complete Offers retain the ordinary confirmation. No permission is inferred
from ownership or approval-editing access alone.

The existing Start_Proforma_Approval_Chain Custom API/function bypasses only its
Purchasing Company and linked Seller/Property completeness checks when the
signed-in User_Access.Edit_All_Proformas is true. It does not trust a client flag.
Independent send access, ownership scope, immutable route intent, approval
history, duplicate-send protection, Check/Repair and delivery predicates remain.
LOI submission, financial calculations, email content, PDF generation and Writer
behavior are unchanged. No forms or fields are added or changed; existing
Add_Pro_Forma.Purchasing_Company, Builder and Property fields are read as before.

Changed files: Proforma widget HTML/config, widget manifest, immutable release,
Development/Production mappings, Start_Proforma_Approval_Chain.dg, both Settings
routing regression suites, their package validation entry, this module guide and the approval progress guide.
Focused regressions cover every required missing Seller/Property field and buyer,
non-owner Edit All users, false/null/missing grants, client-flag spoofing,
cancel/confirm, shared list/editor gates, ordinary/complete Offer behavior,
history/replay and unchanged send/delivery. Run npm run validate and
npm run build:pages. The native-body fixture tests control flow locally; real submissions remain
separate live checks. No real approval
email is sent for verification.

**Creator Development saved November 10:** the editor matched the prior function
before editing. The updated body saved without a compiler error; closing and
reopening the function confirmed it matches the repository source (ignoring
Creator whitespace formatting). Production Creator publication remains user-owned
under PMP. Until that publication the
new widget may show Send Anyway, but the old native function still rejects an
incomplete Offer. CI and Pages passed for 89617f60; the agent-owned browser confirmed Production
assets stamped 1.80.143. The warning UI, Cancel and Send Anyway were checked in
a desktop fixture using the actual gate, handler, confirmation and styles.
No new endpoint, argument or widget URL is needed. Rollback:
restore the prior function body and promote widget 1.80.142 in
[environment mappings](../../deploy/environments.json).

## Acquisition Contract Source Lookup — November 6, 2026

Send to Legal already passes the exact Pro Forma ID to
`Create_LOI_Contract(proformaId)` for PSA and LOI. The function now saves it in
the optional single `Contract.Proforma` lookup on new and reused acquisition
contracts. Source identity and agreement subtype take precedence over legacy
name recovery; ambiguous or conflicting historical links must be resolved
before reuse. Existing approval/lock/archive and Submit to Legal Module gates,
Writer generation, action templates, attachment handling and token-based review
retain their existing behavior. No Proforma widget release or new Custom API is
required.

Contract Management's inline choices use a separate limited report containing
ID, Name, Territory and LOI Contract. Existing Legal profiles receive only the
needed read access; the full financial/token report and Pro Forma editing are
not widened. Install and verify the components in the
[Creator handoff](../../creator/schema-changes/contract-proforma-project-2026-11-06/README.md),
including its live Development status, before user-controlled Creator production
publication. A repository/Pages release does not publish Creator components.
No automatic historical backfill or test email is performed.

Focused checks are `scripts/test-contract-proforma-backend.mjs` and the existing
`scripts/test-proforma-legal-access.mjs`; run repository validation and the Pages
build as well. Native compilation, profile checks and real Send to Legal remain
separate verification steps recorded in the handoff. Rollback restores the
prior `Create_LOI_Contract` function while retaining the additive lookup and
existing source-link data.

## Completion Email Owners At Top — November 5, 2026

The fully approved / Ready for Legal Module email starts with a highlighted
**Pro Forma Owners** section, matching the approved “Owners at top” design.
It appears at the beginning of the message body, below the email client's
attachment area and before the existing approval content. Names reuse the
saved `Add_Pro_Forma.Owner` → `User_Access` lookup and the shared escaped,
deduplicated display-name resolver; unassigned owners display **Not assigned**.
This is a presentation change in the `Completed` branch only. Pending,
rejected and resent approval emails, recipients, PDF packets, approval state,
LOI behavior and progress/recovery behavior retain their existing contracts.

Changed files: `creator/functions/Send_Proforma_Approval_Email_With_Context.dg`,
`scripts/test-proforma-completion-email.mjs`, this module guide and the approval
progress guide. No form, field or Custom API contract changes; no widget source,
version, immutable release or environment mapping changes are needed.
The updated Creator function must be saved/compiled in Development and published
by the user under PMP; a main/Pages push alone does not change live email output.
Offline regression executes the actual function with multiple/duplicate/missing
owners, login/email name fallbacks, escaped names, unassigned owners, unchanged
recipients, non-final routing, replay guards and notification failures. No live
email is sent as a test. Creator compilation and native Outlook rendering remain
to be checked during the user's publication.
Verification passed: `npm run validate`, `npm run build:pages` and the focused
completion-email and design-document checks.
Rollback: restore this function from the parent commit and republish Creator;
there is no widget release or data rollback.

## Offer Estimated Price Display — 1.80.141, November 5, 2026

The Offer tab's read-only Estimated Price rounds to the nearest dollar using
the existing `fmtWhole$` formatter on initial render and all four live refresh
paths. For example, 1499999.97 displays as **$1,500,000**. The worksheet model,
acreage/rate calculations, editable inputs, native `LOI_Worksheet.Estimated_Price`
payload and exports retain their existing precision and values. Existing number
transitions and field-exit timing remain in place.

Changed files: Proforma widget HTML/config, widget manifest, Offer controls
regression, this module guide, currency style guidance, environment mapping and
immutable 1.80.141 release. No forms, fields, functions or Custom API contracts
change; no Creator publication is required. Regression checks exercise initial
and live display rounding while calculation and save-payload cents remain exact.
Required checks: `npm run validate` and `npm run build:pages`.
PMP promotes Development and Production to 1.80.141. Rollback: map Production
to 1.80.140 and redeploy Pages; no data rollback is needed.

## Pending Approval Resend — 1.80.140, November 5, 2026

Pending approval cards show **Resend** immediately before **Save Note** for
authorized approvers. Users with scoped send access retain the standalone
Resend action. Both appearances reuse the existing pending-row permission gate,
delegated click handler and `Send_Proforma_Approval_Email` Custom API. Notes,
approval status, Settings routing, email/PDF content and LOI behavior are retained.

This frontend release changes no Creator forms, fields, functions or API
contracts, and requires no Creator publication. Regression coverage exercises
editable and sender-only pending cards, denied/non-pending rows, exact string
IDs and placement before Save Note. No live approval email is sent for testing.
Required validation: `npm run validate` and `npm run build:pages`.
Development and Production are promoted to 1.80.140 under PMP. Rollback: map
Production back to 1.80.139 and redeploy Pages.

Changed files: the Proforma widget HTML/config, widget manifest, approval
renderer regression, this module guide, approval-progress guide, release
shorthand in AGENTS.md, environment mapping and immutable 1.80.140 package.

## Calculated Currency Display — November 4, 2026

Calculated Lot Price and per-unit Additional Cost inputs keep a single visible
amount when a Pro Forma is locked. Their existing animated presentation layer
remains readable while both native input text colors stay transparent, including
the locked editor's important WebKit text-fill rule. Native values, accessibility,
precision, editing permissions and financial calculations are unchanged. No
Creator forms, fields, functions, Custom APIs or deployment change. The existing
number-transition desktop fixture covers both computed inputs unlocked, locked,
unlocked again and under reduced motion. Rollback: Proforma Manager 1.80.138.

## Approval Email Land Purchase Date — November 4, 2026

The shared approval email helper was saved and reloaded in Creator Development
with its purchase date sourced from the first Purchase `Land_Installments.Date1`,
ordered by Installment. Older installment rows without a date derive their month
from the project start plus `Month1 - 1`; records without purchase installments
retain the project start fallback. Multiple installments retain the dashboard's
`(1 of N)` suffix. No approval send or resend was executed. Creator promotion
remains with the user under PMP; the repository source records the same helper
change without publishing Creator.

## Approval Recipient Cards — 1.80.138, November 3, 2026

Unsent Settings-managed approval cards omit the repeated Settings label beneath
each recipient. Saved approval routes retain sent/responded dates, names, roles,
status, notes and existing routing behavior. No Creator forms, fields, functions,
Custom APIs or deployment change. Validation uses the existing Pro Forma routing
checks, full repository validation and Pages build. Rollback: Proforma Manager
1.80.137.

## Prewrite Field Validation — 1.80.137, November 3, 2026

The Save Pro Forma gate now checks typed inputs across the main form, Offer,
new/edited Sellers and Properties, and financial child rows before any write.
Invalid email/phone/date/URL values, malformed numbers, field capacities, catalog
choices and known duplicate/reference errors appear in the existing grouped
validation dialog. Optional blanks and decimal precision remain supported.
No Creator deployment is required. [Coverage, limitations, tests and rollback](../../docs/proforma-prewrite-validation-2026-11-03.md).

## Always-visible attachment picker — 1.80.136, November 2, 2026

Choose Files stays visible in both the attachment modal and record workspace.
The native multiple-file input receives the user's gesture directly inside the
styled control; clicks do not open the picker twice. Upload access, pending and
unknown-write guards disable the control instead of hiding it. Existing upload,
drop, preview and deletion paths are retained. No forms, fields, functions,
Custom APIs or Creator deployment change. Regression checks cover picker routing,
read-only and busy states; full validation and Pages build are required.
Rollback: Proforma Manager 1.80.135.

## Duplication access and final recalculation — 1.80.135, October 29, 2026

Anyone who can view a saved Pro Forma can duplicate it, including non-owners and
read-only users. The copy retains source owners, adds its creator, clears record
IDs and starts as an unlocked Draft. Existing source editing and approval guards
remain. The final native engine request has a bounded 180-second deadline; other
writes retain 30 seconds, and pending/unknown requests cannot be replayed.

Development also has the optimized `Calc_IRR_XIRR_Pro_Forma` workflow: aggregate
monthly cash flows from one existing query instead of querying each month.
Creator promotion is required for the production calculation improvement.
[Native checks, release details and rollback](../../docs/proforma-duplicate-recalculation-2026-10-29.md).

## Delivery strip composer — October 21, 2026

Pro Forma 1.80.131 adopts the approved shared Delivery strip composer.
[Release, regression coverage and rollback](../../docs/comment-delivery-strip-2026-10-21.md).

## Comment email and Post correction — October 21, 2026

Pro Forma 1.80.130 uses stable shared Post feedback; the existing native comment
helper now follows the established typed owner lookup pattern and corrected email validation.
[Native checks, regression coverage and rollback](../../docs/comment-email-post-correction-2026-10-21.md).

## October 21, 2026 follow-up

Pro Forma 1.80.129 adds the navy selected PSA/LOI pill and shared comment-owner email.
[Creator requirements, checks and rollback](../../docs/comment-owner-email-2026-10-21.md).

## Agreement type and AI Review close — 1.80.124, October 21, 2026

Offer → Agreement now has a PSA / LOI pill, default PSA. It persists on
`LOI_Worksheet.Agreement_Type`, exposed by `LOI_Worksheet_Report` and saved by
`proforma_save`. `Create_LOI_Contract` uses the selection for the ACQ subtype,
contract name and checklist. AI Review opts its composite overlay out of
detached exit copies to prevent closing flicker. See the [release and Creator
notes](../../docs/acq-agreement-action-summary-2026-10-21.md) for native changes,
validation, approval cleanup and rollback to 1.80.121.

## Summary labels and dated peak cash — 1.80.121, October 19, 2026

Dashboard top cards and Edit sidebar use Lot Sales, PID/MUD Revenue, Land Sales,
Land Purchase, Engineering and Development for the same existing values. The
sidebar uses Inflows / Total Inflows and Outflows / Total Outflows. Dashboard
Gross Profit and sidebar Net Profit labels, underlying values and calculations
remain unchanged. Cash-flow matrices, assumptions, scenarios, exports, approval
email and PDF labels are outside this naming change.

Peak Cash Out keeps the existing minimum cumulative inflows-minus-outflows
calculation across the full schedule, now displaying the negative amount in
parentheses plus `Mth N · Mon YYYY` underneath. Equal minima use the first month.
The numeric scenario helper still returns the same signed number. Complete
schedules without a deficit show $0 without a date; empty/incomplete schedules
show — without a date. Numeric amount/month transitions preserve stable record
identity, field-exit behavior and reduced motion; calendar month/year stays still.

Changed implementation: `widgets/proforma-manager/src/app/widget.html` and
`number-views.js`; related style guidance, flow/scenario and desktop numeric
regressions, version/hash metadata, immutable 1.80.121 release and environment
mappings. No Creator forms, fields, functions or Custom APIs change, and no
Creator deployment is required. Rollback: restore Pro Forma Development/Production
mappings to 1.80.120 and rebuild Pages using the permanent widget URLs.
Verification passed: full `npm run validate` and `npm run build:pages`, focused
flow/scenario checks, and the actual-renderer desktop Pro Forma numeric fixture.
Coverage includes signed peak formatting, real calendar/model timing, first equal
minimum, full-schedule paging, fractional precision, empty/incomplete/no-deficit
states, unchanged profit displays, schedule-driven amount/month transitions,
static calendar dates, record identity and reduced motion. Dashboard and sidebar
screenshots were reviewed; every immutable release asset matches source.

## Visible subform row boundaries and reliable Add icon — 1.80.120, October 16, 2026

Lot Pricing, PID/MUD and Offer lists now expand/contract their actual wrappers,
including first insertion and last/only-row removal. Cell highlights remain
visible above table fills; fixed column definitions keep empty lists the same
width. The PID/MUD plus icon resolves its containing native Add button. Native
draft changes, focus and field-exit calculations remain immediate
and unchanged. Other keyed subforms share the wrapper registration.
[Fix, regression checks, contracts and rollback](../../docs/proforma-row-motion-fix-2026-10-16.md).

## Shared interaction motion — 1.80.118, October 16, 2026

Applicable tabs, disclosures, keyed rows, authorized refreshes, actual save
feedback, overlays, changed rows and progress meters follow the approved
[repository-wide interaction rule](../design/interaction-motion.md). Every new
feature must use the shared layer and explicit registry. Native field-exit
numbers, business timing and access guards remain. No Creator deployment is
required. [Coverage, checks and rollback](../../docs/interaction-motion-rollout-2026-10-16.md).

## Complete held numbers and scroll containment — 1.80.117, October 16, 2026

Numeric wrappers contain animation overflow so fitting tables do not acquire
scrollbars. Field-exit holds retain complete scalar results and semantic sign
color, including Pro Forma subforms. Native calculations/save timing and Creator
contracts remain unchanged; no Creator deployment is required.
[Changed files, desktop regressions and rollback](../../docs/number-subforms-and-scroll-2026-10-16.md).

## Stable numeric layout — 1.80.116, October 16, 2026

Held old numbers keep their natural width, baseline and position during typing;
real text sizes the committed transition. Insights also removes its visible
bottom description/page footer and fills that space with the matrix. No Creator
contracts or deployment changes. [Verification, files and rollback](../../docs/number-layout-and-insights-footer-2026-10-16.md).

## Keep old numbers visible — 1.80.115, October 15, 2026

Existing calculated numbers stay visible during typing, then transition on field
exit. Nested renders cannot erase the held old value. No Creator contract or
deployment changes. [Fix, verification and rollback](../../docs/number-old-values-visible-2026-10-15.md).

## Pro Forma field-exit numbers — 1.80.114, October 15, 2026

Derived visuals retain their last committed number during typing and replace it
once on field exit. Explicit choices remain immediate; native precision, model
calculations, accessible DOM values, exports and save/API timing are preserved.
No Creator contracts or deployment change. [Release evidence, regressions and
rollback](../../docs/number-field-exit-2026-10-15.md).

## Repository number transitions (1.80.113, October 15, 2026)

Keyed input changes now slide/push the actual formatted values throughout the
editor, dashboard/scenarios, monthly tables/previews, phase pricing/allocation,
LOI quantities, list/activity counts and Budget-transfer review. Native editable
precision/focus, date/record identities, financial math, exports and all existing
save/approval/transfer gates remain authoritative. Reduced motion is immediate.
No Creator deployment is required. All design guides are repository-wide rules
for their applicable surfaces. [Coverage, changed files, regressions, contracts
and rollback to 1.80.112](../../docs/proforma-number-transitions-2026-10-15.md).

## Base and combined construction rates (1.80.112, October 15, 2026)

The dark-blue pricing card shows Base and Base + Add’l under Const. Cost / LF.
Base retains `Const_Cost_FF`; the combined rate is
`(Construction_Cost_Base + Construction_Cost_Addl) / Total_Street_LF` from the
current dashboard calculation. The street-foot basis and Sale Price / FF remain
unchanged. Rates round once for display; construction credits are preserved.
Missing/nonpositive street length or an incomplete schedule shows — for the
combined rate.

No Creator forms, fields, functions or Custom APIs change; no Creator deployment
is required. [Changed files, verification and rollback to 1.80.111](../../docs/proforma-construction-cost-rates-2026-10-15.md).

## Cash text sizing and Gross Profit column (1.80.111, October 15, 2026)

Cash Position snapshots, Positive Cash Flow and Peak Cash Out share a 12px value
size and matching heading styles. Gross Profit is in the second column of the
returns card, aligned beside the stacked ROI / IRR / XIRR values. Desktop card
values adapt to available column width without clipping. Pricing, cash controls,
January resets and all financial calculations are unchanged.

No Creator forms, fields, functions or Custom APIs change; no Creator deployment
is required. [Changed files, desktop checks and rollback to 1.80.110](../../docs/proforma-dashboard-card-sizing-2026-10-15.md).

## Restore stacked returns and move peak funding (1.80.110, October 15, 2026)

The first dashboard card restores its original ROI / IRR / XIRR heading and
large vertically stacked return values. Gross Profit is added below them.
Peak Cash Out moves into the top Cash Position card, under Positive Cash Flow
in its right column; the monthly table controls return to their prior layout.
Pricing, funding calculations and January scroll resets remain unchanged.

No Creator forms, fields, functions or Custom APIs change; no Creator deployment
is required. [Changed files, desktop verification and rollback to 1.80.109](../../docs/proforma-dashboard-card-correction-2026-10-15.md).

## Dashboard profit, pricing and cash-flow navigation (1.80.109, October 15, 2026)

Gross Profit shares the first dashboard card with ROI / IRR / XIRR. The former
standalone profit card displays construction cost per street LF and sale price
per lot front foot; those two rates leave the assumptions strip. Dashboard
scenario profit labels use Gross Profit as well. The persisted `Net_Profit`
field, calculation basis, editor/list labels and export contracts are unchanged.

Peak Cash Out appears beside the cash-flow controls, using the magnitude of the
existing scenario peak-deficit calculation across the full schedule. Empty or
incomplete schedules show —; a complete schedule without a deficit shows $0.
Previous/Next resets horizontal scrolling in the matrix and timeline to January
for Cash Flow, Inflows, Outflows and Timeline, preserving 24-month pagination,
vertical position, row expansion, Cash Position and Positive Cash Flow.

No Creator deployment is required. Verification, changed files, affected
contracts and rollback to `1.80.108`:
[dashboard financial summary](../../docs/proforma-dashboard-financial-summary-2026-10-15.md).

## Cash card columns and dashboard export (1.80.108, October 14, 2026)

Cash Position uses two columns within the same card: anniversary snapshots on
the left, and Positive Cash Flow on the right with the existing project month
number and calendar month/year below its title. The dashboard record bar adds
Export immediately after Comments. It opens the shared PDF, Excel and
LOI/Contract chooser for the currently viewed Pro Forma, preserving the dashboard
and its state through export loading, success and failure.

Changed surfaces: widget source, release/configuration mappings, regression
checks and documentation. No Creator forms, fields, functions, Custom APIs or
records change; no Creator deployment is required. Regression: unchanged
positive-cash timing and snapshots, dashboard action placement and record
identity, hidden action on other views, existing export options and cold/warm
downloads. Rollback: Proforma Manager `1.80.107` in Development and Production.

## Preserve existing approval routes — October 14, 2026 correction

Every PF with saved approval rows retains those rows, including entirely Not Sent
chains. Display and send the saved recipients/order; never substitute Settings
recipients. Only PFs without approval rows use the published enabled Settings
policy. Self-approval is always allowed. Read-only Settings previews preserve
native failure messages and cannot quarantine business writes as unknown sends.
See [release and native promotion handoff](../../docs/proforma-approval-preservation-2026-10-14.md).

## Settings approval routing — October 14, 2026

Untouched Pro Formas preview Settings → Approvals and require its published,
enabled policy at submission. Per-record approver editing and the legacy seeded
route are retired. VP and every selected Dev Mgr come from the document's
Territory across all shared-policy workflows; other roles use Settings
assignments. Existing submitted routes retain recipients, decisions and notes.

The existing Start Custom API safely previews through `Check` with
`settingsPreview: true`; old native responses block sending. `StartSettings`
checks the confirmed policy and recipient identities before execution writes.
Send retains the established three-step progress/modal predicates above, and
Check stays read-only. Repair cannot start untouched Draft legacy rows.
See [functions, workflow retirement, regression and coordinated rollback](../../docs/proforma-settings-approval-routing-2026-10-14.md).

## Attachment form and report rename (1.80.101) — October 11, 2026

Pro Forma file records use `Attachment` and `All_Attachments`, retaining
`Pro_Forma` as the parent lookup and `File_field1` as the upload field. Attachment
counts, file actions and the existing Custom APIs use the renamed form/report.
The October 10 production `.ds` predates this rename; the October 11 Development
export and live Creator Development checks confirm it. Creator promotion remains
with the user. See the
[affected surfaces, regressions and rollback](../../docs/attachment-form-rename-2026-10-11.md).

## Attachment acknowledgements (1.80.99)

Native FILE success (`code:3000` without explicit API failures) now confirms
the captured upload even when Creator omits metadata or sanitizes filenames.
Fresh reads still require the exact attachment ID, parent and current scope;
unknown replies keep saved-file recovery and no-replay protections. Preview,
download, delete and existing write permissions remain unchanged.

Regression: metadata-free success and sanitized/missing report fields across
Production/Development/Stage, parent changes, real failures and lost replies,
one native upload, partial batches and mounted inline progress. No Creator
publication is required. Production rollback: `1.80.98`. See the
[system save policy](../../docs/automatic-save-check-removal-2026-10-08.md).



## Save policy — October 8, 2026

Acknowledged successful saves no longer compare refreshed editable/calculated
fields with the submitted payload. Record identity/count, real API errors,
preflight and duplicate-send guards remain; explicit unknown-reply recovery is
read-only. This supersedes earlier automatic field-equality requirements. See
[implementation, regressions and rollback](../../docs/automatic-save-check-removal-2026-10-08.md).
## Approval tooltip layering (1.80.98)

The approval header sits above the route and its numbered steps so Send for
Approvals reasons remain visible on hover and keyboard focus. This changes CSS
only; no Creator deployment is required. Regression: overlapping tooltip and
COO step, hover/focus, approval progress, repository validation and Pages build.
Production rollback: 1.80.97 via `deploy/environments.json`.

## Approval readiness tooltip (1.80.97)

Before deferred company, seller and property options load, Send for Approvals says:
"Complete all required fields in the Offer section before sending for approval."
After loading, the existing checks still identify missing fields. This changes
copy only; no forms, fields, functions or Custom APIs change, and no Creator
deployment is required. Regression: deferred startup, Offer readiness and approval
progress checks, repository validation and Pages build. Production rollback:
1.80.95 via `deploy/environments.json`.

## Main-page currency (1.80.94)

The main list rounds Land Cost and Net Profit to the nearest dollar, preserving
negative signs, missing values, source records and numeric sorting. No Creator
deployment is required. Regression and rollback to 1.80.93:
[main-page dollar display](../../docs/main-page-dollar-display-2026-10-08.md).

## Currency presentation (1.80.93)

Dollar displays omit trailing `.00`. Dashboard cards, assumptions, cash flow,
scenario comparisons and timeline details show nearest-dollar amounts; editable
controls, source values, calculations and save/readback precision remain intact.
No Creator deployment is required. Regression and rollback to 1.80.92:
[currency display release](../../docs/currency-display-2026-10-08.md).

## Full User Access owner names

Owner pickers and displays prefer User_Access.Full_Name, preserving original
record IDs and login/email permission identities. Blank names keep the existing
fallback. See [scope, verification and rollback](../../docs/owner-full-names.md).

## Attachments stay in the original dialog (1.80.90)

File uploads show a mounted spinner and per-file results in Attachments without opening an extra Save Pro Forma dialog. Native FILE receipts accept one strict documented root or nested data filename/path representation; fresh exact child/Pro_Forma/filepath and captured-byte verification remains required. Scalar persisted file paths/download URLs are verified too. Uncertain uploads keep another send blocked and expose read-only Check saved attachments, terminal Close and reopening the same captured parent. Delayed binary responses cannot verify under a changed Creator actor/environment. Ordinary Save, LOI, approval and financial behavior remain unchanged. No Creator component deployment is required; live upload has not been retested by this patch. Regression details and Production rollback to 1.80.89: [attachment upload audit](../../docs/proforma-attachment-upload-1.80.90.md).
## Save request budget (1.80.88)

Skip no-op lot-pricing updates only after this Save's fresh complete native read
matches every captured field. Reuse those persisted rows for the same workflow's
Dashboard; changed rows retain write/readback verification. The two-row regression
completes in 20 requests with 23 prior requests, staying within the unchanged
45-request allowance. No live timing claim or Creator deployment requirement.
See [scope, verification, limits and rollback](../../docs/proforma-save-request-budget-1.80.88.md).

Dev/Land Acq and CFO Development profiles now show every Pro Forma field with
no configurable field read-only restrictions. Module/report access is unchanged;
the user reports publishing the profiles separately.

## Multirow duplicate save (1.80.87)

Captured lot-pricing rows use distinct workflow-scoped create intents so the
duplicate-operation guard permits multiple intended rows in the same form while
blocking the same pending row. Phase flag verification distinguishes missing
fields from false and names expected/saved values. No Creator deployment is
required. The separate Travis Moltz phase-flags incident still requires his
readback to establish the cause. See [verification, limitations and rollback](../../docs/proforma-multirow-save-1.80.87.md).

## Budget transfer dropdown overlay (1.80.85)

Project and Subdivision choice panels use fixed overlays, preserving the source/destination section height when opened. Placement follows modal scrolling and viewport resizing, flips upward near the viewport bottom, and bounds the internally scrolling result list. Search, alphabetical order, selection, Escape and transfer behavior remain unchanged. UI only: no forms, fields, functions or Custom APIs changed; no Creator deployment required. Regression: open/close Project and Subdivision, filter/select choices, scroll/resize, and transfer preview. Production rollback: 1.80.84 via deploy/environments.json.

## Excel export keeps the report mounted 1.80.84

Excel loads deferred record options inside the export dialog. It leaves the list,
dashboard or editor mounted and performs no main-report refresh or re-render.
Search, scroll, status and unsaved editor drafts remain intact. Failed exports
retain the dialog with retry enabled. No Creator deployment is required.
See [verification, scope and rollback](../../docs/proforma-export-loading-1.80.84.md).

## Empty conversations and shared live logs 1.80.82

Creator no-records envelopes now yield verified empty conversations. Failed
background badge reads stop until explicit reopening rather than repeatedly
consuming the save request allowance. All nine Production widgets receive
continuous local request/queue timing, including decoded native codes and bounded
completed history. See [diagnostics, regression and rollback](../../docs/shared-request-diagnostics-2026-10-05.md).
No Creator deployment is required. Persisted save checks remain unchanged.

## Save timing diagnostics 1.80.81

The collapsed Save log remains available inside the pending modal and is included
in Copy log afterwards. It retains three runs, stage timestamps, active/queued
requests, actual Creator-call time, queue time and the remaining rolling-budget
wait. Diagnostic sampling is local only and stops after settlement; it includes
no business payloads, private record IDs or credentials. The shared adapter adds
timing metadata without changing scheduling, retry, deadlines or verification.
Only PF is promoted. No Creator field/function/API deployment is required.
Regression: pending and completed log retention, clock-controlled queue/native
time separation, full verified Save, unknown outcome and existing SDK2 suites.
Rollback: PF 1.80.80. Live measurements are recorded separately after testing.

## Currency readback and draft balance 1.80.80

The installment balance label now explicitly compares the editable draft. A small on-load draft remainder adjustment does not certify the native amount. Exact currency readback accepts equivalent accounting/signed-dollar/Unicode-minus credits while rejecting changed cents/signs, malformed grouping and conflicting signs. Save errors retain the draft and the no-replay guard. See the [cross-module release, native handoff and rollback](../../docs/systemic-currency-release-2026-10-05.md). Native Creator edits and promotion remain entirely user-owned.

## SDK2 comment/save repair 1.80.72

Release 1.80.73 promotes these fixes to Production and replaces ordinary Save's
technical ledger with a progress bar and one plain-language status. The floating
Retry Creator connection button is removed; fresh page startup still performs
the same authenticated handshake. No changes to save payloads, calculations,
verification or unknown-write recovery. Rollback: 1.80.72; it retains the save
and comment verification repairs but restores the previous presentation.

Comment parent lookup objects and fixed-cost `Per_Unit` blank-to-zero conversion
now use explicit field types during persisted verification. Nested save responses
unwrap to the function result; actual mismatches retain drafts and name fields.
See [deployment, tests and rollback](../../docs/comment-save-sdk2-hotfix-2026-10-05.md).


## Creator SDK2 candidate 1.80.69

The complete widget uses native DATA/FILE/UTIL and a fresh authenticated runtime
handshake. Full User Access and the owner map remain full, including original
uploader names; current-session Production access omits identity arguments.
Counted cursor reads publish complete unique string-ID scopes before editing.
The financial, phase, payload, duplicate, permission and author engines are
preserved from 1.80.65.

Cost rows use the verified `Proforma_Item_Report` for `Proforma_Item`, including
create/update verification and numeric/lookup field types. The historical
`All_Additional_Items` belongs to a different form. The original SDK1 serving
report and current generated metadata establish this mapping; SDK2 count errors
remain errors and do not trigger a broad fallback or permit an empty snapshot.

Save, attachments and captured child deletion retain verified per-record results
and drafts after partial or unknown outcomes. Unknown writes cannot replay;
read-only reconciliation uses captured IDs and persisted field/byte checks.
Deletion uses exact ID batches of at most 200 and verifies absence before any
rebuild. Mounted progress remains until dismissed. Native request deadlines retain
queue slots until settlement, preventing late replies from authorizing another
write. No Creator schema/function/API change is required.

Regression: the five `scripts/test-proforma-sdk-v2*.mjs` suites exercise the
whole source, original engines, saved child/phase/month parity, file bytes,
501-child deletion, drafts, unknown recovery and native envelope compatibility.
These are synthetic transport boundaries. Individual native Dev reads and
controls must pass before Production promotion; no live financial save, upload,
delete, approval email or budget transfer is claimed. Rollback: 1.80.65.

## Send Costs to Budgets (1.80.49, 2026-09-30)

Picker fix in 1.80.52: expanded Project/Subdivision choices grow within the modal's scrolling body, and input filters visible choices ignoring case and surrounding whitespace. [Verification and rollback](../../docs/proforma-budget-picker-1.80.52.md).

In 1.80.53, Project and Subdivision options sort alphabetically by display name; the search field and result list have separate spacing for their focus outlines. [Verification and rollback](../../docs/proforma-budget-picker-1.80.53.md).

In 1.80.54, unique saved subdivision Phase numbers map automatically; unresolved or ambiguous phases keep the assignment picker. The selected phase matrix sorts by Budget Item cost code ascending. Lots, Acres, Equiv. LF, Lot Price, and Land Cost are editable destination Budget values; editing quantities recalculates per-unit costs while saved PF values and allocated base costs remain unchanged. The modal uses one body scroller, editable metric cards, a pinned footer, and a geometrically centered SVG close button. [Deployment, affected fields, verification, and rollback](../../docs/proforma-budget-transfer-review-1.80.54.md).

Production follow-up 1.80.55 versions the transfer model/UI/CSS URLs so cached prior assets cannot survive a normal reload after promotion. Creator remains at 9.25; no further backend changes.

Release 1.80.56 / Creator 9.26 displays destination Item names and Cost_Code pills in a department/category matrix with signed subtotals and collapsible category bands. The pencil edits the final destination Budget Description only, with phase-specific drafts and Reset note; PF descriptions stay unchanged. Capability 3 validates note overrides against recomputed destination writes and includes them in the preview token. [Deployment, regression, and rollback](../../docs/proforma-budget-transfer-groups-1.80.56.md).

Release 1.80.57 centers note pencils against full rows and replaces inline note editing with a compact Save/Cancel dialog. Cancel/Escape discard typing; Save updates only the destination transfer draft. The pinned footer now shows selected-phase and all-phase totals, two-decimal currency, item/Budget counts and transfer status. UI only; Creator remains at 9.26. [Verification and rollback](../../docs/proforma-budget-transfer-footer-1.80.57.md).

Release 1.80.58 compacts the editable destination metrics into the Budget identity row on wide screens and moves phases beneath it as a centered compact pill slider without lot counts. [Verification and rollback](../../docs/proforma-budget-transfer-header-1.80.58.md). UI only; no Creator promotion.

Release 1.80.59 enlarges that phase chooser by 10%, matches the modal's navy gradient, and smoothly slides a shared selection pill between phases, including keyboard selection. Reduced motion disables animation; resize realigns the pill. [Verification, affected dependencies and rollback](../../docs/proforma-budget-transfer-pills-1.80.59.md). UI only; no Creator promotion.

Release 1.80.60 removes the vague Creator-update sentence and distinguishes an unavailable transfer connection from unavailable edit support. Live inspection found the Production Custom API registration missing despite promoted functions; only the DEV endpoint existed. [Connection diagnosis, prepared endpoint and rollback](../../docs/proforma-budget-transfer-connection-1.80.60.md).

The native Creator planner now decimal-normalizes additional-cost phase endpoints, including the automatic Impact Fees range, before validating integer bounds. This repairs 18 valid rows excluded after the Production API was enabled. Destination items are indexed by Budget and Cost_Code so restoring the rows does not exceed Creator's statement limit; exact Department matching, ambiguity checks and empty-Budget protection remain intact. Widget 1.80.60 remains unchanged. [Native regression evidence, Creator deployment and rollback](../../docs/proforma-budget-transfer-phase-ranges.md).

The three-dot menu opens a top-aligned modal with a Project picker, phase tabs, and a selected phase/subdivision mapping and cost breakdown. Users can transfer only into existing empty Budgets when the PF phase count matches Project subdivisions. Budget lots use saved Proforma_Phase.Total_Lots; acres and street LF divide evenly; lot price and land cost carry over. Base costs map to 2101 Design and 3100 Full Construction Roll-Up. Explicit phase-range additional costs allocate to those phases, Reimbursements items starting with Impact Fees spread across all phases, and per-unit rows keep their rates and use destination Budget quantities. Notes are preserved; ambiguous or Specific Months costs appear as Not Migrated.

Transfers use two dedicated Deluge functions and a separate PF_Budget_Transfer Custom API. Normal Pro Forma Save and form workflows are unchanged. Functions and the Development API are saved in Creator; the user publishes the functions and configures the Production API after publication. Production stays preview-only until the dedicated endpoint is ready. See [Creator handoff, fields, verification, and rollback](../../creator/functions/PF_BUDGET_TRANSFER_HANDOFF.md). Widget rollback: 1.80.48.
# Proforma Module

## Dashboard cash position and expanded Excel matrix (1.80.107, October 14, 2026)

The top record card shows Land Purchase with the existing first purchase-installment
date/count, falling back to project start when there are no installments. Cash
Position retains anniversary snapshots and adds the first project month whose
calculated running cash is strictly positive, with its calendar month/year. Zero
balances do not qualify; an unreached crossing is explicit. Scenario recalculation
updates this display without changing financial math or saved records.

Category and Total stay frozen for all cash-flow rows, including expanded child
labels and section bands. Dev Costs replaces the additional engineering labels
throughout the widget and workbook. Excel adds a Cash Flow Matrix tab containing
all schedule months, whole-schedule totals and every expanded sales/item detail,
independent of dashboard paging or toggles. Numeric export precision and signed
cash are preserved; cumulative Total takes the final balance. The existing Months
sheet remains one row per month.

This is frontend-only: no Creator forms, fields, workflows, functions, Custom APIs
or records change, and no Creator deployment is required. Regression covers first
positive/zero/unreached cash, year boundaries, first-month positive cash, expanded
sticky labels, section/header alignment, a 30-month real XLSX round trip, negative
markup and cash, sub-cent precision, child rows without double-counting, unchanged
dashboard/model state, and the existing monthly/phase exports. Rollback: remap
Development and Production Proforma Manager to `1.80.106`.

## Attachment author visibility and list spacing (1.80.65)

The list groups Comment and Attachments with Budget's explicit 7px action gap, retaining their existing click routes and counts. The full User Access response keeps `userName`, `approverEmail` and `fullName`. When it arrives, mounted file rows update only their author text from the cached row's genuine `Added_User`; list/dialog markup, scroll and editor drafts are retained. Exact parent/child IDs and actor/environment scope guard those patches. A missing `Added_User` stays unavailable: the shared report must expose the saved creator in the SDK1 payload, including Quick View for this deployment. Root owns that Creator report change, which also serves Legal's SDK1 reader; Budget already requests the field explicitly through SDK2.

The attachment presentation suite exercises the actual access caller/parser, native-shaped additive roster, cached raw creator, escaped full name, missing creator, stale actor and mismatched parent. Counts, file actions, permissions and financial/transfer behavior retain 1.80.64. No SDK migration or extra roster request is included. Rollback: Proforma Manager 1.80.64; assess the independent shared report visibility change before reverting Creator.

## List attachment dialog and creator full names (1.80.64)

The main list pairs its comment action with a paperclip/count button. The button and View Attachments menu open Legal's attachment dialog in place; list filters, scroll, selection, Dashboard and editor drafts remain intact. The existing record attachment workspace is retained. The dialog captures a separate exact Pro Forma ID, token and actor/environment scope; its upload/delete permissions use that selected saved record. Shared file rows and actions retain raw parent IDs, file paths, dates, preview formats, named buttons and the 50 MB limit. Email remains Legal-only.

One background SDK1 attachment batch uses `API.getRecordCount` before and after complete 200-row `getAllRecords` paging for `All_Attachments`. Every child ID, parent lookup and file field must be valid before counts publish. There is no 5,000-row cap, per-list-row request or error-to-zero fallback. Badges show loading/unavailable distinctly and patch mounted controls without rebuilding the list or editor. A complete full-report exact-parent fallback retains existing unsupported-criteria/empty-scope recovery; permission, malformed and incomplete reads never use that fallback. Newer verified scoped counts take precedence over an older global batch. Exact scoped reads refresh files and badges after upload/delete; actor/environment or report refresh invalidates file caches. Closed/replaced dialogs and older summary generations cannot publish into the current surface. Busy file actions block duplicate writes, conflicting dialog/tab changes and Close/Escape. Focus is trapped and restored, background controls are inert, and body scrolling is restored on dismissal.

Added by reads only saved `Attachment.Added_User`. A nonblank explicit username/email establishes the identity match; display aliases cannot override it. One exact case-insensitive match in the existing User Access roster supplies `fullName`; absent or ambiguous matches retain the genuine saved creator display or —. Backend additive roster fields and visible `Added_User`, `Pro_Forma`, `File_field1` attachment report fields are required; no new grants or roster queries are introduced.

`scripts/test-proforma-attachment-presentation.mjs` executes the actual list/dialog renderers and handlers, counted native SDK1 reader, stale generations/session/cache guards, readonly/busy/close/focus routes, escaped author metadata, captured file actions and upload/delete badge updates. It verifies 5,201 complete rows beyond the old general-reader cap and retains Budget transfer regression coverage. User waived native UI gates for this presentation change; SDK1 transport remains unchanged. Existing SDK1 mutation fallback/retry acknowledgement limitations remain for its separately gated SDK migration; this release does not claim unknown-write reconciliation. No Creator form/function/API deployment is required beyond the already published author roster/report visibility changes. Rollback: Proforma Manager 1.80.63 through the environment mapping; Budget transfer behavior from 1.80.61 remains intact.

## Decimal input preservation (1.80.51, 2026-10-01)

Editable dollar amounts, prices, rates, percentages, acreage, and frontage preserve entered decimals on blur and in save payloads. Land Cost / Acre no longer rounds to whole dollars; Total Acres no longer reduces precision to fit old metadata. Counts, phase/installment numbers, month/day offsets, and Street LF reject fractions. Creator `proforma_save` removes explicit Land Cost / Acre and Total Acres rounding and validates integer inputs before writes. [Affected fields, deployment, regression, and rollback](../../docs/proforma-decimal-inputs-1.80.51.md).

## Send Costs to Budgets permission (1.80.50, 2026-09-30)

`User_Access.Send_Costs_to_Budgets` is an unchecked decision box under Proformas. `getUserAccess` returns `pfSendCostsToBudgets`; the PF widget hides the list action and blocks the modal and send when the grant is absent. `PF_Budget_Transfer` checks the logged-in user's grant on preview and apply in addition to existing Budget edit rights. The field and function edits are saved in Development for Creator promotion; no user was granted access automatically. Production widget rollback: 1.80.49. [Creator promotion details](../../creator/functions/PF_BUDGET_TRANSFER_HANDOFF.md).

## Completion email and Submit to Legal access (1.80.48, 2026-09-30)

Final approval notifies all approvers with the existing email design and PDF, a role/email/date approver list, and an Open Pro Forma link to the Dashboard. Mail failure reports a warning without reopening approval. The Dashboard header and list menu offer Submit to Legal only with the dedicated User Access **Submit to Legal Module** grant and an approved, locked, active PF with a buying entity. The Creator submission function enforces the signed-in user's grant and authoritative prerequisites before Writer or Contract writes. LOI terms that are incomplete retain the existing warning/confirmation. Request Purchasing Entity is removed from the three-dot menu. Owner Edit & Send Approvals is retired. Edit Owned Pro Formas now includes changing the Owner list and configuring approval routes on records the user already owns; approval-recipient access uses the same owned-record grant. Send Pro Forma for Approvals requires its own checkbox and either ownership or Edit All Proformas. Dedicated owner and approval administrators retain their existing broader scopes. Server checks cover direct ownership changes, owner changes submitted with a normal save, route configuration, recipients, and approval sending.

Creator form/report/function changes are saved in Development for the user to promote. Production widget mapping is independent: until Creator is promoted and the user grants the new permission, submission remains unavailable. See [verified change and promotion notes](../../creator/workflows/proforma-legal-submit-access.md) for forms, fields, functions, APIs, tests, and rollback. Widget rollback: 1.80.45.


## Lot Sales FF summary, editor tabs, and Closed Won Edit (1.80.45, 2026-09-28)

The Lot Sales final sale summary shows Finished Price / FF below Finished price. It divides the final sale's finished price per lot by `Add_Pro_Forma.Lot_Size_Ft`, which is the lot-count-weighted average frontage when Lot Mix has multiple sizes, and displays whole dollars. The editor tabs use a compact blue strip with horizontal scrolling at narrow widths. In the Pro Forma list, Closed Won and other closed stages no longer disable Edit by themselves: users with `Edit_All_Proformas` or applicable owned-record access can open and save those records. A completed approval still disables editing. This release changes only widget display and list gating; no Creator form, field, function, workflow, or Custom API changes are required. Regression: single and mixed lot sizes, incomplete schedule, Closed Won with edit access, Closed Won without edit access, and fully approved records. Production widget rollback: `1.80.44`.

## Manual Lot Sales schedule (2026-09-28)

`Proforma_Phase` rows are the only lot-sales pace inputs. The widget shows the rows returned by `All_Pro_Formas_All_Fields` even when `Lot_Sales_Schedule_Version` is blank. When a phase row is missing, it creates only a blank structural row with `ID` and `Phase`; the user enters allocation, initial take, delays, recurring take, frequency, phase increase, and any escalator settings. Lot Mix and project lot-count changes do not allocate phase lots or fill a pace. An empty Esc Start Date remains empty until the user supplies it. Existing values in `Add_Pro_Forma.Initial_Takedown` and `Add_Pro_Forma.Lots_per_Month` are ignored for editing, calculations, dashboard display, validation, and Excel export.

The widget submits the header and phase rows, checks the resulting Creator months and phase timing, and completes the save without `finalize_phase_sales`. `proforma_save` ignores the two deprecated pace fields in payloads and sets `Lot_Sales_Schedule_Version = 2` when `save_phase_sales` persists the phase rows. This marker routes the existing Creator phase-sales workflow; its absence on a loaded record does not authorize deriving pace from old fields. A missing or invalid user-entered schedule yields incomplete financials and blocks Save until corrected. The approval PDF reads saved phase rows for its lot-sales summary and labels an incomplete schedule as such.

Production promotion of the widget does not publish the Creator function body. Install the updated `proforma_save` and approval PDF function in Creator before relying on the new end-to-end save path. `creator/workflows/proforma-phase-sales-v2.md` documents only four branches of the live Development workflow; it is not a replacement for the full workflow. Regression: saved rows with a blank marker, stale deprecated values, blank new phases, Lot Mix changes, an incomplete schedule, retry after a partial save, Creator month/phase parity, and approval PDF summary. Rollback requires assessing records saved with the new phase rows before restoring an older widget or Creator function.

## Pricing summary, cash-flow expansion, timeline, and entry (1.80.43, 2026-09-25)

The Lot Sales summary retains the first finished sale price, growth to the final sale, and the next-phase increase that matches the final sale using shorter labels. On Dashboard Cash Flow and Inflows, Finished Lot Sales has a keyboard-accessible breakdown toggle; Base Price, Phase Increase, and Escalator start hidden and do not add to Total Income again. Timeline colors are Engineering yellow, Construction blue, and Lot Sales green. Hatched spans within a Lot Sales phase mark months with no sales between selling months. The widget's temporary access-code gate is gone; normal Creator access and record-level read-only controls remain. No Creator form, field, function, workflow, or Custom API changes and no Creator publish is required. Regression: summary math, expanded/collapsed detail and totals, timeline stage and gap rendering across month pages, module loading, and locked Pro Formas. Widget rollback: `1.80.42`.

## Dashboard Sale Price / FF cents (1.80.42, 2026-09-25)

The Dashboard assumptions strip formats the saved `Add_Pro_Forma.Sale_Price_FF` value with two decimal places, so `1444.45` appears as `$1,444.45` and `1500` as `$1,500.00`. Other financial totals remain whole dollars. This is a widget display change; it does not alter the field value, calculations, Creator functions, or Custom APIs, and needs no Creator deployment. Regression: fractional and whole-dollar prices on Dashboard, Net Profit formatting, and Cash Flow detail. Widget rollback: map Development and Production to `1.80.41`.

## Fractional Lot Mix price and phase pricing QA (1.80.41, 2026-09-25)

Production `Add_Pro_Forma.Sale_Price_FF` was published with Max Digits 14 and Decimal Points 2. Max Digits 10 with Decimal Points 2 had still produced a Creator max-digits validation error during the report update that triggers the Pro Forma engine. In live Production QA, test Pro Forma `4410926000004947002` saved a blended `Sale_Price_FF` of `1444.45` from a `1500.01`/LF Lot Mix row using widget `1.80.41`. Its dashboard showed Gross Sales $8,088,630 and Net Profit $6,658,630, with 47 saved month rows and January 2030 completion. After the record was locked, Lot Sales phase cards still changed the viewed phase; inputs and Save stayed disabled. This verifies the combined published field configuration and widget save path, without proving that either the field change or widget retry alone resolved the prior validation rejection. No Creator function, workflow, or Custom API changed in this release.

Lot Sales now pairs project month numbers with calendar months. An untouched Esc Start Date defaults to the month after the phase's first actual lot sale; explicit dates remain fixed. The pricing card uses **Phase Increase**, with **Base price** before that increase and **With phase increase** after it. The right schedule summarizes the final sale's per-lot base, phase increase, escalator, and finished price, plus growth from the first sale and the next-phase increase suggested to carry forward the final price. The suggestion compares the final price with the shared project base; growth compares final with first finished price. Dashboard Cash Flow and Inflows show the component sales rows beneath Finished Lot Sales without counting them again in total inflows.

## Lot Sales phase navigation while read only (1.80.39, 2026-09-25)

Locked and permission based read only Pro Formas keep Lot Sales phase cards available for mouse and keyboard navigation. Selecting a phase changes only the displayed inputs and schedule; it does not mark the record dirty. Lot Sales fields, switches, frequency choices, and month pickers remain disabled, and their change handlers reject edits when saving is unavailable. This is a widget only change. No Creator forms, fields, functions, workflows, or Custom APIs change, and no Creator deployment is required. Regression: locked owned record, read only permission, approved record, phase card click and keyboard activation, field edit attempts, and unlocked editing. Production widget rollback: `1.80.38`.

## Creator-formatted escalator dates and saved-month parity (1.80.38, 2026-09-24)

The phase-sales engine now reads Creator's `MM/dd/yyyy` Esc Start Date with the correct year capture. Previously, a positive annual rate produced a NaN elapsed month and blank finished lot sales in the widget preview; on Chance Ranch (Duplicate pls), enabling a 2% escalator immediately reduced displayed gross lot sales by $16.2 million before any save. The engine now rejects any nonfinite sale amount rather than allowing it to become a blank/zero display. After save, the widget compares each generated sale month against the Creator report for lots, base sales, markup, escalator fields, and finished sales; omitted zero-valued fields count as zero. No Creator form, field, function, workflow, or Custom API changes. No Creator publish is needed. Regression: ISO and Creator date formats, Chance Ranch phase 1 sales, positive/zero escalator rates, per-month saved parity, save/reopen on the authorized duplicate. Rollback: remap Development and Production to `1.80.37`.

## Repeated phase save after server recalculation (1.80.36, 2026-09-24)

The phase-sales save payload leaves child IDs blank so the existing Creator `save_phase_sales` function upserts rows by phase number. This avoids an invalid cached row ID after the server rebuilds Proforma_Phase rows on the previous save. Phase inputs and server-generated months still pass the existing parity checks. No Creator forms, fields, functions, workflows, or Custom APIs change; no Creator publish is needed. Regression: save, reopen, save again in one browser session; verify phase delay, schedule, and financial values. Production widget rollback: `1.80.35`.
## Phase-window additional costs (1.80.35, 2026-09-24)

Engineering and Construction timeline hover/focus cards sum the calculated additional-cost month rows whose stage phase matches the hovered phase and whose model month lies within that stage's start and end months. Each card pairs its phase base cost with its own Ent/Eng Add'l or Construction Add'l cost. Project Land Cost, project category totals, and Total Outflows no longer appear on phase cards; the dashboard KPI still shows them. Lot sales detail and timeline bar layout are unchanged. No Creator forms, fields, functions, workflows, or Custom APIs change; no Creator deployment is needed. Regression: legacy and v2 schedules, distinct and overlapping phase month rows, zero costs, paging, hover/focus, and sales windows. Production widget rollback: `1.80.34` for the earlier phase schedule fixes, or `1.80.33` for the earlier timeline hover cards.

## Phase sales scenario and live validation (1.80.34, 2026-09-24)

Lot-count what-ifs now carry their scaled phase allocations into the active scenario and restore the saved phase rows on Revert All. A blank automatic Esc Start Date is resolved before a live calculation, so entering a rate cannot temporarily erase a phase's sales. Numeric phase edits refresh the phase cards, allocation badge, date, and take schedule while retaining focus in the edited field. An invalid phase plan shows unavailable financial figures and disables Save until its Lot Sales error is corrected; save-time validation remains in place. Phase timing tests cover downstream Engineering End, Construction Start, Construction End, Across Phases, and Specific Months additional-cost applications. This is a widget-only change; no Creator forms, fields, functions, workflows, or Custom APIs change. Regression: saved scenario isolation, repeated lot what-ifs and revert, automatic versus chosen escalator dates, invalid allocation feedback, editor focus, phase delay and construction delay cost timing. Rollback: map Development and Production to widget `1.80.33`.
## Project outflows in phase hover cards (1.80.33, 2026-09-24)

The separate outflow section from `1.80.32` is removed. Engineering hover and keyboard-focus cards show project Engineering Base and Ent/Eng Add'l totals alongside the existing phase-specific base cost; Construction cards show Construction Base and Construction Add'l the same way. All phase cards show project Land Cost and Total Outflows. These values come from the same dashboard totals as the Total Outflows KPI and are explicitly labeled as project figures rather than phase allocations. No Creator forms, fields, functions, workflows, or Custom APIs change; no Creator deployment is needed. Regression: legacy and v2 phase timing, all KPI outflow figures in the corresponding cards, phase-specific cost, lot sales detail, month labels, page clipping, hover/focus, and no added outflow tracks. Production widget rollback: `1.80.31` for the earlier timeline, or `1.80.32` for the separate tracks.

## Timeline project outflows (1.80.32, 2026-09-24)

Below the phase rows, the dashboard Timeline aligns Land Cost, Engineering Base, Ent/Eng Add'l, Construction Base, and Construction Add'l spending to the same month axis. Exact category and Total Outflows figures come from the dashboard totals; spend bars use calculated monthly outflows and group consecutive scheduled months. Hover or keyboard focus shows the spend window, amount, category total, and overall outflows. A category total without scheduled monthly spend is labeled without inventing a date. No Creator forms, fields, functions, workflows, or Custom APIs change; no Creator deployment is needed. Regression: category-to-KPI reconciliation, purchase installments, base and additional cost timing, separated and consecutive spends, page clipping, phase overlap, focus, and other Cash Flow tabs. Production widget rollback: `1.80.31`.

## Phase timeline duration bars and detail cards (1.80.31, 2026-09-24)

The dashboard Timeline uses compact squared bars that display the full Engineering, Construction, or Lot sales duration in months. When the current 24-month page clips a stage, the label still reports the full duration. Stage-colored hover and keyboard-focus cards group calendar and model-month dates, duration, phase lots, and the relevant calculated costs or lot-closing and finished-sales totals. No Creator forms, fields, functions, workflows, or Custom APIs change; no Creator deployment is needed. Regression: legacy and phase-sales v2 schedules, overlapping stages, narrow and clipped bars, hover and focus, no-closing windows, paging, and Cash Flow / Inflows / Outflows switching. Production widget rollback: `1.80.30`.

## Dashboard phase timeline (1.80.30, 2026-09-24)

The dashboard's Cash Flow / Inflows / Outflows control adds Timeline. It uses the same 24-month pager and aligns each phase's Engineering, Construction, and Lot sales windows on one month grid. The stages use module-toned blue, golden yellow, and green. Hover or keyboard focus gives the phase's calendar and model-month range, duration, allocated lots, and relevant calculated base cost or modeled lot closings and finished-lot sales. A sales window can include months with no closing, particularly in a quarterly phase schedule; the detail distinguishes the window from actual closings.

This is a read-only widget change. It displays existing `Proforma_Phase` timing and lot fields and calculated `Proforma_Months` values; it adds no Creator form, field, function, workflow, or Custom API and requires no Creator deployment. Regression: legacy and phase-sales v2 schedules, overlapping stages, 24-month paging and clipped windows, months without closings, hover and keyboard focus, empty schedules, narrow-screen controls and sticky phase labels, and Cash Flow / Inflows / Outflows switching. Production widget rollback: `1.80.29`.

## Missing-model phase schedule guard (1.80.29, 2026-09-24)

The widget's phase schedule check now returns inactive if called before an editor model is available. This prevents the `Lot_Sales_Schedule_Version` JavaScript error seen after a duplicate's server month rows were generated. Persisted version 2 and unsaved phase drafts retain their existing behavior. This changes no Creator forms, fields, functions, workflows, or Custom APIs, so no Creator promotion is needed. Regression: null/undefined model checks, v2 and draft checks, duplicate save, phase/month verification, and incomplete-save recovery. Production widget rollback: `1.80.28`.

## Compact add actions and centered delete icons (1.80.28, 2026-09-24)

Lot Mix and PID/MUD add buttons display “Add” while retaining specific accessible names. Their row delete icons use SVG strokes centered inside the action cell. Production maps to widget `1.80.28`; the user will promote the Creator function separately. Regression: both Add actions, centered delete icons, row removal, and the existing partial-save retry. Widget rollback: `1.80.26`.

## Retry after a partial save (1.80.27, 2026-09-24)

`proforma_save` now uses fetched-record counts when phase rows are absent. A new phase is inserted instead of attempting to update an empty result, and supplied phase IDs are checked against the current Pro Forma. The same count guard handles missing parent and migration access records. The function was compiled and saved in Creator Development; Creator Stage and Production promotion remains with the user.

When the parent save succeeds but a later phase or lot-mix step fails, the widget retains the returned record ID, keeps Save enabled, and labels the save incomplete. Retrying updates that record. The phase-save correction still requires the user's Creator promotion. No new forms, fields, or Custom APIs are required. Regression: duplicate then save with no existing phase rows, retry after a failed phase write, owned/unowned phase IDs, successful finalization, and a failure before parent creation. Widget rollback: `1.80.26`; assess saved phase rows before restoring the older Creator function.

## Lot pricing, draft navigation, and duplicate phase sales (1.80.25, 2026-09-24)

Lot Mix creates rows only through Add lot type, reuses an untouched blank row, and outlines editable size, count, and price inputs. PID/MUD uses the same explicit Add pattern and outlines editable Month and Amount inputs while leaving calculated Type and Date neutral. Plus marks are centered SVGs. The record title and dates follow unsaved editor inputs and live calculations. New Pro Formas unlock tabs in order as the previous pane passes its existing save validation; saved Pro Formas retain direct navigation. Lot Mix totals seed and refresh an untouched phase-sales draft as they are entered; manual phase edits stop automatic reallocation. Unsaved duplicates prepare phase defaults before their first render when the environment's Creator capability probe succeeds, hiding legacy Initial Takedown and Lots per Month inputs. Enabling Same for all phases asks for confirmation before replacing later phase settings; while enabled, later phases keep only Lots in phase editable.

This widget release does not publish Creator functions or workflows. A Production Creator API that does not report phase-sales support still shows the legacy duplicate path until the phase-sales v2 workflow and `proforma_save` are published there. Regression: typing existing Lot Mix rows, explicit Add and blank-row reuse, PID/MUD Add and edit styling, draft title/date updates, new-tab progression, lot-count changes before/after manual phase edits, legacy/persisted duplicates, shared-settings confirm/cancel and locked later-phase controls, and unsupported Creator fallback. Rollback: map Production to widget `1.80.24`; Creator records are unchanged by this release.

## Pricing preview and phase feedback (1.80.24, 2026-09-24)

The Lot Sales pricing card puts the Escalator switch in its header. The first row shows Additional markup and a compact lot-price pill: "Base price" includes the one-time markup, while "Before markup" shows the original price per lot. The second row shows Annual escalator and Esc start date only when enabled. The pill updates as markup is typed, uses the same whole-dollar base and separate markup rounding as a one-lot sale, and does not change `Sale_Price_FF`, `Lot_Size_Ft`, or stored phase inputs. The right-hand schedule briefly highlights when the selected phase changes; reduced-motion settings disable the animation. This is widget-only. No Creator forms, fields, functions, or Custom APIs change. Regression: positive/negative/zero markup display, four-field alignment, conditional escalator inputs, phase-only animation, and pricing calculation. Rollback widget release: `1.80.23`.

## Temporary migration edit access (1.80.23, 2026-09-24)

Only Robby's `rbelliveau` account receives **Mega Admin Mode** to open, edit, and deliberately re-save existing Pro Formas during migration regardless of ownership, edit grants, completed approvals, closed stage/status, or manual input locks. Everyone else keeps the original restrictions. Creator `proforma_save` resolves the submitted `userAccessId` using its existing requester convention and bypasses completed-approval rejection only for that named User_Access profile's financial save, phase save, and phase finalization. The widget additionally matches the SDK login and resolved access roster entry. The saved lock value, lifecycle status, archive state, owners, and approval rows are retained; the migration does not reset approvals. Input validation and migration verification still run. New-record permissions and unrelated approval/LOI/management actions retain their checks.

The single server-side `migrationEditor` switch and restoration prompt are in `knowledge/operations/proforma-migration-access.md`. The widget reads it through the same environment's existing read-only capabilities operation; a missing or empty value leaves normal restrictions in force. Production widget rollback: `1.80.22`. Creator deployment required: `proforma_save`; environment promotion remains with the user. No forms, fields, or Custom API names change. No records are migrated by this release.

The overall lots-allocated status moves beside the selected phase heading in a bordered green/red pill. The right-hand schedule card and desktop grid track are capped at 340px. Phase lots are 110px wide, other numeric inputs cap at 140px, and the month picker caps at 175px. **Markup & Escalator** keeps independent markup first and enlarges the Escalator switch; annual rate and start month appear only when enabled, retaining stored values while off. Responsive stacking and the Under Construction modal remain intact.

## Open-on-demand phase defaults and verified save (1.80.22, 2026-09-24)

The Lot Sales tab now opens old Pro Formas directly in an editable phase schedule—there is no preview or approval step. Defaults are held only in the editor: earlier phases get the old rounded-up lot allocation and the final phase gets the remainder; phase 1 starts with the old initial take, later phases start with the old monthly take, and every phase uses that monthly recurring take with zero initial delay, one-month first-recurring delay, no escalator, and no markup. A short note above the cards identifies those defaults. Opening a record does not write data or mark it dirty; Save is available to convert it. The live editor uses phase math, while an unopened legacy dashboard/export retains its stored legacy math.

The save first writes the old-calculation header, then phase inputs, triggers the server workflow, verifies month count, lots, sales dollars, and phase timing against the widget, and only then asks `proforma_save` to clear `Initial_Takedown` and `Lots_per_Month`. `Lot_Sales_Schedule_Version = 2` remains the persisted marker. If validation or recalculation fails, the old fields remain for recovery. The approval PDF reads phase-1 take values (and notes varying later phases) after conversion. The Excel Inputs sheet and dashboard similarly show phase values instead of blank legacy fields. This does not guarantee identical old and new financials: the phase engine rounds each take to whole dollars and fixes an old one-take later-phase receipt gap.

The hosted widget probes the environment's own `Save_PF`/`Save_PF1` for the new read-only `phase_sales_capabilities` operation. Until Creator is deployed, legacy entry and saves remain available; after deployment the phase editor activates on reload. Creator deployment is reserved for the user: install the phase-sales v2 workflow first, then update `proforma_save` and `PF_Build_Proforma_Approval_PDF` in each target environment. No batch migration should run. The phase navigation cards are visibly clickable, and a corrected closing tag makes the schedule a direct right-hand grid item on desktop. Regression: legacy open without write, round-up allocation, DEV/Production capability isolation, legacy fallback before Creator deployment, verified finalization and old-field clearing, month/phase parity, phase-card keyboard focus, three-column DOM structure, dashboard/Excel/PDF post-conversion values, and phone stacking. Rollback: remap Development and Production to widget `1.80.21`; restore the prior Creator function bodies only after assessing any records already converted.

## Phase card and schedule placement (1.80.21, 2026-09-24)

The allocation badge sits in the Phase schedule heading, eliminating the blank row above the editor. Wider, shorter phase cards show `Const ends Mth` and `Sales Mths`; the phase rail has no fixed height or internal scrollbar, so all cards use the modal's vertical space. The desktop grid keeps the schedule to the right of the inputs and uses the remaining width. It stacks only on narrow phone-sized viewports. This is widget-only; no Creator forms, fields, functions, workflows, Custom APIs, or records change. Regression: 10+ phase cards, desktop three-column placement, phone wrapping, allocation badge, and existing phase inputs/schedule. Rollback: map Development and Production to widget `1.80.20`.

## Phase rail and legacy lot split (1.80.20, 2026-09-24)

The Lot Sales editor puts phase cards on the left, inputs in the middle, and a live Phase N - Schedule on the right. Phase cards show lots, acres, construction end, and sales window. The schedule uses bold event/month labels, filled blue dots with a line that stops at the final take, a route icon, and a recurring-delay badge. The tab label is not repeated in the pane.

Suggested phase allocations again follow the legacy round-up rule: earlier phases receive up to `ceil(total lots / phase count)` and the last gets the remainder. Sparse projects reserve at least one lot for every remaining phase. Saved custom allocations are not rewritten. This is a widget-only release: no Creator forms, fields, functions, workflows, Custom APIs, or records are changed. Regression: layout/order, schedule labels, delay, final timeline node, 1,789/10, 337/2, sparse allocations, custom allocation preservation, and legacy preview. Rollback: map Development and Production to widget `1.80.19`.

## Compact Lot Sales editor and detailed export (1.80.19, 2026-09-24)

Lot Sales is a separate editor tab immediately after Project Schedule. Its phase cards use a compact, capped-width layout with a schedule timeline; Monthly/Quarterly and the shared-settings/escalator switches use pill controls. Project Start and Esc Start Date use a custom month/year picker. A newly selected month saves as its first day. A blank Esc Start Date defaults to the month after that phase's first sale, and an auto-filled date follows schedule changes until the user explicitly selects another month. Existing saved dates are not silently changed. Month numbers in the Lot Sales schedule are paired with calendar month/year. The one-time markup is labeled Phase Increase in the UI; persisted field names remain unchanged. The summary shows final-sale per-lot base, phase increase, escalator, finished price, growth from the first sale, and a suggested next-phase increase to carry the final price. Dashboard Cash Flow and Inflows show base, phase increase, and escalator as detail beneath Finished Lot Sales without changing totals. The Months & Phases preview and the existing Excel export show phase-sale inputs and the six monthly pricing/escalator components; new columns stay blank on legacy records.

This release changes only the externally hosted widget. Production phase-sales saves remain DEV-only; no Creator fields, functions, workflows, Custom APIs, or records are changed by the UI promotion. Regression: tab order, phase editing, balanced allocations, month picker keyboard/viewport behavior, first-day date saves, auto versus explicit Esc dates, locked/read-only controls, preview and Excel fields, and legacy blanks. Rollback: map Development and Production to widget `1.80.18`.

## Rejection progress and button (1.80.16)

Reject keeps a white, red-outlined button at rest and on hover. With a required note, it opens the existing paced approval modal. `Handle_Proforma_Approval_Action` accepts `CheckReject` and `RepairReject` through its existing Custom API. Success requires the rejecting row's note, one Pending VP row, no Approved rows, Pending Approval parent status, and VP role, address, and delivery stamp. A first-row self-restart uses the acknowledged write or a changed stamp to avoid mistaking a previously saved identical note for a completed rejection. The repair can send missing mail only for a distinct rejected row. Notification or route failures remain visible until dismissal. Creator deployment: `Handle_Proforma_Approval_Action`; no new fields or Custom APIs. Regression: rejection from VP and later steps, email failure, owner notification failure, ambiguous response, keyboard and duplicate click. Rollback: widget `1.80.15` and prior function body.

## Construction gate polish (1.80.15, 2026-09-24)

The widget gate drops the unclear “Pro Forma development preview” line and uses a compact hard-hat graphic with restrained blue and amber accents. The access code is masked in the input; the code, tab-session unlock behavior, and DEV-only phase-sales save boundary are unchanged. The legacy-to-phase preview now says why the one-time change is needed and clarifies that Approve stages the mapping in memory; only Save persists it. This is still a client-side UI gate, not authentication. Development and Production map to `1.80.15`; Stage remains at `1.80.13`. No Creator forms, fields, functions, or Custom APIs change. Regression: fresh-session gate layout at desktop and phone widths, keyboard entry, incorrect and correct code, tab-session persistence, legacy Pro Forma navigation after unlock, suggested-phase copy and staging before Save. Rollback: map Development and Production back to `1.80.14`.

## Production widget preview gate (1.80.14, 2026-09-24)

The Production Pro Forma widget maps to immutable release `1.80.14`. Its Under Construction access-code overlay covers the widget for every user and remembers an unlock only for the current browser tab session. The code is embedded client-side, so this is a UI deterrent, not secure authentication or a substitute for Creator permissions. Production Creator functions and schema are unchanged; phase-level lot-sales saves remain DEV-only, while unmigrated Pro Formas continue using legacy calculations. Regression: overlay on fresh Production sessions, unlocked navigation and legacy edit/save, and explicit rejection of phase-level saves outside DEV. Rollback: map Production back to `1.80.13`; no Production record migration is part of this promotion.

## Send for Approvals progress (1.80.13)

The Send for Approvals confirmation now opens a Pro Forma styled, accessible three-step progress dialog. The existing `Start_Proforma_Approval_Chain` Custom API accepts a JSON string in its existing `proformaId` argument for targeted `Check` and one `Repair` mode. The widget polls that record about once per second, requires the parent Pending Approval and locked, the first row as the only Pending approval with no Approved rows, and a populated delivery stamp, role, and address. Its display advances at 560 ms per step, stays open at success or failure, and ends after 20 seconds with Retry email or Try again. The backend leaves `Sent_Date` blank until its existing email helper succeeds, and a repeated Start avoids duplicate delivery after a lost response. Publish the updated Creator function before promoting `1.80.13`. Regression: initial send, delayed email, failed email, ambiguous response, retry, duplicate click, keyboard focus/Tab/Escape, and Submit to Legal. Rollback: restore `1.80.12` and the prior Start function body.

## Approval packet one-sheet layout (Creator Development, 2026-09-22)

Pro Forma delete/archive confirmations name the record. Delete checks for a linked LOI worksheet before showing a destructive confirmation; linked LOIs instead produce a protected-record modal offering Archive. `proforma_save` repeats the LOI guard and deletes only `Comment_Log` rows whose `Pro_Forma` matches the deleted record, along with its other financial children. Packet reimbursement subtotals sit in their section headings, the sale heading reads **Land Sale Installments**, and Comments use up to three dated cards per row with overflow into later cards and pages. The widget is published independently from the Creator functions; environment publication of the functions remains with the user.

The approval packet dashboard mirrors the acquisition one-sheet: owners live under the Pro Forma name; returns and flow totals use compact horizontal bands; Current Step is a standalone card; and Site Info, Lot Sales, Land Purchase, Timeline, Costs, PID/MUD reimbursements, and Additional Cost previews follow the approved four-column order. Lot Mix comes from `Lot_Mix_Row`; recurring takedown remains monthly; First Lot Sale and DEV VP are omitted. **Const Add'l Cost / Lot** is `Construction_Cost_Addl / Lots`. The Additional Costs, Reimbursements and Notes pages flow through three columns with Development first, Construction second, separate Impact Fees and Reimbursements sections and subtotals, then Land Sale Installment Details. Development and Construction detail rows come from the Pro Forma's linked `Additional_Costs_Development` and `Additional_Costs_Construction` grids. Both dashboard and detail headings use **Development Add'l Costs** and **Construction Add'l Costs**. The packet never invents an “Unitemized Development” row when a stored total lacks accessible detail rows. Reimbursement rows are excluded from Development and Construction cost totals and their reconciliation. PID/MUD installments stay on their own schedule page with a subtotal. Offer Summary and Offer Details pages remain, while the comment history heading is shortened to **Comments**. Functions: `PF_Build_Proforma_Approval_PDF` and `PF_PDF_Flow_Pages`. No form, field, workflow, or Custom API contract changed. The revised builder was saved in Creator Development. Stage and Production publication is reserved for the user. Regression: empty/populated lot mixes, zero lots, monthly takedown, purchase/sale/PID installments, mixed cost departments, linked Development rows, missing detail rows, long notes, pagination, Offer pages, reimbursement detail, and comments. Rollback: restore both previous function bodies from git.

## Financial input visibility refinement (1.80.10)

Purchase and sale installment rows always outline their editable Month, %, and Amount fields, including prefilled generated rows. PID/MUD is ordered Month, Amount, Type, Date and highlights both blank Month and Amount on new rows. The Purchase Installments count field is narrower. Locked controls remain neutral. Frontend only; no Creator schema or API change. Regression: generated installments, PID/MUD blank and complete rows, locked inputs, dates, and recalculation. Rollback: promote widget `1.80.9`.

## Editable financial input guidance (1.80.9)

Land Purchase / Sale and PIDs/MUD use the Additional Costs input-guidance treatment for incomplete editable values. The first missing value pulses with a pale-blue field and blue border; dependent missing values keep a steady outline. Optional Land Sale fields remain neutral until one side of the sale pair is entered. Read-only, calculated, complete, and locked controls do not receive guidance. Frontend only; no Creator schema or API change. Regression: purchase installments, optional sales, PID/MUD sequencing, complete rows, and locked inputs. Rollback: promote widget `1.80.6`.

## Simplified packet date (1.80.6)

Browser downloads, Creator API responses, and approval-email attachments use `<Sanitized Pro Forma Name>_Proforma_Packet_YYYY-MM-DD.pdf`. The redundant `YYYYMMDD_HHMMSS` timestamp and record ID are omitted; the ISO date reflects generation. Functions: `PF_Build_Proforma_Approval_PDF`, `Get_Proforma_Approval_PDF`, and `Send_Proforma_Approval_Email_With_Context`. No form, field, or Custom API name changed. Regression: named and fallback packets, special-character cleanup, a single generation date, browser downloads, API responses, and email attachments. Rollback: promote widget `1.80.5` and restore the three prior function bodies.

## Readable approval packet filenames (1.80.5)

Browser-downloaded approval PDFs use `<Sanitized Pro Forma Name>_Proforma_Packet_<server timestamp>_<export date>.pdf`. Unsafe punctuation and the internal record ID are removed; the existing generation timestamp and ISO export date remain. The server packet contract is unchanged because the widget derives the final download name from the loaded Pro Forma and the timestamp already returned by Creator. Regression: named and fallback packets, special-character cleanup, retained timestamps, and packet export behavior. Rollback: promote widget `1.80.4`.

## Duplicate icon correction (1.80.4)

The row action menu and unsaved-copy banner render the same complete two-sheet copy icon. This is a presentation-only correction; Duplicate permissions, source isolation, staging, and save behavior are unchanged. Regression: Duplicate action wiring, permissions, save safeguards, and exact icon geometry. Rollback: promote widget `1.80.3`.

## Custom calendar navigation correction (1.80.3)

Offer date pickers render their month navigation with centered SVG chevrons. A blank field now seeds the picker from today's date, and invalid seed parts fall back to the browser's current month rather than producing `undefined 0`. No form, field, function, Custom API, or Creator workflow contract changed. Regression: blank, populated, and malformed date initialization plus previous/next control rendering. Rollback: promote widget `1.80.2`.

## Custom Offer dates and PDF field normalization (1.80.2)

Response Date, Effective Date, and Projected Hard Close use the shared in-widget calendar picker and validate ISO dates before save; no native browser date input remains. Buyer Broker and Seller Broker share a row, with concise blank/`None` guidance on optional Offer fields. Loading a worksheet may display today's Effective Date default, but only a user edit sets `loiDirty`; opening Offer and immediately cancelling therefore leaves without the discard modal.

`PF_Build_Proforma_Approval_PDF` mirrors the Effective Date default for older worksheets whose stored value is null, deduplicates Property County and City values while preserving first-seen order, and renders title-case labels including `County/City`. Creator Development contains the compiled function. Affected fields: `Add_Pro_Forma.Response_Date`, `LOI_Worksheet.Assumed_Effective_Date`, `LOI_Worksheet.Projected_Hard_Close_Date`, `LOI_Worksheet.Buyer_Broker`, `LOI_Worksheet.Seller_Broker`, `Property.County`, and `Property.City`. No Custom API contract changed. Regression: custom calendar mouse/keyboard use, date entry and clearing, untouched Cancel, missing and stored Effective Date packets, repeated County/City values, and mixed County/City order. Rollback: promote widget `1.80.1` and restore the previous PDF function body.

## Offer packet, saved dates, and Word export (1.80.0)

The approval packet extends the first-page reimbursement schedule to the bottom of the page, flows Additional Costs and notes in two columns, and adds complete MUD/PID/TIRZ installment pages sourced only from `Land_Installments` rows whose type is `PID/MUD`. Offer text and acquisition-owner names wrap without clipping, the old "Deal Economics" wording is removed, and comment history moves to dedicated pages that are omitted when no comments exist. `PF_PDF_Flow_Pages` handles flowing text blocks and `PF_PDF_Compile` supports packet-wide continuation pages.

The Offer form exposes `LOI_Worksheet.Assumed_Effective_Date`, `LOI_Worksheet.Projected_Hard_Close_Date`, and `Add_Pro_Forma.Authorized_Signer_for_Seller`. Effective Date defaults to the current date when empty and remains editable. Projected Hard Close and Authorized Signer support enter, change, and clear operations. Earnest-money timing preserves relative text such as "90 days after execution" when no calendar due date exists.

The export modal adds **LOI/Contract**. It reuses `Get_Proforma_Approval_PDF` with `format: "docx"`, calls the shared `PF_Build_LOI_Document` merge helper, and downloads the Writer result without creating a Contract, Attachment, approval submission, or email. Exactly one Builder seller and at least one Property parcel record are required. All parcel IDs and unique county/city values are combined into the existing Writer merge fields; multiple sellers or no parcels return a manual-preparation message. Development uses the existing `Get_Proforma_Approval_PDF` Custom API, and production uses `Get_Proforma_Approval_PDF1`; both target the same named function in their environment.

Closed Pro Formas keep a grey disabled Edit button between View and Comments for users who otherwise have edit access. Regression coverage includes packet pagination and long text, optional comments, correct reimbursement type filtering, date/signer persistence contracts, DOCX boundaries, and closed-row alignment. Creator function drafts were compiled in Development; Creator publishing remains a separate human action. Rollback: map production proforma-manager to `1.79.14` and restore the previous Creator function bodies from git.

## Attorney-readable Offer packet (Creator function update, 2026-09-15)

The approval packet uses **Offer** for all user-facing PDF headings and consolidates the Offer
economics, sellers and contacts, buyer and property identifiers, timing, deposits, extensions,
special provisions, and legal note onto one 17 x 11 landscape page. Additional Cost detail pages
use fixed-height two-line rows, omit the misleading combined total, and render Reimbursements rows
with a green credit treatment on both the executive preview and detail pages. Overflow rows retain
their `Proforma_Item` IDs and are reloaded for detail-page rendering, preventing every overflow row
from resolving to the final Additional Cost in the source loop. Creator functions:
`PF_Build_Proforma_Approval_PDF` and `PF_PDF_Compile`; no form, field, workflow, or Custom API
contract changes. Regression: empty and populated Offer fields, multiple sellers/properties,
reimbursement and ordinary cost rows, detail-page continuation, and mixed-size PDF compilation.
Rollback: restore the previous two function bodies from git.

## Offer tab, rejection restart, owner names (1.76.0)

The editor's `LOI` tab is now labelled **Offer** (it covers the LOI and the contract); the
`data-pane="loi"` hook, the `LOI_Worksheet` record, and `Submit LOI to Legal` are unchanged.
The Properties section opens with a one-line note, *one parcel per row* — a single CAD /
Property ID per Property row. **Amount Per Acre** on the Offer tab is checked against
**Land Cost $ / Acre** on General Information exactly the way Property acres are checked
against Total Acres: a live green/red readout under the field and a save-blocking validation
error on the Offer pane (`loiPriceCheck`, cents precision, judged only once both sides carry a
value). Rejecting an approval now **restarts the chain at step 1 and emails every Pro Forma
owner** — see *Approval flow*. Approval emails and the PDF packet carry the owners' names in the
header. Creator side: `Handle_Proforma_Approval_Action`, `Send_Proforma_Approval_Email_With_Context`,
`PF_Build_Proforma_Approval_PDF` and the public `Proforma_Approval_Response` page; owner names read
`User_Access.Full_Name` (new field) and fall back to the login trimmed at `@` / `_`.
Regression: Offer tab render, acre + price readouts, save validation, Reject on every pending
step, mock reject restart. Rollback: `1.75.18` (widget) and the previous function bodies in git.

## Centered record navigation (1.75.18)

Equal outer grid columns center the record navigation independently of title and owner widths. On narrower screens the navigation remains centered on its own row. Browser measurements verified exact centering at 2200px and 900px with no page overflow. Presentation CSS, version metadata, release, and production mapping only; no forms, fields, functions, Custom APIs, or Creator deployment changes. Regression: dashboard/edit tabs, populated/empty owners, long titles, and responsive header. Rollback: `1.75.17`.

## Existing record header styling (1.75.17)

The existing record bar now uses the Budget header palette: rounded border, subtle gradient, blue edge accent, and larger title. Existing back button, project dates, view switcher, owners, and dirty indicator are retained. Long names wrap; narrow navigation scrolls horizontally to preserve the animated single-row selection pill. Desktop header fixture and 390px overflow checked. CSS and release metadata only; no forms, fields, functions, Custom APIs, or Creator deployment changes. Regression: dashboard/edit/attachments, title/date wrapping, owner visibility, and view-switch navigation. Rollback: `1.75.16`.

## Back-button cursor (1.75.16)

The existing Pro Forma back-button design is retained, with an explicit pointer cursor on the button and SVG and a visible keyboard-focus outline. Attachment return also uses a pointer. The proposed budget-style title card remains a standalone mockup and is not part of this release. No forms, fields, functions, Custom APIs, or Creator deployment changes. Regression: list return, attachment return, hover and keyboard focus. Rollback: `1.75.15`.

## Scope

Pro forma creation and editing, phases/months, additional costs, purchasing company, seller/property LOI data, Writer-generated LOI documents, comparison views, and approvals.

The Pro Forma list always renders View and Edit for every row. Edit is blue when `canEditPf` allows the record and remains visible in a gray disabled state when the viewer lacks access or the approval flow is complete. For owned-only users, the disabled action explains that they can edit only Pro Formas they own. This is presentation feedback only; the existing permission and direct-route guards remain authoritative.

The Pro Forma read-only state excludes the Approvals pane. Controls in that pane are rendered only after their own approval permissions pass, so the assigned owner can enter and save a pending approval note even when they cannot edit the surrounding Pro Forma.

## Approval flow

Current intended single sequence:

```text
VP → Legal → CFO → COO
```

Approval configuration is editable through the Proforma widget, subject to permissions and active-chain protections.

Rejection (any step, 1.76.0): a Reject with a note **restarts the chain from step 1**. The
rejecting row keeps `Rejected` and its note, every other row returns to `Not Sent` with dates and
notes cleared, and step 1 becomes `Pending` and receives the approval email with the rejection
note (subject `Pro Forma returned by <role>: <name>`). Every Pro Forma owner
(`Add_Pro_Forma.Owner` → `User_Access.Approver_Email`, else `User` when it is an email) gets a
separate "Pro Forma rejected by <role>" email with the note; that email is non-fatal — a send
failure only changes the response message. If the step-1 email fails the whole chain is
restored from a snapshot. Step 1 can reject too: it simply re-opens as Pending with its own
note. The Pro Forma stays `Pending Approval` and locked; use Cancel & Reset to edit it. The old
behaviour returned the Pro Forma to the previous approver, which the CFO/COO found useless
(they cannot fix anything) — the VP answers the objection and Acquisition is kept informed.

Pro Forma approval access is independent from Budget approval access:

- `Edit_All_Pro_Forma_Approvals` shows the Approvals navigation and editor tab, allows action on every Pro Forma approval row, and allows inactive-route configuration and flow cancellation.
- `Edit_Owned_Pro_Forma_Approvals` shows the Approvals navigation and editor tab, but allows approval actions only when the row's approver email matches the signed-in user's email (using the same full-email/username normalization as Budget approvals).
- Users with neither field do not see Pro Forma approval navigation, dashboard/list approval routes, or the editor Approvals tab, and direct approval routes/actions are blocked.
- Budget fields `Edit_All_Approvals` and `Edit_Owned_Approvals` do not grant Pro Forma approval access.

These two fields were added live after the currently committed Creator export. Refresh the `.ds` export to regenerate `creator/generated/fields/User_Access.json`; do not treat the older generated file as evidence that the live fields are absent.

Approval lock rules:

- Starting an approval flow locks the Pro Forma inputs.
- While any approval step has started, the Pro Forma cannot be unlocked; the approval flow must be cancelled first.
- Once every approval step is approved (or the Pro Forma lifecycle status is `Approved`), the Pro Forma remains locked and read-only until an approval administrator cancels and resets the flow.
- Cancelling an in-progress or completed approval flow resets every approval row to `Not Sent`, clears approval notes and dates, returns the lifecycle status to `Draft`, and restores the normal lock control so the route can be edited and restarted.
- The LOI Worksheet remains editable under a manual input lock, but becomes read-only as soon as the approval flow starts. Its privileged save operation enforces the same rule server-side.
- `Submit LOI to Legal` is shown only after every approval step is approved, inside the Pro Forma row's three-dot action menu.

Approval submission readiness:

- Sending for approvals requires a selected Purchasing Company, at least one Seller, and at least one Property.
- Every linked Seller must have Seller Name, Email, Phone, Street Address, and City/State/ZIP.
- Every linked Property must have Common Name, CAD/Property ID, Facility ID, County, City, positive Acres, Seller, and the Purchasing Company.
- These requirements are enforced in both the widget and `Start_Proforma_Approval_Chain` so direct API calls cannot bypass them.
- An active or completed chain can be cancelled by a user with `Edit_All_Pro_Forma_Approvals` from the Approvals tab with `Cancel & Reset Approvals`. The action clears approval statuses, notes, and dates, returns the lifecycle status to `Draft`, unlocks inputs, and makes the route restartable.
- Approval start, action, and reset APIs write the lifecycle status directly in Deluge. The widget must not follow those calls with a REST header update, because a header update fires `RUN_EVERYTHING_ON_SUCCESS` and can exhaust the Deluge statement limit on large Pro Formas.

## LOI fields

Important Proforma LOI fields include:

`Acquisition_Email`, `Amount_per_Acre`, `Amount_per_Extension`, `Authorized_Signer_for_Seller`, `Broker_Buyer`, `Broker_Seller`, `Buying_Entity`, `CAD_ID`, `Closing_Days_Feas`, `Days_per_Extension`, `Earnest_Money`, `Extensions`, `Initial_Feasibility_Days`, `Property_City`, `Property_County`, `Response_Date`, `Seller`, `Seller_City_State_ZIP`, `Seller_Email`, `Seller_Phone`, `Special_Provisions`, `Street_Address`, and `Total_Acres`.

Always verify against `creator/generated/fields/Add_Pro_Forma.json` before implementation.

LOI Seller and Property rows also persist live fields added after the committed Creator export:

- `Builder.Street_Address` and `Builder.City_State_ZIP` are displayed for existing Sellers and collected for staged Sellers.
- `Property.City` is displayed for existing Properties and collected as a picklist for staged Properties. Its choices mirror the canonical `Contract.City` Creator picklist, while retaining any previously stored value that is not yet in that reference list.
- Every Property created by the Pro Forma LOI workflow is stamped with `Property.LOI = true`.

These fields follow the normal LOI staging, validation, save, and approval-lock rules. Refresh the `.ds` export to regenerate the Builder and Property field metadata; do not treat the older generated files as evidence that the live fields are absent.

The Seller and Property grids use explicit per-column widths, polished field controls, and horizontal overflow at narrower viewport sizes so adding address fields does not compress or misalign the rows.

## Numeric precision

As of 1.80.51, `Add_Pro_Forma.Land_Cost_Acre` preserves entered decimals. Live Creator Development metadata confirms Currency with Max Digits 14 and Decimal Points 2. The widget and `proforma_save` no longer round it to whole dollars. Creator field validation still applies; the widget sends the entered precision rather than reducing it to fit a field limit.

## Per-unit additional costs

`Proforma_Item` stores optional `Unit` and `Per_Unit` inputs. In the Proforma Manager, a row-local, widget-only **Per Unit** toggle exposes those inputs and makes `Add_l_Cost` read-only. The supported units map to the Pro Forma header as follows: `Acre` → `Total_Acres`, `Lot` → `Lots`, and `LF` → `Total_Street_LF`.

The widget calculates `Add_l_Cost = Per_Unit × selected header quantity` and persists the resulting `Add_l_Cost` alongside the two source inputs. All schedules, rollups, exports, reports, PDFs, and downstream Creator workflows continue to consume only `Add_l_Cost`; no downstream formula branches on the unit fields or the widget toggle.

The Pro Forma list displays each record's Creator system creation date from `Added_Time`
(with `Created_Time`, `Added_On`, and `Created_On` fallbacks) beside the record name.

## Writer template

Current known LOI Writer merge template ID:

```text
6kuqna9b27e6fe95b4f75a3920de1ff048543
```

Connection name: `zoho_writer_admin` (shared administrator authorization).

### PSA And LOI Template Selection — November 5, 2026

The Offer tab's saved `LOI_Worksheet.Agreement_Type` selects the Writer template
for both **Send to Legal** and **Export → LOI/Contract**. Explicit `LOI` uses the
existing template above. `PSA`, blank, and an absent worksheet use the PSA
default already used by Legal contract creation. No second template chooser is
introduced.

PSA Writer template: **Purchase Agreement PSA Merge Template**, document ID
`n8qj0f32dcce200394c9cb0c6cfad8f7c9dc6`.

`PF_Build_LOI_Document` remains the shared helper called by
`Create_LOI_Contract` and the DOCX branch of `Get_Proforma_Approval_PDF`. It
reuses the existing worksheet, seller, property and buying-entity inputs;
filenames now contain `_PSA_` or `_LOI_`. The export path still downloads only:
it does not create a Legal record, attachment, submission or email. Existing
permission, approval, lock, seller-count and parcel-count guards are unchanged.

The purchase-agreement template has 31 native fields. It uses the existing LOI
field IDs except `Response_Date`, and adds `Amount_per_Acre_Written`, derived
from the existing price-per-acre input. PSA written prices, earnest money and
extension deposits retain cents; the LOI wording expressions are unchanged.
Writer formats the four numeric money fields as `$#,##0.00;($#,##0.00)`, acres
as `0.00`, and day/extension counts as `0`. The literal `Dollars` remains outside
the four written money fields.

The supplied purchase agreement controls the layout and legal wording. Its Word
fields were mapped into native Writer fields, including the footer; seller
phone, special provisions and seller signer use existing Pro Forma inputs.
The obsolete Word data-source connection was removed. At the user's direction,
the sample Exhibit A map was removed and its heading/blank exhibit area retained
for Legal. Fixed title-company, buyer-notice and counsel text remain supplied
template content. Those details must be maintained in Writer when they change.

Writer's import dropped the visible signature lines that depended on underlined
tab characters. The corrected template uses eight explicit right-aligned
underline tab leaders at the original stops: six at 3,600 twips, one at 8,640
twips and one at 7,920 twips. A native Writer DOCX export retained all eight
leaders and all 31 merge values. The user-authorized title-company correction
changes `Centra` to `Central`; other fixed legal text remains unchanged.

Creator Stage and Production 9.150 publish the corrected template ID. Creator
required the existing `workflowRunLog` dependency alongside the merge helper;
the publication contained two components and excluded the other pending work.
This template correction does not change immutable Proforma Manager 1.80.142
assets or the environment mappings.

The final Development browser test used Pro Forma `4410926000005816316`
(`PSA Final Signature QA - 2026-11-05`). Approval with a note completed without
the former refresh error. Submit to Legal created Contract `4410926000005816546`
and Attachment `4410926000005816548`. The downloaded Word attachment passes ZIP
integrity, contains all eight signature leaders and the Central correction, and
has no unresolved fields. All 313 body paragraphs, including blanks, match the
previous corrected export after the three expected synthetic-party replacements.
Reimporting the actual Contract attachment into Writer visually confirmed the
six Buyer/Seller lines and both corporate approval lines. A final Microsoft Word
desktop recheck was not completed; the local LibreOffice renderer is unavailable.
Development reports `No matching ACQ template rows found` for its pre-existing
missing checklist configuration; document generation and attachment succeeded.
The temporary Development policy was removed and the administrator's original
`Submit to Legal Module = false` permission restored after testing.

Deployment requires saving/compiling **`PF_Build_LOI_Document`** in Creator
Development, then publishing that function and Creator-required dependencies
through Stage to Production. No new form, field, Custom API or widget release is
required. GitHub alone cannot deploy
the native function. Rollback restores this helper's preceding template-routing
source and republishes the function; preserve the shared `zoho_writer_admin`
connection and the existing LOI template.

### Writer Connection Failure — November 5, 2026

Production Submit to Legal failed for a different signed-in user with
`LOI generation failed during writer_merge: Invalid Connection`. The fields GET
also failed at line 545. Live Creator references confirmed that
`PF_Build_LOI_Document` in Development, Stage and Production used `zoho_writer`.
That connection has **Logged-in users** as Authorization Owner and separate
authorization per environment. Its Production authorization list contained only
Robby Belliveau; it did not supply personal Writer authorization for the other
submitting user. A connected administrator's personal connection is not a shared
authorization for every signed-in user.

Live Creator also confirmed the existing `zoho_writer_admin` connection:
Administrator authorization owner, same authorization for all environments,
authorized account **Zoho Writer Account**, and Land Master Connection Access
already On. The helper's fields GET and merge POST now both use that existing
shared connection, and its audit entry records the same link name. No connection
was created, reauthorized or given additional scopes, and Submit to Legal's
permission, approval and locking checks remain in place.

Changed files: the Writer helper, its existing document-export regression, and
this guide. No form, field, Custom API interface or widget release changes are
required. Save/compile `PF_Build_LOI_Document` in Development and publish it to
Production before retesting as the affected user. A repository push alone does
not fix the Production connection reference. Offline checks verify both calls
use the shared authorization and preserve document/export boundaries; they do
not establish a successful live Writer request for another user. Do not run a
real merge or Submit to Legal solely as a connectivity probe.

The Development function was saved/compiled, reloaded, and compared with this
source on November 5. Its normalized source matched exactly, with three shared
connection references and no personal connection reference. Isolated Stage
version **9.147 — Use shared Writer authorization** contains only this function.
Production publication and deletion of the old connection require completion
and verification separately; Development/Stage changes do not remove Production
references.

Rollback before deleting the old connection: restore the helper's preceding
source and republish Creator. After deletion, reverting to that source would
also require recreating and authorizing the old per-user connection. The
approved PSA-without-document change is a separate, paused draft; this repair
does not change agreement or template behavior.

## Primary action

The `New Pro Forma` action is the visually prominent primary action in the portfolio toolbar. Preserve its icon, high-contrast treatment, keyboard focus state, and responsive behavior.

## Attachments

Pro Forma attachments use one `Attachment` record per file, matching the Budget attachment pattern:

- parent lookup: `Pro_Forma` (the `Add_Pro_Forma` record ID)
- child report: `All_Attachments`
- file field: `File_field1`
- create API/function: `Create_Proforma_Attachment_Record` / `createProformaAttachmentRecord`
- delete API/function: `Delete_Proforma_Attachment` / `deleteProformaAttachment`
- preview API/function: `Get_Proforma_Attachment_Preview` / `getProformaAttachmentPreview`

The widget exposes the attachment workspace from both Dashboard and Edit. It supports multiple-file upload, embedded PDF/image/text/media preview, download, and delete, subject to ordinary Pro Forma edit permissions. The persistent `Pro Forma List` action is the canonical route back to the portfolio.

Current targeted attachment metadata from the October 11 Development export includes
`Attachment.Pro_Forma` and `All_Attachments`. The October 10 production `.ds`
predates the rename. The captured post-edit Development export supplies the
targeted attachment overlay; refresh after Creator promotion and preserve the
historical exports.

## AI review

`PF_AI_Review(string payload)` judges one Pro Forma against the founder's criteria held on the Settings singleton (`PF_Review_Criteria`, `PF_Review_Provider`, `PF_Review_Model`, `PF_Review_Criteria_Updated`; edited in Settings Manager). Custom API link names follow `docs/custom-api-environment-routing.md`: **`Review_PF`** in Production and **`Review_PF_DEV`** in Development (the widget calls `Review_PF` and `LMRuntime.apiName()` adds the suffix). Both are POST, JSON, OAuth2, all users, returning the function's string. Payload envelope is the Save_PF shape, `{"payload": "{\"proformaId\": ..., \"reviewedBy\": ..., \"dryRun\": false}"}`; the function also accepts the bare JSON body or a bare record id. The widget must send `reviewedBy`: a Custom API runs as the authorising administrator, so `zoho.loginuserid` inside the function is not the requester.

The function sends a compact deal summary (headline numbers with pre-computed ratios, plus the `Lot_Mix_Row` children), never the raw record, to OpenAI chat completions through the Connection with link name `openai` (`response_format: json_object`, `max_completion_tokens` 2000, no temperature) and normalises the reply to `{verdict: Pass|Watch|Fail, score: 0-100, summary, meets[], misses[], questions[]}`. Each run is inserted as a `Proforma_AI_Review` record (Pro_Forma lookup, Verdict, Score, Summary, Meets, Misses, Questions, Deal_Snapshot, Reviewed_On, Model, Criteria_Version, Reviewed_By), and the Pro Forma's `AI_Review_Verdict`, `AI_Review_Score`, `AI_Review_Summary`, `AI_Reviewed_On` and `AI_Review_Criteria_Version` are stamped by fetch-assign. Production can silently drop fetch-assign writes, so the widget re-writes those five fields through the REST update after a successful response (the date in the app format `dd-MMM-yyyy HH:mm:ss`, with a second attempt without the date if Creator rejects it).

**Widget (Proforma Manager 1.69.0+).** The AI Review modal reads history from report **`All_Proforma_AI_Reviews`** (candidates in `CFG.reportCandidates`; a missing report reads as empty history) with criteria `(Pro_Forma == <id>)`, shows the record's current numbers beside the selected run's `Deal_Snapshot`, and runs a new review through `invokeAiReviewApi`. The record-rail button reads the Pro Forma's own `AI_Review_*` fields, so `All_Pro_Formas_All_Fields` must include them. Running is gated by `perms().aiReview`, which `getUserAccess` returns as `pfAiReview` from the `User_Access.AI_Review` checkbox; viewing history has no gate. Only the `openai` provider is wired: Deluge takes the Connection name as a literal, so OpenRouter would need its own Connection and a second `invokeurl` block.

## Duplicate (fork)

`Duplicate` in the Pro Forma row's three-dot menu creates a forked Pro Forma. It is **not** a
field-by-field copier — copiers drift the moment a field is added. The flow is:

The action is visible and executable only when the current user's `User_Access` record is in
the Pro Forma's `Owner` lookup or the user has `Edit_All_Proformas`. Ownership alone permits
Duplicate; it does not depend on the separate `Edit_Owned_Proformas` grant.

```text
loadDetail(sourceId) → recordToModel() → forkModel() → editor (unsaved, id = null) → normal Save
```

- `forkModel` deep-copies the model, clears `ID` and `_stored`, renames via `forkName`
  (`"Bell Sharkey" → "Bell Sharkey (Duplicate)"`, then `(Duplicate 2)`… on collision),
  forces `Status = Draft` and `Lock_Inputs = false`, sets `Owner` to the creating user, and
  strips the row ID from every collection in `FORK_CHILD_LISTS`.
- Nothing is written until the user presses Save. Save runs the ordinary pipeline with
  `id: ""`, so `Save_PF` inserts a new `Add_Pro_Forma` and new children, and the header
  touch fires `RUN_EVERYTHING_ON_SUCCESS` to regenerate months and phases.
- A child row that kept its ID would be an **update of the source's row**. Stripping every
  ID is what makes the copy purely additive; `scripts/test-proforma-duplicate.mjs` asserts it
  along with the source model being byte-identical after a fork.

What a duplicate deliberately does not carry: approvals (`Budget_Approvals`), AI review
records and the `AI_Review_*` stamps, attachments (`Attachment`), the LOI Worksheet and
its Sellers/Properties, `LOI_Legal_Status` / `LOI_Approval_Token` / `LOI_Contract`, `Archive`,
and every server-computed total. Most of these are excluded by construction: the copy only
carries what `HEADER_FIELDS` and `buildSavePayload` carry. LOI *header* fields are in
`HEADER_FIELDS` and are copied, since a fork is normally the same deal.

**Keeping it in sync.** A new header field forks for free once it is in `HEADER_FIELDS`. A new
child collection does not: add it to `FORK_CHILD_LISTS` as well, or its rows are copied with
their source IDs and the save overwrites the original Pro Forma's rows.
`scripts/test-proforma-duplicate.mjs` fails the build if `newModel` or `buildSavePayload`
gains a collection that `FORK_CHILD_LISTS` does not list.

## Save-path record-ID guards

Three writes in the save pipeline build Creator criteria from the Pro Forma ID, and one of
them (`deleteAllByCriteria` in the month/phase client fallback) deletes by that criteria. A
blank ID turns `Proforma == <id>` into an unfiltered match, so a failed create could delete
other Pro Formas' month and phase rows. Guards, all covered by the test:

- the save pipeline throws before any ID-keyed step when the create returned no ID;
- `writeLotMixViaSDK` returns early on a blank ID;
- `deleteAllByCriteria` refuses a criteria whose operand is missing.

## AI review history read

The history list reads `All_Proforma_AI_Reviews` with criteria `(Pro_Forma == <id>)`. A Creator
report rejects a criteria naming a column that is **not in its quick view** with code `3330`,
and `sdkGetAll` answers a criteria rejection by trying the NEXT report-name candidate — none of
which exist — so a report that is present but missing the `Pro_Forma` column previously read as
"no reviews report at all" and the modal showed `Review history is unavailable here.`

`loadAiReviews` now retries the same report **without criteria** and scopes the rows in the
widget, the way Pro Forma attachments already recover. The scoping rule inverts between the two
reads: the filtered read keeps a row whose lookup is display-value-only, the unfiltered read
drops any row that cannot prove it belongs to this record.

If the unfiltered read returns rows but none names a Pro Forma, the column really is absent from
the quick view — the empty state then carries the reason as a tooltip and the audit log names the
report and field. **The Creator-side fix is to add `Pro_Forma` to the `All_Proforma_AI_Reviews`
quick view and publish the report component**, which also restores the cheaper filtered read.
Covered by `scripts/test-proforma-ai-review-history.mjs`.

## Dashboard Total column

The dashboard's monthly table (`renderFlowTable`) paginates 24 months at a time. A frozen
**Total** column sits between Category and the first month on every tab (Cash Flow, Inflows,
Outflows), sticky at `left:220px` beside the Category column.

- The total is summed over the **whole** `c.agg`, never the visible `cols` window — paging the
  months must not change it.
- It carries no colour of its own (`<td class="tot mono">`): the section band and the row's own
  class already style it, and it never takes the red `neg` class.
- Section rows are shown **unsigned** — Inflows/Outflows is context enough.
- The two cash-flow rows are the exception. `Cash Flow Monthly` keeps its sign (no section above
  it says which way the money went, and a loss shown positive reads backwards), and
  `Cash Flow Cumulative` takes its **last** month rather than a sum — it is a running balance, so
  summing it would add the balance to itself.

Every row builder must emit exactly one total cell or the columns shear: `row`, both `rowX`
branches, the three phase loops, and both `sect` branches (the month-strip band gets an empty
`<td class="tot">`, the full-width band spans `FLOW_COLS+2`). Covered by
`scripts/test-proforma-flow-total.mjs`.

### AI review history diagnostic

`diagnoseAiReviewHistory(pfId)` writes one audit entry, **`AI REVIEW HISTORY DIAGNOSTIC — copy
this entry`**, at WARN (so it never triggers the automatic error email). It bare-reads every
candidate report name in turn and then tries the criteria read, recording the raw Creator answer
for each — code, row count, the first row's column names, whether the `Pro_Forma` key came back
at all, and each row's resolved Pro Forma id. Read it like this:

| What the probes show | What it means |
| --- | --- |
| every candidate `2894` / no report named | the report is not published in **this** environment |
| bare read ok, criteria read errors | the criteria is being refused — the code says why |
| bare read ok, `proformaFieldPresent: false` | the column is not in the report's quick view |
| rows returned, no `resolvedPfIds` match | the rows live in another environment's app |

It runs once per session when the history read fails, and again on every press of the modal's
Refresh button. It also runs when the history reads back **empty on a record that already carries
an `AI_Review_Verdict`** — the list chip reads those stamps, so a verdict with no history means
the rows are somewhere the read cannot see.

### Report link name (the actual 2894 cause)

The AI review history report is **`All_Proforma_Ai_Reviews`** — lower-case `Ai`. Creator
title-cases each word when it auto-names a report, so the form `Proforma_AI_Review` produced
`All_Proforma_Ai_Reviews`, not `All_Proforma_AI_Reviews`. Report link names are case-sensitive to
the record API, so the all-caps spelling returned `2894 — No report named ... found` on every
read, filtered and unfiltered alike, in an environment where the report was present the whole
time. The Deluge insert keeps using the form name `Proforma_AI_Review`; only the report differs.

Two guards came out of this:

- `CFG.reportCandidates` is keyed by the configured report name — a key that matches no value in
  `CFG.reports` is a fallback list `candidates()` can never reach.
  `scripts/test-proforma-ai-review-history.mjs` fails the build on that drift.
- **Open follow-up:** refresh the `.ds` export so `creator/generated/reports.json` carries the
  live report list, then have `validate-repo.mjs` check every `CFG.reports.*` value against it.
  That is the guard that would have caught this one before it shipped.

## 1.75.10 — main report palette

Frontend-only: `widgets/proforma-manager/src/app/report-layout.css` is scoped to `#vList`, with its stylesheet link/version in `widget.html`. Budget-style blue report headers, territory separators, and alternating rows reduce white glare. All report columns/actions, owner editing, audit, approvals, calculations, LOI, fields, Creator functions, and Custom APIs retain existing behavior.

Regression: visually check main report with local mock data, retain horizontal scrolling and action controls; run `npm run validate` and `npm run build:pages`. No Creator backend publication required. Rollback: restore production proforma-manager mapping to `1.75.9` and rebuild Pages.

## Scenario site inputs (1.75.11)

Scenario Analysis includes Acres (Total_Acres), LF Street (Total_Street_LF), and Lot Size in front feet (Lot_Size_Ft), alongside the existing ten drivers. Controls are grouped into Site & Lots, Pricing, Sales Pace, and Schedule. Acres and lot size retain two decimal places; street length is a whole-foot quantity. Baseline comparisons, pins, Revert all, Refresh, and sensitivity ranking include all thirteen drivers.

Changing Acres rescales purchase installments using the same path as Land Cost / Acre, preserving payment timing. Acre-, LF-, and lot-based additional costs are recalculated for the scenario quantity; manual additional costs remain fixed. Sensitivity calculations copy dependent rows so they cannot mutate the active scenario. Lot size changes the average front footage used for revenue without rewriting the saved lot mix. All changes are local what-if inputs; no Creator records, forms, functions, or Custom APIs change and no Creator deployment is required.

Regression coverage: scripts/test-proforma-scenarios.mjs checks profit, IRR, installment totals/timing, per-unit costs, baseline isolation, decimal input, and snapshots. Browser verification covers editing, steppers, keyboard arrows, fractional deltas, pin/revert/refresh, and 1600/1024/768/390px layouts. Required release checks: npm run validate and npm run build:pages. Rollback: map production proforma-manager back to 1.75.10 and redeploy Pages.

### Compact scenario controls (1.75.12)

The assumption controls use four compact columns with inline labels and values, subtle dividers, and 26px-high steppers. Container queries switch to two columns in narrower cards and stack labels above inputs on phones. Edited inputs are highlighted; baseline values remain available in label tooltips and the comparison table. Removing the large group panels and reserved baseline rows substantially reduces vertical space without changing any calculation or event handler. Meeting mode uses the same fitted widths.

Verification: full repository validation and Pages build; browser editing, steppers, keyboard arrows, pin/revert/refresh, and responsive visual checks at 1600, 1024, 768, and 390px. Source, widget metadata, documentation, and immutable release files change; Creator forms, fields, functions, and Custom APIs do not. No Creator deployment required. Rollback: promote proforma-manager 1.75.11 through deploy/environments.json.

### Scenario MUD revenue toggle (1.75.14)

A compact MUD revenue switch in the Assumption Controls header includes or excludes scheduled PID/MUD receipts from the what-if calculation. It defaults to On to preserve the saved model calculation, including when the classification and scheduled receipts disagree. Off passes a shallow calculation copy with an empty pidMud list to the existing engine; original receipt amounts, dates, row IDs, and MUD_PID classification remain intact. Turning it back On restores the receipts. The private _scenarioMudRevenueEnabled flag is not a persisted header field.

The switch updates income, cash flow, profit, ROI, IRR/XIRR, peak cash, target headroom, and sensitivity calculations. Excluded receipts do not extend the scenario horizon. The comparison table shows MUD Revenue amounts and On/Off states for baseline, pinned scenarios, and the active scenario. Toggle-only changes count toward the change badge and enable Revert all. Pins capture the setting; Revert all restores the baseline setting, and Refresh resets from saved data.

Verification: full repository validation and Pages build; revenue exclusion, return changes, timed cash flow, restored results, unchanged receipt data/classification, no-receipt cases, sensitivity inheritance, and snapshots in scripts/test-proforma-scenarios.mjs. Browser checks cover toggle/keyboard, headroom, badge, pin/revert/refresh, and responsive layouts from 390 to 1600px. Only widget source, tests, docs, and release metadata change; no Creator forms, fields, functions, or Custom APIs change, and no Creator deployment is required. Rollback: map production proforma-manager to 1.75.12.

The 1.75.14 release also removes the explanatory note below Target Headroom and the AI review grade pill beneath each name in the main Pro Forma list. The record AI review action and review history remain available.

### MUD switch copy (1.75.15)

The scenario switch is labeled MUD and has no hover help text. Its accessible name and calculation behavior remain intact. Verification: repository validation, Pages build, and production preview label/tooltip check. Only widget copy, docs, and release metadata change; no Creator deployment required. Rollback: production proforma-manager 1.75.14.

## Template item backfill, run-once schedule (added 2026-09-11)

`creator/workflows/Backfill_Template_Items_Once_Proforma.dg` is a Creator Schedule (specific date
and time, Repeat: Once) that adds the 2026-09 Amenities template codes 3851-3867 to every Pro Forma,
routing Department "Construction" rows to `Pro_Forma_Const` and everything else to `Pro_Forma_Dev`
like proforma_save. New rows carry no `Add_l_Cost`, so totals do not move. Idempotent, one aggregate
count emailed at the end, ~2,800 statements against the 5,000-per-run schedule cap. The widget save
path deletes and re-inserts non-template rows from its payload, so a save from a stale session drops
the new rows; re-run the schedule if that happens.

## Budget transfer progress (1.80.61)

The send action opens the persistent Contracts-style progress and per-Budget verification dialog. The review header names the source/destination and shows the amount and counts. See docs/proforma-budget-transfer-progress-1.80.61.md and knowledge/design/transfer-progress.md for exact confirmation, unknown-result handling, regression and rollback. No Creator deployment is required for this UI release.


## Startup/report refinement — 2026-10-04

Pro Forma 1.80.71 shows the complete authorized header/approval list before loading company, seller, property and template options. A dependent action waits for all options to publish atomically for its actor/load. A failed or stale read cannot seed a draft or substitute an empty collection. The main-list approval readiness message directs users to complete required Offer fields (wording updated in 1.80.97); original checks run when options load. Same-fixture startup requests: 29 → 9, with all 2,139 properties retained after the deferred load. No Creator deployment; rollback 1.80.69.

Evidence and further improvements: [startup refinements](../../docs/startup-refinements-2026-10-04.md).
# SDK2 lot-mix save hotfix — 2026-10-05

Proforma Manager 1.80.75 adds missing native lot-mix lookup, numeric and currency
verification metadata, plus opt-in API pacing for the documented per-user minute
limit. Scoped persisted verification and no-replay guards remain enforced. See
[the incident and regression notes](../../docs/proforma-lotmix-sdk2-hotfix-2026-10-05.md).

## Currency save review — 1.80.78

Ordinary Save keeps the actual failure visible and names expected/saved Land Cost.
Construction base saves cents on both sides of the custom save contract. This
candidate needs the paired Creator function change and a native currency-capacity
gate before production. See [incident, deployment and rollback notes](../../docs/proforma-currency-save-1.80.78.md).

## Complete currency audit — 1.80.79

Currency displays and monthly payloads retain cents; only actual counts use integer rounding. The legacy whole-dollar monthly rewrite is removed. Numeric persisted mismatches retain expected/saved amounts in the dialog. Header and child contracts stay exact. [Creator promotion checklist](../../creator/handoffs/proforma-currency-promotion-1.80.79.md) covers 71 precision-sensitive fields across all seven ordinary-save forms and the paired backend assignment. User owns Creator promotion; widget Production promotion is authorized.

## Routine success feedback — October 6, 2026

Existing success pills use the shared style for saves, owners/status/input-lock/approver edits, attachments and lifecycle actions. PDF preparation and an unsaved duplicate remain informational; unavailable email stays a warning. Export wording says the file is ready. Shared comment post/edit/delete success follows the host verified callback. See [the shared design guide](../design/success-feedback.md) for sizing, wording, inline preservation and reuse. This rollout is frontend only and adds no forms, fields, backend functions, Custom APIs or verification requests.

## Saved attachment reconciliation (1.80.91)

After a settled unrecognized/lost FILE reply, automatically verify the exact saved
child and parent/file before reporting failure. Never replay an upload from that
check. Contract uploads preserve the Email switch without requiring it to be on;
Budget phase rows omit the direct Approvals shortcut and reserve space for their
remaining controls. No Creator backend deployment is required. See
[regression evidence and rollback](../../docs/attachment-upload-reconciliation-2026-10-07.md).

## Attachment verification and recovery UI (1.80.92)

Global recovery notices no longer lock navigation after settled failures. Contract
and PF attachment uploads verify saved child/parent/file metadata using the
working Budget approach, without a download/byte-comparison gate. PF deletion
verifies absence using a counted collection rather than reading a deleted ID.
Pending requests and duplicate uncertain writes remain protected. No Creator
deployment is required. See [checks and rollback](../../docs/attachment-terminal-recovery-2026-10-07.md).
## One month per Excel row (1.80.102)

The Excel Months sheet combines overlapping phase detail into one row per month.
Amounts and lots sum; Cash Flow and Running Cash Flow come once from the Master.
Multiple phase IDs and differing phase rates remain labeled. The calculator,
Months & Phases editor, saved rows and Creator workflows are unchanged. No
Creator deployment is required. See [verification and rollback](../../docs/proforma-monthly-excel-export-1.80.102.md).
## Lot Sales sharing and focus (1.80.103) — October 14, 2026

Same for all phases sits between the phase title and allocated-lots badge.
Enabling it copies Phase 1 settings and its lot count once. Every phase's lot
count stays independently editable so the project allocation can be balanced;
subsequent shared timing/pricing edits do not recopy allocations. Confirmation
cancellation leaves the draft unchanged. Numeric commits and live phase-card
updates retain the mounted input/navigation controls, preserving first-click
focus and keyboard navigation.

This phase change is widget-only and uses the existing `Proforma_Phase` inputs;
no phase forms, fields or API contracts change. Regression covers copy/cancel,
independent lot edits while sharing, shared take edits, read-only navigation,
field commits, incomplete schedule recovery and retained click/focus targets.
Widget rollback: Proforma Manager `1.80.102`. The approval changes in this same
release require the separate [Creator publication](../../docs/proforma-settings-approval-routing-2026-10-14.md).


## Dashboard Summary Layout — November 12, 2026

Release 1.80.149 moves the unchanged construction-rate and sale-price card to the second position. The first card retains ROI, IRR, XIRR and Gross Profit, with Gross Profit below the return ratios and the existing Total Acres and Land Cost / Acre values added in its right column. The original assumption readouts remain. Inflow/outflow components, all cash snapshots, Positive Cash Flow, Peak Cash Out and peak timing remain. All calculations, rounding, incomplete-schedule behavior and field-exit numeric transitions are preserved; the existing numeric-view adapter captures the added `.k-big` values. No Creator forms, fields, functions, Custom APIs or publication change. Rollback: map Production to 1.80.147.

### Global County And Territory Choices — 1.80.160, November 13, 2026

PF loads all three lists through the existing `Get_Land_Master_Choices` API. General editing loads just these small lists; Offer references reuse that complete actor-bound result. County and Territory selection and prewrite validation use the globals, overriding exported picklist choices. The first screen keeps deferred reference loading. Missing lists block editing and remain retryable; actor/load changes cannot publish stale results. Regression coverage accepts future global County/Territory values absent from metadata and preserves the save request budget.

Creator Development has the relevant Allow Other Choices properties saved; the [nine-field inventory](../../creator/schema-changes/global-location-field-properties-2026-11-13.json) covers downstream Land/Contract fields too. The user owns Creator promotion and Production testing. No workflows, functions, Custom APIs, or records change. Rollback: PF 1.80.159 and the prior field properties after reviewing saved values.

### Global City Save Validation — 1.80.159, November 13, 2026

Offer validation now uses the loaded global `City` list for both staged and edited `Property.City` values, matching the picker. The exported Property field choices no longer override that live list during a save. Optional blank City values remain valid; other field limits and County choices retain their existing checks. Purchasing Company spans four grid columns instead of two, with readable 14px text and a wider results popup. Regression coverage saves College Station through the full Pro Forma/Offer path for both new and edited Properties, rejects cities absent from the global list before any write (including a value present only in the export), and preserves County validation. Widget-only change; no Creator fields, functions, or Custom APIs change and no Creator publication is required. The broader County/Territory audit is deferred until the user's promotion. Rollback: Proforma Manager 1.80.156.

### Global City Options — November 13, 2026

Pro Forma and Offer property City pickers load the global `City` variable through the existing environment-routed `Get_Land_Master_Choices` API. Options publish atomically with deferred record references, trimmed, deduplicated and alphabetized. Failed or malformed reads block opening the editor and remain retryable instead of presenting an outdated fixed list. Saved City values and County behavior are preserved. No Creator publication is required. Regression: global additions including College Station, nested native responses, denied reads, retry, and superseded reference loads. Rollback: Proforma Manager 1.80.155.


## Approval Packet Header — November 13, 2026

The PDF identity header uses the approved two-column Approved By list at the
adjacent metadata size, with assigned names and actual route statuses. Long
identities and routes continue in the packet. Fully approved packets are already
emailed to every distinct approver, including the final approver. See
[implementation, verification and rollback](../../docs/proforma-approved-by-2026-11-13.md).


### PDF Export Before Approvals (1.80.166)

The Pro Forma PDF can be generated before the first approval row exists. The
packet uses the existing saved route when present and displays **No Approvals Yet**
when neither an approval ID nor a saved route is available. A supplied approval
ID must still belong to that Pro Forma. The PDF and Word downloads do not enter
save recovery, so an export error leaves Approvals and subsequent record actions
available. Diagnostic email delivery has its own request and cannot retain a
record operation. No forms, fields, permissions, or API names change.

Publish the updated Creator functions `PF_Build_Proforma_Approval_PDF` and
`Get_Proforma_Approval_PDF` together to Stage and Production. The hosted widget
uses the existing export API. Roll back by promoting widget 1.80.165 and
restoring the two previous function bodies if a Creator rollback is needed.

## Past Project Start Date

Saving an editable Pro Forma with a Project Start before the current month opens a warning before any Creator write. The current month follows the same local calendar used by the editor. Dismiss keeps the draft and current tab. Save With This Date acknowledges the shown month for that save attempt. Edit Start Date opens Project Schedule and focuses Project Start. The widget compares whole months because the schedule starts on the first of the month. The existing Estimated Purchase Date field and native save path carry the chosen date.

## 1.80.169 Lot Pricing Save

When saving edited lot pricing, the widget removes obsolete rows by their saved IDs within the active Pro Forma. A successful Creator delete response can proceed to recalculation without a second lookup for the deleted rows. Explicit failure or a missing success response still stops the save before recalculation and retains the operation for review. Other deletion paths continue to use their existing verification. No Creator changes are required. Rollback release is 1.80.168.

## 1.80.170 Startup List Recovery

During startup, the widget can retry one rejected page of `All_Pro_Formas_All_Fields` after one second when the SDK reports a fetch failure without a readable HTTP response. The retry uses the same report, field selection and cursor. The list still requires valid, distinct record IDs and a matching final count before it is shown. A persistent failure uses the existing startup error and reconnect flow. No Creator forms, fields, permissions or Custom APIs change. Rollback release is 1.80.169.
