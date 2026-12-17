# NYXO UI Interface Details — Moderation / Trust & Safety / Legal Ops (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Moderation / Trust & Safety / Legal Ops (`MOD-001` to `MOD-010`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Public report/legal pages: `docs/design/ui-interface-details-public-home.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- A5 V1 policy context: https://github.com/rickneves15/nyxo/issues/19
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`MOD-001` to `MOD-010`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, list/table, filters, dialogs, toasts, banners, audit patterns).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2/A5.

## Global notes (Moderation/Legal Ops area)

- **Purpose:** handle reports and legal requests (DMCA/TIDA/quality/inappropriate content), protect users/platform, and keep an auditable record.
- **Actors:** Community Moderator, Platform Admin, Legal/Ops operators (role model in UI), Rights holders/claimants (external submitters), reporters/readers.
- **Policy baseline (A5 V1, referenced):** release-level blocking; 48h correction window for quality/inappropriate (not copyright/TIDA); account standing (Good -> Warning -> Strike 1/2 -> Suspended) with expiry (90d default, copyright/TIDA 180d, quality 30d); unified Legal+Community queue; 10 business-day counter-notice window (proposal/flow requires legal validation before ops automation); TIDA in V1 scope decision; transparency report semiannual. UI must support these workflows/states while keeping legal-validation notes visible to operators.
- **Safety/neutrality:** UI copy must be factual and non-accusatory. Avoid exposing private data in reporter/claimant-facing statuses.
- **Auditability:** every action needs actor, timestamp, reason, target, and outcome.
- **Access control:** strict role-based access; all sensitive actions confirmed.

## MOD-001 — Reports / Cases Queue

### Goal
Triage and prioritize incoming reports/cases.

### Who can access
- Community Moderators and Platform Admins (and legal ops role if separated).

### Entry / exit
- **Entry:** admin/mod sidebar "Reports/Cases", dashboard alerts.
- **Exit:** case detail (`MOD-002`).

### Main UI blocks / sections
- Queue header + counts by type/SLA status
- Filters (type: DMCA/TIDA/quality/inappropriate/other, status, priority, assignee, age/SLA)
- Cases table (case ID, type, target, reporter/claimant type, created, SLA due, status, assignee)
- Bulk/quick assign actions

### Primary / secondary actions
- **Primary:** Open case.
- **Secondary:** Filter/sort; assign; change priority.

### Business data shown
- Case ID/type
- Target (release/series/user/team)
- Status and SLA deadline
- Assignee
- Created/updated time

### States (required)
- **Loading:** skeleton.
- **Empty:** no cases.
- **Error:** load failure.
- **No permission:** 403.
- **Success:** queue rendered.
- **Partial:** bulk action partial failure.

### Responsive / behavioral variants
- **Desktop:** table.
- **Mobile:** cards.

### UX / accessibility notes
- SLA overdue visually highlighted + text label.

## MOD-002 — Case Detail

### Goal
Investigate a case and take appropriate action.

### Who can access
- Moderators/Admins with case access.

### Entry / exit
- **Entry:** MOD-001 queue row.
- **Exit:** action modal (`MOD-003`), standing panel (`MOD-004`), communication (`MOD-008`), legal flow (`MOD-007`).

### Main UI blocks / sections
- Case header (ID, type, status, SLA)
- Target summary (release/series/user/team) with safe preview links
- Reporter/claimant info (role-safe)
- Evidence/attachments/messages
- Timeline/audit events
- Action panel (assign, change status, request info, take moderation action)

### Primary / secondary actions
- **Primary:** Take action / update case status.
- **Secondary:** Assign; add note; request info; open related entity.

### Business data shown
- Case metadata
- Evidence and messages
- SLA/timers
- Target entity data
- Action history

### States (required)
- **Loading:** skeleton.
- **Empty:** no evidence/messages yet.
- **Error:** load/save failure.
- **No permission:** restricted fields hidden.
- **Success:** case updated.
- **Partial:** evidence preview fails.

### Responsive / behavioral variants
- **Desktop:** 2/3-column detail.
- **Mobile:** stacked sections.

### UX / accessibility notes
- Sensitive data masked where not needed.

## MOD-003 — Moderation Action Modal

### Goal
Apply a moderation/legal action to a case target.

### Who can access
- Authorized moderators/admins.

