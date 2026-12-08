# Attachments

Repository-wide rule for applicable surfaces; see [scope and exceptions](README.md).

This is the shared design contract for Legal, Budget and Pro Forma attachment
actions and workspaces. Legal's `showAttachmentsModal` is the visual reference.
The shared form is `Attachment` and the report is `All_Attachments`. Parent
fields remain `Contract1`, `Budget` and `Pro_Forma`; uploads use `File_field1`.
The existing `Contract.Contract_Versions` lookup field retains its link name.
Budget request files additionally use optional single lookups `Payment_Request`
(PO, Check or Wire) or `Budget_Modification`, retaining their `Budget` parent.
Only one request lookup may be populated and it must belong to the same Budget.
See the [rename and deployment notes](../../docs/attachment-form-rename-2026-10-11.md).
The required main-list flow is a paperclip action that opens an attachment
modal for that record, retaining the list's filters, selection and scroll.
Budget 122.28.18 and Pro Forma 1.80.64 implement this main-list flow, sharing
their existing file rows and action paths with their record workspaces. Their
actual-source regression tests cover modal scope, permissions, counts and
retaining the underlying list. The user waived native UI gates for this
presentation increment; live upload/delete coverage is recorded separately.

## Appearance

- Request tab strips may include an optional sibling pane. PO uses this for
  Approvers and its scoped count, retaining the same selection pill, exclusive
  panel visibility, Arrow/Home/End navigation and file lifecycle. Switching or
  refreshing a sibling pane must preserve queued files and request identity.
- Switching Legal's Approvers/Attachments tabs fades only the modal body. Keep
  the backdrop and header opaque and above the underlying sticky report headers.
- Pair the paperclip action with the comment action. Use the pale-blue compact
  control: `#f4f8ff` surface, `#cbd9eb` border, `#285b97` icon, square rounded
  corners and a count badge at the lower-right edge. Compact row size is
  `28.75px` with a `16.1px` SVG. Keep hover changes to color, border and shadow,
  using `180ms ease`; reserve room so badges remain visible. Keep a `7px` gap
  between adjacent comment and attachment controls in the main-list action row.
- Use Legal's blue modal top rail, compact uppercase file count above the
  record name, a `940px` maximum width, and a neutral `32px` centered SVG Close
  with a `9px` radius. Keep the name readable with truncation
  and the full name accessible. Cap the modal to the viewport and scroll its
  body; keep identity and actions reachable on narrow screens.
- Always show a dashed drop area and **Choose Files** above the list, including
  empty, read-only and pending states. Disable the picker when upload is blocked;
  never remove the button. Place the native multiple-file input directly over
  the styled picker so mouse and keyboard gestures reach it inside Creator.
  Retain each surface's existing change handler and prevent picker clicks from
  also triggering the drop area's scripted input click. Show file-type
  badges, blue filenames, compact date and **Added by** metadata. Align matching
  square Preview, Download and Delete controls. Use a restrained red Delete
  hover treatment and short empty/error labels.
- Legal alone keeps its **Email** switch and existing approval-email meaning.
  Omit the small instructional footer. File limits come from the module's
  actual backend/upload contract, rather than copying Legal's limit elsewhere.

## Counts, ownership and provenance

Load complete attachment counts for the visible record scope in the background.
Show loading and unavailable states distinctly; display zero only after a
complete successful read. Scope each file to its exact parent ID. A late reply
for another record or a closed modal cannot replace or reopen the current view.
Refresh the affected row badge after a verified upload or deletion, including
operations performed from a different attachment surface.

**Added by** means the persisted original `Attachment.Added_User`.
Resolve its explicit username/email to one exact, case-insensitive User Access
roster match and display that row's `fullName`. The roster adds `userName`,
`approverEmail` and `fullName` while preserving its older keys. Preserve a real
saved username as fallback when a full name is unavailable; missing provenance
stays unavailable. Do not use the current actor, last editor, an email prefix
or an ID as an invented author. Ensure the report actually returns Added User
in both Quick View and Detail View: SDK1 reads use Quick View, while SDK2
`field_config:all` includes Detail View fields. A late roster reply updates
saved-author text without replacing an open dialog, list or editor draft. See the
[backend roster contract](../../docs/creator-lean-access-contract.md).

## File actions and accessibility

