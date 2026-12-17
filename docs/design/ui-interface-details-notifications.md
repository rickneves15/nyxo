# NYXO UI Interface Details — Notifications (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Notifications (`NOTIF-001` to `NOTIF-005`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Auth/account preferences: `docs/design/ui-interface-details-auth-account.md`
- Team workspace context: `docs/design/ui-interface-details-team-workspace.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`NOTIF-001` to `NOTIF-005`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, topbar, notification drawer, banners, toasts, empty/error states, dialogs).

## Global notes (Notifications area)

- **Purpose:** keep readers and team members informed about relevant events (new chapters, follows, invites, workflow actions, moderation/billing/system notices) with user control.
- **Channels (product-level):** in-app required; email/push as optional delivery channels in settings (actual delivery implementation is out of scope for Figma UI, but preferences/feedback states must exist).
- **Actors:** Reader/User (personal notifications), Team Admin/Project Leader/Team Member (team operational notifications), Platform Admin (system announcements).
- **Principles:** relevance, low noise, clear action target, read-state clarity, privacy-safe content previews.
- **Deep links:** notifications should open a valid target (chapter, release, case, invite, invoice, etc.) or a safe fallback when target is unavailable.

## NOTIF-001 — Notifications Inbox (Page)

### Goal
Let users view and manage all their notifications in one place.

### Who can access
- Authenticated users (all roles with in-app notifications).

### Entry / exit
- **Entry:** topbar bell (`GLOB-003`), notification drawer “View all” (`GLOB-005`), direct route.
- **Exit:** notification target (`NOTIF-002` deep link), notification preferences (`NOTIF-003`), account settings.

### Main UI blocks / sections
- Page header (title, unread count)
- Filters/tabs (All, Unread, Mentions/Assignments, System) **Recommended**
- Bulk actions (mark all as read, mark selected as read)
- Notification list grouped by time (Today, Earlier) **Recommended**
- Notification row/card (icon/type, title, short context, timestamp, read/unread indicator, target link)
- Pagination / load more

### Primary / secondary actions
- **Primary:** Open notification target.
- **Secondary:** Mark as read/unread; mark all as read; filter; open settings.

### Business data shown
- Notification type/category
- Message summary
- Related entity (series/chapter/release/team/case/invoice) as safe label
- Timestamp
- Read/unread state

### States (required)
- **Loading:** list skeleton rows.
- **Empty:** no notifications / no unread notifications (with filter-specific empty copy).
- **Error:** list load failure with retry.
- **No permission:** not applicable for own inbox; protected targets handled on open.
- **Success:** list rendered; read-state updates.
- **Partial:** mark-all/read action partially fails (toast + preserved state).

### Responsive / behavioral variants
- **Desktop:** list with optional right-side preview/context panel (optional) or direct navigation.
- **Mobile:** single-column list with compact rows.
- **Dark/light:** unread indicator visible in both.

### UX / accessibility notes
- Unread state must not rely on color alone (dot + bold/label).
- Rows are fully keyboard-focusable; bulk actions have clear labels.
- Timestamps use readable relative + absolute tooltip/title (recommended).

## NOTIF-002 — Notification Detail / Context

### Goal
Provide enough context for a notification and safely route the user to the right destination.

### Who can access
- Authenticated notification owner.

### Entry / exit
- **Entry:** inbox row (`NOTIF-001`), drawer (`GLOB-005`), push/email deep link.
- **Exit:** target screen (release, chapter, invite, moderation case, billing page, etc.) or safe fallback.

### Main UI blocks / sections
- Context header (type, time, read state)
- Message body (full context text)
- Related entity summary card (series/chapter/team/case/invoice)
- Primary CTA to destination
- Secondary actions (mark unread, delete/hide if supported later; optional)

### Primary / secondary actions
- **Primary:** Go to target.
- **Secondary:** Back to inbox; mark as read/unread.

### Business data shown
- Full notification message
- Event metadata (actor/system source where safe)
- Target entity label and status
- Deep-link availability/expiry state

### States (required)
- **Loading:** context skeleton while resolving target.
- **Empty:** not applicable (notification exists or not found).
- **Error:** notification load failure.
- **No permission:** target exists but user lacks access (show safe explanation + fallback CTA).
- **Success:** context shown and target link available.
- **Partial:** notification loads but target is unavailable/expired/deleted (safe fallback message).

### Responsive / behavioral variants
- **Desktop:** can appear as side panel or dedicated page.
- **Mobile:** dedicated page/stacked view.
- **Deep-link fallback:** if target removed, route to inbox/listing with explanatory banner.

### UX / accessibility notes
- Fallback copy must be neutral and privacy-safe (“This content is no longer available or you don’t have access”).
- Primary CTA clearly names destination (“Open chapter”, “View invite”).

## NOTIF-003 — Notification Preferences (User)

### Goal
Let users control which notifications they receive and on which channels.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** account settings (`AUTH-015`), inbox/settings link (`NOTIF-001`).
- **Exit:** back to settings/inbox.

### Main UI blocks / sections
- Header and intro (how notifications work)
- Channel columns/toggles (In-app, Email, Push optional)
- Event groups (Reading/Following, Account/Security, Team/Workflow, Billing, Moderation/System)
- Per-event rows with toggle matrix
- Digest/frequency selector (optional/recommended)
- Save/reset actions

### Primary / secondary actions
- **Primary:** Save preferences.
- **Secondary:** Reset to defaults; disable non-critical category.

### Business data shown
- Event categories and descriptions
- Channel availability
- Current preference values
- Last saved timestamp (optional)

### States (required)
- **Loading:** preferences skeleton.
- **Empty:** not applicable; defaults shown.
- **Error:** load/save failure with inline + toast.
- **No permission:** channel unavailable (e.g., push not supported) shown disabled with reason.
- **Success:** preferences saved confirmation.
- **Partial:** some channels unavailable on device/browser; others save.

### Responsive / behavioral variants
- **Desktop:** matrix/table layout.
- **Mobile:** accordion groups with per-event toggle rows.
- **Dark/light:** toggle/focus states clear.

### UX / accessibility notes
- Security-critical notifications (e.g., password/session changes) may be locked on and labeled as required.
- Group descriptions should be plain language.
- Save bar appears on changes (dirty state).

## NOTIF-004 — Notification Preferences (Team)

### Goal
Let team admins configure operational notification routing for team events.

### Who can access
- Team Admin (primary), Project Leader for project-scoped alerts where allowed (**Recommended** read/manage subset).

### Entry / exit
- **Entry:** team settings/workspace (`TEAM-003`/`TEAM-008`), team notifications link.
- **Exit:** team settings.

### Main UI blocks / sections
- Team context selector (current team)
- Event groups (Invites/Members, Assignments, QA/Review, Publishing, Billing, Moderation/Claims)
- Recipient rules (roles/users/channels) **Recommended simple role-based first**
- Toggle matrix (in-app/email)
- Quiet hours / digest (optional/future-capable)
- Save/reset actions

### Primary / secondary actions
- **Primary:** Save team notification settings.
- **Secondary:** Reset defaults; send test notification (optional).

### Business data shown
- Team event types
- Recipient roles/users
- Channel configuration
- Current values

### States (required)
- **Loading:** skeleton.
- **Empty:** no configurable recipients/events (rare) with guidance.
- **Error:** load/save failure.
- **No permission:** read-only view or access denied depending on role.
- **Success:** settings saved.
- **Partial:** some event settings fail to save; show per-section error.

### Responsive / behavioral variants
- **Desktop:** table/matrix.
- **Mobile:** stacked grouped cards.
- **Multi-team users:** team selector required.

### UX / accessibility notes
- Clearly distinguish personal preferences (`NOTIF-003`) from team routing (`NOTIF-004`).
- Destructive/noisy changes (e.g., disable publish failure alerts) require confirmation or warning.

## NOTIF-005 — System Announcements Center

### Goal
Show platform-wide announcements and important system messages.

### Who can access
- All authenticated users; some public announcements may also appear on public shell (`GLOB-007`) depending on type.

### Entry / exit
- **Entry:** system banner “View details”, inbox filter, admin-published announcement link.
- **Exit:** related action page (maintenance page, settings, blog/help page) or back to inbox.

### Main UI blocks / sections
- Announcements list (title, severity/type, date, read state)
- Announcement detail panel/page
- Priority/severity badge (info/warning/critical)
- Affected area/time window (maintenance/incident)
- Related CTA (learn more, view status, review settings)

### Primary / secondary actions
- **Primary:** Open announcement detail / related CTA.
- **Secondary:** Mark as read; dismiss (only when allowed).

### Business data shown
- Announcement title/body
- Severity/type
- Publish/effective time window
- Read/dismissed state
- Related link

### States (required)
- **Loading:** list/detail skeleton.
- **Empty:** no active announcements.
- **Error:** load failure.
- **No permission:** not applicable for public/allowed announcements; admin authoring is separate.
- **Success:** announcement rendered.
- **Partial:** list loads but detail fails.

### Responsive / behavioral variants
- **Desktop:** list + detail split (recommended) or list to page.
- **Mobile:** list then detail page.
- **Dark/light:** severity badges maintain contrast.

### UX / accessibility notes
- Critical announcements should also be surfaced as `GLOB-007` banners when active.
- Dismissal must not hide mandatory critical notices.

## Cross-interface behavior checklist (NOTIF)

- In-app inbox (`NOTIF-001`) and drawer (`GLOB-005`) stay visually consistent.
- Every notification has a clear target or safe fallback.
- Read/unread state is visible without color-only cues.
- Personal (`NOTIF-003`) vs team (`NOTIF-004`) preferences are clearly separated.
- Critical system announcements are surfaced consistently (`NOTIF-005` + `GLOB-007`).
- Desktop/mobile and dark/light variants are required in Figma.
