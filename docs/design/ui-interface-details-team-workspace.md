# NYXO UI Interface Details — Team Workspace (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Team Workspace (`TEAM-001` to `TEAM-010`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Auth/account patterns: `docs/design/ui-interface-details-auth-account.md`
- Scanlator/invite patterns: `docs/design/ui-interface-details-scanlator-invites.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`TEAM-001...TEAM-010`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, lists/tables, filters, dialogs, toasts, banners, uploader).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (Team Workspace area)

- **Purpose:** enable scanlation teams to organize people, roles, series responsibilities, and operational settings.
- **Domain terms:** Team, Team Member, Team Admin, Project Leader (series-scoped role via assignment), Team isolation, Partnership. A Project Leader is scoped to a specific Serie within a team (not a team-wide membership role).
- **Access:** authenticated scanlator/team members. Visibility and actions vary by team role and assignments.
- **Context:** uses active team context (`AUTH-017`). All team screens must clearly show current team.
- **Permissions:** Team Admin manages team settings/members/roles/partnerships; Project Leader permissions are scoped by series assignment (detailed in production/catalog screens). UI must show permission-limited states.
- **Auditability:** member/role/assignment/settings changes should produce visible success feedback and be reflected in activity/audit views.
- **Responsive:** desktop workspace with sidebar + content; mobile stacked with action sheets/drawers.

## TEAM-001 — Team Dashboard

### Goal
Provide an operational overview of team work and quick access to key actions.

### Who can access
- Team members (all team roles). Content/widgets vary by role.

### Entry / exit
- **Entry:** team context switch (`AUTH-017`), post-invite acceptance, workspace nav "Dashboard".
- **Exit:** releases, QA queue, members, settings, catalog, partnerships, notifications.

### Main UI blocks / sections
- Team header (name/avatar, context switcher)
- KPI/summary cards (active releases, pending QA, overdue tasks, recent publications) **Recommended**
- "My assignments" / "Needs attention" queue
- Recent activity feed
- Quick actions (create release, invite member, manage series)
- Active releases list preview

### Primary / secondary actions
- **Primary:** Open release/task needing action.
- **Secondary:** Create release; invite member; go to team settings.

### Business data shown
- Team identity
- Counts by status (releases/tasks/QA)
- Assigned work for current user
- Recent team activity

### States (required)
- **Loading:** dashboard skeleton widgets.
- **Empty:** new team empty state with setup checklist/CTAs.
- **Error:** widget-level errors with retry; page still usable.
- **No permission:** restricted widgets hidden.
- **Success:** normal dashboard.
- **Partial:** some widgets fail.

### Responsive / behavioral variants
- **Desktop:** multi-column widget layout.
- **Mobile:** stacked cards.

### UX / accessibility notes
- Widgets should have clear headings and "View all" links.
- KPI cards must include labels, not numbers alone.

## TEAM-002 — Create Team

### Goal
Create a new team workspace.

### Who can access
- Authenticated approved scanlator (or eligible user per product rule).

### Entry / exit
- **Entry:** SCAN-001/003, no-team state, team switcher.
- **Exit:** team dashboard (`TEAM-001`) on success.

### Main UI blocks / sections
- Form: team name, slug/handle (optional), description, avatar/logo upload
- Visibility/contact defaults (optional)
- Submit/cancel actions

### Primary / secondary actions
- **Primary:** Create team.
- **Secondary:** Upload logo; cancel.

### Business data shown
- Team name/slug
- Logo preview
- Validation rules

### States (required)
- **Loading:** submitting.
- **Empty:** new form.
- **Error:** name/slug taken; validation; upload failure.
- **No permission:** not eligible to create team.
- **Success:** team created; context switched.
- **Partial:** team created but logo upload fails.

### Responsive / behavioral variants
- **Desktop/mobile:** centered form.

### UX / accessibility notes
- Slug availability feedback inline.
- Explain ownership/admin role after creation.

## TEAM-003 — Team Settings

### Goal
Manage team profile and operational settings.

### Who can access
- Team Admin (full); other roles read-only or no access depending on setting.

### Entry / exit
- **Entry:** team dashboard/sidebar "Settings".
- **Exit:** save/back.

### Main UI blocks / sections
- Team profile (name, logo, description, links)
- Defaults (language/timezone/workflow defaults) **Recommended**
- Danger zone (archive/delete/transfer ownership) **Recommended/future-capable**
- Save actions

### Primary / secondary actions
- **Primary:** Save settings.
- **Secondary:** Upload/remove logo; cancel.

### Business data shown
- Team metadata
- Team links
- Settings values

### States (required)
- **Loading:** loading/saving.
- **Empty:** optional fields empty.
- **Error:** validation/save failure.
- **No permission:** read-only view or 403.
- **Success:** saved toast.
- **Partial:** some sections fail.

### Responsive / behavioral variants
- **Desktop:** sectioned form.
- **Mobile:** stacked sections.

### UX / accessibility notes
- Destructive actions separated in danger zone.

## TEAM-004 — Team Members

### Goal
List and manage team members.

### Who can access
- Team Admin (manage); members may have read-only view.

### Entry / exit
- **Entry:** team sidebar "Members".
- **Exit:** invite member (`TEAM-005`), member detail drawer, role/assignment screens.

### Main UI blocks / sections
- Header + invite CTA
- Search/filter (role, status, series)
- Members table/list (avatar, name, role, series assignments, status, last active)
- Row actions (change role, assign series, remove)
- Pending invites section

### Primary / secondary actions
- **Primary:** Invite member.
- **Secondary:** Edit role; remove; view assignments.

### Business data shown
- Member identity
- Team role
- Assignment summary
- Invite status

### States (required)
- **Loading:** table skeleton.
- **Empty:** only owner/admin; invite CTA.
- **Error:** load/action failure.
- **No permission:** actions hidden; read-only.
- **Success:** member updated/removed.
- **Partial:** invite list fails but members load.

### Responsive / behavioral variants
- **Desktop:** table.
- **Mobile:** cards with action menu.

### UX / accessibility notes
- Removal requires confirmation.
- Show role badges clearly.

## TEAM-005 — Invite Member

### Goal
Invite a user to join the team.

### Who can access
- Team Admin.

### Entry / exit
- **Entry:** TEAM-004 invite CTA.
- **Exit:** back to members list with success toast.

### Main UI blocks / sections
- Invite form (email/username)
- Role selector
- Optional series scope / Project Leader assignment (if applicable)
- Optional message
- Expiration (recommended)
- Send/cancel actions

### Primary / secondary actions
- **Primary:** Send invite.
- **Secondary:** Cancel; add another.

### Business data shown
- Invitee identifier
- Selected role/scope
- Expiration

### States (required)
- **Loading:** sending.
- **Empty:** new form.
- **Error:** user not found; already member; invalid email; permission denied.
- **No permission:** hidden/403.
- **Success:** invite sent.
- **Partial:** bulk invites partial failure.

### Responsive / behavioral variants
- **Desktop:** modal or page form.
- **Mobile:** full-screen form/sheet.

### UX / accessibility notes
- Clarify what access the role grants.

## TEAM-006 — Team Roles and Permissions

### Goal
Define and understand team access rules.

### Who can access
- Team Admin (manage); others read-only.

### Entry / exit
- **Entry:** team settings/members area.
- **Exit:** save/back.

### Main UI blocks / sections
- Role list (Team Admin, Member, etc.)
- Permissions matrix by domain (catalog, production, QA, publishing, settings, members)
- Project Leader note (series-scoped, managed in TEAM-007)
- Save/reset actions

### Primary / secondary actions
- **Primary:** Save permission changes.
- **Secondary:** Reset defaults.

### Business data shown
- Roles
- Permission grants
- Scope notes (team-wide vs series-scoped)

### States (required)
- **Loading:** loading/saving.
- **Empty:** N/A.
- **Error:** save conflict.
- **No permission:** read-only.
- **Success:** saved.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** matrix table.
- **Mobile:** role-by-role accordion.

### UX / accessibility notes
- Matrix must be readable and keyboard navigable.
- Use checkmarks plus text labels.

## TEAM-007 — Series Assignments (Project Leader)

### Goal
Assign series-scoped responsibilities, including Project Leader.

### Who can access
- Team Admin.

### Entry / exit
- **Entry:** members page, series management.
- **Exit:** back to members/series.

### Main UI blocks / sections
- Assignment list by series or by member
- Add assignment form (member + series + role/scope)
- Existing assignments table
- Remove/edit actions

### Primary / secondary actions
- **Primary:** Add assignment.
- **Secondary:** Remove/edit assignment; filter by series/member.

### Business data shown
- Member identity
- Series
- Scoped role (Project Leader / other scoped roles if used)
- Assignment timestamps

### States (required)
- **Loading:** loading/saving.
- **Empty:** no assignments.
- **Error:** duplicate/conflict/save failure.
- **No permission:** 403/read-only.
- **Success:** assignment added/removed.
- **Partial:** list refresh fails after save.

### Responsive / behavioral variants
- **Desktop:** table + side form.
- **Mobile:** stacked cards + sheet form.

### UX / accessibility notes
- Make series scope explicit ("Applies only to selected series").

## TEAM-008 — Internal Work Groups (Optional)

### Goal
Organize members into internal groups if the team uses them.

### Who can access
- Team Admin; members read-only.

### Entry / exit
- **Entry:** team settings/members advanced section.
- **Exit:** members/team dashboard.

### Main UI blocks / sections
- Groups list
- Create/edit group modal
- Group members assignment

### Primary / secondary actions
- **Primary:** Create group.
- **Secondary:** Edit/delete/add members.

### Business data shown
- Group name
- Member count
- Assigned members

### States (required)
- **Loading:** loading.
- **Empty:** no groups.
- **Error:** save failure.
- **No permission:** read-only.
- **Success:** group saved.
- **Partial:** member assignment partial failure.

### Responsive / behavioral variants
- **Desktop/mobile:** list + modal.

### UX / accessibility notes
- Mark as optional feature in UI copy if disabled.

## TEAM-009 — Team Activity / Audit

### Goal
Show a trace of important team actions.

### Who can access
- Team Admin; optionally Project Leaders with scoped visibility.

### Entry / exit
- **Entry:** dashboard/settings sidebar.
- **Exit:** related entity (release, member, series).

### Main UI blocks / sections
- Filters (actor, action type, date range, entity)
- Activity timeline/table
- Event detail drawer

### Primary / secondary actions
- **Primary:** Filter/review events.
- **Secondary:** Open related entity; export (optional).

### Business data shown
- Actor
- Action
- Entity/target
- Timestamp
- Metadata summary

### States (required)
- **Loading:** skeleton list.
- **Empty:** no activity.
- **Error:** load failure.
- **No permission:** restricted.
- **Success:** events displayed.
- **Partial:** details fail.

### Responsive / behavioral variants
- **Desktop:** table/timeline split.
- **Mobile:** stacked timeline.

### UX / accessibility notes
- Timestamps clear (absolute + relative optional).

## TEAM-010 — Team Notification Settings

### Goal
Configure team-level operational notification rules.

### Who can access
- Team Admin.

### Entry / exit
- **Entry:** team settings.
- **Exit:** save/back.

### Main UI blocks / sections
- Event categories (assignments, QA, publish, mentions, partnership, billing)
- Channel settings (in-app/email/push where supported)
- Recipient rules/roles (recommended)
- Save actions

### Primary / secondary actions
- **Primary:** Save settings.
- **Secondary:** Reset defaults.

### Business data shown
- Event types
- Channels
- Recipients/role rules

### States (required)
- **Loading:** loading/saving.
- **Empty:** defaults not configured.
- **Error:** save failure.
- **No permission:** read-only/hidden.
- **Success:** saved.
- **Partial:** partial save failure.

### Responsive / behavioral variants
- **Desktop:** matrix.
- **Mobile:** grouped cards.

### UX / accessibility notes
- Group by workflow domain.

## Cross-interface behavior checklist (TEAM)

- Current team context always visible.
- Role and series-scope distinctions are explicit (Team Admin vs Project Leader assignment).
- Invite/role/removal actions have confirmations and feedback.
- Permission-limited views are clear and safe.
- Desktop/mobile and dark/light variants are required in Figma.