Contract Management 1.62.40 follows the October 26 Legal/Construction override:
resolved native uploads complete unless Creator reports an actual failure.
Optional post-save report metadata is a bounded display refresh, never a save
gate. Captured child/parent/actor, native permission and prewrite guards remain;
lost transport replies retain read-only recovery without a second upload.

Contract Management 1.62.41 keeps Choose Files styled as the existing button
while placing the actual native file input in that clickable/focusable area.
Both the modal and workspace receive the user's gesture directly; avoid relying
solely on a scripted click on a `display:none` input inside the Creator iframe.
Keep the native input ID, multiple-file support, change/drop handlers and pending
disabled state, plus a visible focus outline.

Contract Management 1.62.42 extends this visible picker rule to Legal and
Construction, and Budget 122.29.86 and Pro Forma 1.80.136 adopt the same native
input pattern in their modal/workspace and Budget request draft surfaces.
Keep each module's existing ownership and upload permissions. Temporary native
readiness or pending states must not remove the picker or strand it disabled
after the blocking state settles.

Open Preview inside the widget first. Preserve the original file bytes,
filename and supported preview behavior; retain an explicit download/open
action when the format cannot be previewed. Preview and download retain their
existing read permissions. Upload and Delete retain each module's write guards
at both the visible controls and callable action entry points. A common design
does not introduce a permission grant, owner alias or broader data scope.

Budget Manager downloads Outlook `.msg` files through Creator’s native file
link from both the list and the preview dialog. Creator’s widget file reader can
interpret these messages as text and corrupt the binary content. The preview
dialog directs users to Download without loading a converted copy.

Use a named `role="dialog"` with `aria-modal="true"`, trapped focus, inert
background, visible focus outlines and a return to the originating paperclip
when closed. Give icon-only actions meaningful accessible labels; provide a
keyboard-operated Choose Files alternative to dropping files. Escape follows
the modal's safe-close rule. Use the widget's Delete confirmation and return to
the same record's workspace on cancel; never use a native browser dialog.

During a write, block duplicate and conflicting file actions and retain the
mounted record context. Report errors beside the files and preserve reviewable
results. A created child ID does not prove file upload succeeded: require the
native FILE success acknowledgement and confirm the same child ID and parent.
Native `code:3000` without an explicit API failure confirms that captured upload;
filename and filepath metadata are optional. Do not compare refreshed file
metadata after that acknowledgement: Creator can sanitize filenames or omit
file fields. This supersedes the former automatic file-metadata equality gate.
Unknown outcomes retain their inputs and require read-only recovery; they
cannot trigger another insert, upload, alias retry or cleanup without proof.
An unrecognized upload acknowledgement is not the final outcome: after its
native call settles, perform the module's existing exact saved-file verification
once automatically. If that fresh evidence confirms the captured child, parent
and file, finish successfully without making the user press Recheck. If it does
not, retain the inline review and read-only recovery. Contract's Email switch
controls inclusion in approval emails; it is not a prerequisite for creating
or uploading a file, and uploading preserves its persisted value.
Contract and Pro Forma attachment uploads use the existing attachment workspace
for feedback (requested October 7, 2026). Keep that modal mounted and show a
compact spinner with a polite upload/checking status; do not open a second
Contract-fields or Save Pro Forma dialog. Stop the spinner when the operation
settles, retain a readable inline failure, and keep read-only Check status
available for an unknown outcome. Pending native requests and reconciliation
hold Close/Escape and conflicting file actions. A terminal review may be
dismissed without clearing its captured review or replaying a write. Successful
verification patches the file list/count in place. Respect reduced motion.
Budget retains its existing inline upload/recheck flow. Preserve the internal
per-file destination ledger and partial/unknown states from
[transfer progress](transfer-progress.md) in every module; the simpler feedback
does not change persisted success predicates or permissions.

## Source references

Contract attachment and approver Email switches send Creator checkbox strings
(`"true"`/`"false"`) in either direction. Restore controls after settled success or
failure. Normalize Attachment's configured Yes/No Email labels when reading
the attachment report so a saved on switch remains on after refresh, including
after a remounted approval surface. Pending writes still hold
controls; unknown outcomes retain their no-replay guard while allowing dismissal
after the native request settles. See [Contract recovery regressions](../../docs/contracts-create-and-permission-recovery-2026-10-10.md).

- [Legal widget](../../widgets/contract-management/src/app/widget.html):
  `showAttachmentsModal`, `attachmentsPanel`, `attachmentAuthorLabel`.
- [Budget widget](../../widgets/budget-manager/src/app/widget.html): attachment
  normalization, parent-scoped loading and file actions.