### Entry / exit
- **Entry:** MOD-002 action button.
- **Exit:** case updated.

### Main UI blocks / sections
- Action type selector (dismiss, warn, request correction, block release, remove, strike, suspend)
- Scope selector (release-level default where applicable)
- Reason/category (required)
- User/team notice message
- Effective dates/expiry (if relevant)
- Confirm/cancel

### Primary / secondary actions
- **Primary:** Confirm action.
- **Secondary:** Cancel.

### Business data shown
- Target
- Action type
- Reason
- Expiry/SLA impact
- Notification preview

### States (required)
- **Loading:** submitting.
- **Empty:** missing required reason.
- **Error:** invalid action/save failure.
- **No permission:** action unavailable.
- **Success:** action applied.
- **Partial:** action applied but notification failed.

### Responsive / behavioral variants
- **Desktop:** modal.
- **Mobile:** full-screen modal.

### UX / accessibility notes
- Explicit consequence copy.
- Release-level scope clearly shown.

## MOD-004 — Account / Team Standing Panel

### Goal
View and understand standing, strikes, and expiry.

### Who can access
- Moderators/Admins; affected user/team may see own standing summary (separate user-facing view pattern).

### Entry / exit
- **Entry:** case detail, user/team admin detail.
- **Exit:** case/user/team.

### Main UI blocks / sections
- Current standing level
- Strike history list
- Expiry dates by category
- Applied actions and sources
- Notes/audit references

### Primary / secondary actions
- **Primary:** Review standing.
- **Secondary:** Open related case/action.

### Business data shown
- Standing level (`Good`, `Warning`, `Strike 1`, `Strike 2`, `Suspended`)
- Violations/strikes
- Category and expiry
- Timestamps

### States (required)
- **Loading:** skeleton.
- **Empty:** no violations (Good standing).
- **Error:** load failure.
- **No permission:** hidden.
- **Success:** rendered.
- **Partial:** some history missing.

### Responsive / behavioral variants
- **Desktop/mobile:** panel/cards.

### UX / accessibility notes
- Standing levels are labeled and ordered clearly.

## MOD-005 — Counter-Notice Flow

### Goal
Receive and process counter-notifications.

### Who can access
- Affected uploader/team/admin (submission); moderators/legal ops (review).

### Entry / exit
- **Entry:** case communication/notice link, MOD-002.
- **Exit:** case timeline updated.

### Main UI blocks / sections
- Counter-notice form (claim reference, legal statements/required fields, contact info, signature/confirmation)
- Attachment upload
- Deadline/SLA notice
- Submission confirmation

### Primary / secondary actions
- **Primary:** Submit counter-notice.
- **Secondary:** Save draft/upload attachments.

### Business data shown
- Case/reference ID
- Required legal fields
- Deadline (e.g., 10 business-day window reference)
- Submission status

### States (required)
- **Loading:** submitting.
- **Empty:** incomplete required fields.
- **Error:** validation failure.
- **No permission:** not eligible.
- **Success:** submitted.
- **Partial:** uploaded attachments partial fail.

### Responsive / behavioral variants
- **Desktop/mobile:** step form.

### UX / accessibility notes
- Legal text must be clear and complete; avoid dark patterns.
- Show deadline prominently.

## MOD-006 — Timer / SLA Management

### Goal
Track and manage case deadlines.

### Who can access
- Moderators/Admins.

### Entry / exit
- **Entry:** MOD-002, queue.
- **Exit:** case detail.

### Main UI blocks / sections
- SLA summary cards (due soon/overdue)
- Per-case timers (response, correction window, counter-notice window)
- Escalation indicators
- Filter/sort by due date

### Primary / secondary actions
- **Primary:** Open overdue case.
- **Secondary:** Filter/snooze/escalate (if supported).

### Business data shown
- SLA type
- Due time/countdown
- Status
- Case link

### States (required)
- **Loading:** skeleton.
- **Empty:** no active timers.
- **Error:** load failure.
- **No permission:** hidden.
- **Success:** timers rendered.
- **Partial:** some timers unavailable.

### Responsive / behavioral variants
- **Desktop/mobile:** cards/list.

### UX / accessibility notes
- Countdown is supplemental; show absolute due date/time.

## MOD-007 — Legal/Policy Block-Removal Flow

