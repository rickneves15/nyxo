# NYXO UI Interface Details — Team Partnerships (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Team Partnerships (`PART-001` to `PART-006`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Team workspace patterns: `docs/design/ui-interface-details-team-workspace.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`PART-001...PART-006`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, list/table, filters, dialogs, toasts, permission states).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (Partnerships area)

- **Purpose:** allow two teams to collaborate with controlled visibility on specific series.
- **Domain term (glossary):** Partnership = a Serie-specific agreement between two teams granting read-only cross-team visibility of in-progress (non-draft) releases, starting from `acceptedAt`. (Full product UI may support multi-series scope management, but each scope must be explicit.)
- **Access:** Team Admin (or authorized team role) manages partnerships. Other members may have read-only visibility.
- **State model (recommended UI):** pending, active, declined, revoked/ended, expired (if applicable).
- **Feedback/audit:** request/approve/decline/revoke actions require confirmation and appear in activity/audit logs.
- **Privacy/safety:** only show minimum necessary team info before acceptance; no access to private work until partnership is active and scoped.

## PART-001 — Partnerships List

### Goal
View and manage all team partnerships.

### Who can access
- Team Admin/manage roles; members read-only.

### Entry / exit
- **Entry:** team sidebar "Partnerships".
- **Exit:** request (`PART-002`), detail (`PART-003`), inbox (`PART-004`).

### Main UI blocks / sections
- Header + "Request partnership" CTA
- Tabs/filters (Active, Pending, Incoming, Outgoing, Ended)
- Partnerships table/list (partner team, scope/series count, status, updated date)
- Row actions (view, revoke/respond)

### Primary / secondary actions
- **Primary:** Open partnership; request partnership.
- **Secondary:** Filter; respond/revoke.

### Business data shown
- Partner team identity
- Status
- Scope summary (series)
- Last update

### States (required)
- **Loading:** skeleton.
- **Empty:** no partnerships.
- **Error:** load failure.
- **No permission:** read-only.
- **Success:** list rendered.
- **Partial:** action fails.

### Responsive / behavioral variants
- **Desktop:** table.
- **Mobile:** cards.

### UX / accessibility notes
- Status badges with text.

## PART-002 — Request Partnership

### Goal
Create a partnership request to another team.

### Who can access
- Team Admin/manage roles.

### Entry / exit
- **Entry:** PART-001 CTA.
- **Exit:** PART-001/PART-003 on success.

### Main UI blocks / sections
- Target team selector/search
- Scope selector (series-specific scope)
- Permissions/visibility summary (read-only, in-progress non-draft releases)
- Message (optional)
- Send/cancel

### Primary / secondary actions
- **Primary:** Send request.
- **Secondary:** Cancel.

### Business data shown
- Target team
- Selected series scope
- Permission summary
- Optional message

### States (required)
- **Loading:** searching/sending.
- **Empty:** no team selected.
- **Error:** team not found; duplicate request; validation failure.
- **No permission:** blocked.
- **Success:** request sent.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** modal/page.
- **Mobile:** full-screen form.

### UX / accessibility notes
- Show exact access being granted before sending.

## PART-003 — Partnership Detail

### Goal
Review partnership terms, scope, and status.

### Who can access
- Team members with access (manage or read-only).

### Entry / exit
- **Entry:** PART-001.
- **Exit:** scope editor (`PART-005`), revoke (`PART-006`), series pages.

### Main UI blocks / sections
- Partnership header (partner team, status)
- Scope section (series list)
- Permissions summary
- Timeline/history
- Actions (approve/decline if pending incoming, revoke/end if active)

### Primary / secondary actions
- **Primary:** Manage scope / respond (depending status).
- **Secondary:** View series; revoke/end.

### Business data shown
- Partner team
- Status
- Scoped series
- Permission rules
- History events

### States (required)
- **Loading:** skeleton.
- **Empty:** no series scope (should be blocked by validation).
- **Error:** load/action failure.
- **No permission:** read-only.
- **Success:** details shown.
- **Partial:** history fails.

### Responsive / behavioral variants
- **Desktop:** detail + side summary.
- **Mobile:** stacked.

### UX / accessibility notes
- Emphasize read-only/non-draft visibility rule.

## PART-004 — Approve / Decline Partnership (Inbox)

### Goal
Respond to incoming partnership requests.

### Who can access
- Team Admin/manage roles.

### Entry / exit
- **Entry:** PART-001 pending incoming tab.
- **Exit:** PART-003 detail.

### Main UI blocks / sections
- Incoming request card/detail
- Requested scope and permissions
- Approve/Decline actions
- Decline reason (optional)

### Primary / secondary actions
- **Primary:** Approve or decline.
- **Secondary:** View requester team.

### Business data shown
- Requester team
- Requested series scope
- Message
- Requested date

### States (required)
- **Loading:** loading/responding.
- **Empty:** no incoming requests.
- **Error:** action failure/conflict.
- **No permission:** read-only.
- **Success:** approved/declined.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** list + detail pane.
- **Mobile:** cards.

### UX / accessibility notes
- Approval confirmation shows effective access start (`acceptedAt` concept).

## PART-005 — Partnership Series Scope

### Goal
Define which series are included in the partnership.

### Who can access
- Team Admin/manage roles.

### Entry / exit
- **Entry:** PART-002/PART-003.
- **Exit:** save back to detail.

### Main UI blocks / sections
- Series selector/search
- Selected series list
- Access rule summary
- Save/cancel

### Primary / secondary actions
- **Primary:** Save scope.
- **Secondary:** Add/remove series.

### Business data shown
- Series titles/covers
- Scope count
- Permission constraints

### States (required)
- **Loading:** loading/saving.
- **Empty:** no series selected.
- **Error:** save failure.
- **No permission:** read-only.
- **Success:** scope saved.
- **Partial:** some series unavailable.

### Responsive / behavioral variants
- **Desktop:** picker + selected list.
- **Mobile:** sheet/list.

### UX / accessibility notes
- Require at least one series (recommended).

## PART-006 — Revoke / End Partnership

### Goal
End an active partnership safely.

### Who can access
- Team Admin/manage roles.

### Entry / exit
- **Entry:** PART-003 action.
- **Exit:** PART-003/PART-001 with ended status.

### Main UI blocks / sections
- Destructive confirmation dialog
- Impact summary (cross-team visibility removed)
- Optional reason
- Confirm/cancel

### Primary / secondary actions
- **Primary:** Revoke/end partnership.
- **Secondary:** Cancel.

### Business data shown
- Partner team
- Scope affected
- End impact

### States (required)
- **Loading:** submitting.
- **Empty:** N/A.
- **Error:** action failure.
- **No permission:** blocked.
- **Success:** partnership ended.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** modal.

### UX / accessibility notes
- Explicit destructive confirmation.

## Cross-interface behavior checklist (PART)

- Scope is series-specific and explicit.
- Read-only, in-progress non-draft visibility rule is visible.
- Approve/revoke actions require confirmation and audit visibility.
- No private access before active acceptance.
- Desktop/mobile and dark/light variants are required in Figma.