- [Pro Forma widget](../../widgets/proforma-manager/src/app/widget.html):
  `normalizePfAttachment`, `loadPfAttachments` and attachment actions.
- [Shared compact controls](../../widgets/proforma-manager/src/app/comments.css).

Before release, check the main-list flow, long filenames, narrow screens,
keyboard/focus/Close, loading/error/verified-zero counts, original author,
read-only users, pending/unknown writes and returning from Preview/Delete.

## Request file tabs

For Budget requests, use Details / Attachments tabs inside the existing modal.
Keep the original detail/grid mounted and hide its pane when files are selected.
Reuse the Budget file list and Preview/Download/Delete paths. New Budget Mods
and managed POs let users queue original files before creation; upload begins
only after the exact saved parent ID is confirmed. Selecting/cancelling is local.
Keep a per-file ledger, skip saved files on retry, and use read-only checking for
unknown writes. Preserve remaining files on the saved request in the current page
session. A paperclip on each saved request row opens its
file tab with a scoped count; unknown counts remain distinct from zero.

Keep one file record linked to both Budget and request. Budget Attachments shows
the request label and provides a searchable same-Budget association picker with
Budget only. Link Budget File selects an unassociated file without uploading or
copying it. Changing association preserves Budget, author, date and bytes.
Deleting a request removes its link and keeps the Budget file. Native form
validation and write APIs enforce the same parent rules. Unknown writes require
read-only checking rather than another association/upload.

Nested file dialogs make the request inert and return focus through the same
Preview/Delete stack. Keep safe-close locks during native work and register
keyed file rows with shared interaction motion. Budget 122.29.54 adopts this
pattern; see [native handoff and evidence](../../docs/budget-request-attachments-2026-10-19.md).

Budget 122.29.58 uses **Link to Record** for file associations: highlight one
row, then **Save** on the same screen. There is no second review screen. Selection,
search and Cancel are local; only Save writes. Use the helper
“Choose a request to link this attachment to.” for request choices. Budget only clears the request link
without moving or copying the file. See [draft files and recovery](../../docs/budget-draft-attachments-2026-10-20.md).

Draft request attachments use the same file header/count, upload icon/drop zone,
Choose Files button, empty state and three-column file rows as saved attachments.
Omit the “Files upload when you save this request” paragraph. Keep the file type
in the first column, filename/status in a flexible middle column with min-width:0,
and the remove action at the right. Never place filename/status into the icon's
42px column. Apply this to PO, Budget Mod and Check/Wire draft tabs and retained
pending-file rows; preserve actual upload timing and no-replay recovery.

Attachment preview drawers opt out of detached exit visuals with
`data-lm-motion-exit="none"`: remove the live preview/backdrop together and restore
focus immediately; do not flash a differently styled empty copy on close. Keep
opening motion, late-preview cancellation, nested inert/focus and upload locks.
Budget association actions use the centered horizontal chain SVG with round
caps/joins and explicit 16px view box geometry, matching the adjacent controls.

Closing the workspace must not redraw a detached copy of it. The shared motion
engine retains the real opening fade and immediate host close/focus behavior;
no exit clone may flash after Close, Escape or backdrop dismissal.

Upload-only profile grants stay separate from general attachment management.
Budget 122.29.128 permits Construction Budgeting to append to any PO using a
trusted native capability and exact PO/Budget context. Load that capability for
unsaved PO drafts before enabling local file selection. Keep Delete and Link
Budget File behind their existing general grant; preserve pending/unknown locks.
See [scope and native verification](../../docs/po-attachment-profile-2026-11-10.md).

Budget 122.29.137 enters request loading before first render. A capability or
post-write refresh can replace an attachment read: existing same-actor/Budget
waiters follow the latest snapshot without showing cancellation as a file error.
Superseded rows and other actors cannot publish. Keep real read failures in the
feature's Retry surface, separate from upload/delete/recovery status; successful
read recovery must not retain a red write-status banner. Request-tab Retry must
reload that request controller rather than the separate Budget modal. See
[read-race recovery and regressions](../../docs/po-attachment-read-race-2026-11-11.md).

Contract Management 1.62.66 renders the contract sidebar through the same
`attachmentModalRows` as the Attachments modal. Preview, Download, Delete and
Email use the existing handlers and permission guards; the sidebar wraps the
controls below readable filenames instead of navigating directly to a file URL.