### Goal
Handle DMCA/TIDA/policy blocks and restoration eligibility.

### Who can access
- Legal ops/moderation admins.

### Entry / exit
- **Entry:** MOD-002, publication panel.
- **Exit:** case updated/publication state updated.

### Main UI blocks / sections
- Block action summary (release-level)
- Affected publication/release details
- Reason/legal basis category
- Correction-window eligibility (quality/inappropriate only)
- Restore/keep blocked actions
- Notifications log

### Primary / secondary actions
- **Primary:** Apply block / restore / request correction.
- **Secondary:** Notify parties; open publication.

### Business data shown
- Target release/publication
- Block status
- Policy category
- Eligibility and deadlines

### States (required)
- **Loading:** applying/checking.
- **Empty:** N/A.
- **Error:** action failure.
- **No permission:** blocked.
- **Success:** state updated.
- **Partial:** block applied but notification failed.

### Responsive / behavioral variants
- **Desktop/mobile:** detail panel.

### UX / accessibility notes
- Release-level impact explicit.

## MOD-008 — User / Rights-Holder Communication

### Goal
Send case updates and keep communication traceable.

### Who can access
- Moderators/Admins/Legal ops.

### Entry / exit
- **Entry:** MOD-002.
- **Exit:** case timeline updated.

### Main UI blocks / sections
- Recipient/context
- Template selector
- Message composer/preview
- Send history/log
- Delivery status

### Primary / secondary actions
- **Primary:** Send message.
- **Secondary:** Preview; choose template.

### Business data shown
- Recipient type
- Case reference
- Message content
- Delivery/send status

### States (required)
- **Loading:** sending/loading templates.
- **Empty:** no messages yet.
- **Error:** send failure.
- **No permission:** restricted.
- **Success:** sent.
- **Partial:** queued but not delivered.

### Responsive / behavioral variants
- **Desktop:** composer + log.
- **Mobile:** stacked.

### UX / accessibility notes
- Templates editable but preserve required legal info.

## MOD-009 — Transparency Report Builder (Admin)

### Goal
Build and publish periodic transparency reports.

### Who can access
- Platform Admin / Legal ops.

### Entry / exit
- **Entry:** admin moderation section.
- **Exit:** publish to public transparency page (`PUB-028`).

### Main UI blocks / sections
- Reporting period selector
- Metrics summary (reports received, actions, removals, counter-notices, restorations)
- Draft editor/preview
- Publish/review actions

### Primary / secondary actions
- **Primary:** Publish report.
- **Secondary:** Save draft; preview.

### Business data shown
- Period
- Aggregated metrics
- Draft status
- Publication status

### States (required)
- **Loading:** generating metrics.
- **Empty:** no data for period.
- **Error:** generation/publish failure.
- **No permission:** restricted.
- **Success:** report published.
- **Partial:** metrics loaded but publish fails.

### Responsive / behavioral variants
- **Desktop:** builder + preview.
- **Mobile:** stacked.

### UX / accessibility notes
- Clearly mark unpublished draft vs published.

## MOD-010 — Moderation Action Audit

### Goal
Provide traceability for all moderation/legal actions.

### Who can access
- Platform Admin / authorized moderators.

### Entry / exit
- **Entry:** case detail/admin audit section.
- **Exit:** case/user/release detail.

### Main UI blocks / sections
- Audit filters (actor, action, target, date)
- Audit log table/timeline
- Event detail drawer

### Primary / secondary actions
- **Primary:** Review/filter audit events.
- **Secondary:** Export (optional).

### Business data shown
- Actor
- Action
- Target
- Reason
- Timestamp
- Before/after summary (if available)

### States (required)
- **Loading:** skeleton.
- **Empty:** no events.
- **Error:** load failure.
- **No permission:** restricted.
- **Success:** rendered.
- **Partial:** missing details.

### Responsive / behavioral variants
- **Desktop:** table.
- **Mobile:** timeline.

### UX / accessibility notes
- Immutable-audit visual cue (read-only).

## Cross-interface behavior checklist (MOD)

- Unified queue supports legal/community case types.
- Release-level actions are explicit and auditable.
- SLA/correction/counter-notice timers are visible.
- Standing/strikes/expiry rules are understandable.
- User/rights-holder communications are logged.
- Desktop/mobile and dark/light variants are required in Figma.
