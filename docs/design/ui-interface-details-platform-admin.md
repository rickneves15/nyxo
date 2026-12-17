# NYXO UI Interface Details — Platform Admin (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Platform Admin (`ADM-001` to `ADM-012`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Catalog/moderation/team patterns: `docs/design/ui-interface-details-catalog-operations.md`, `docs/design/ui-interface-details-moderation-trust-safety.md`, `docs/design/ui-interface-details-team-workspace.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`ADM-001...ADM-012`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, table, filters, dialogs, toasts, audit/log UI).

## Global notes (Platform Admin area)

- **Purpose:** operate and govern the full NYXO platform.
- **Access:** Platform Admin only (or narrowly delegated roles where explicitly designed). Community Moderator has no access except moderation-specific surfaces (not general admin).
- **Safety:** destructive actions require confirmation and audit logging.
- **Scope:** users, applications, teams, global catalog visibility, moderation oversight, settings, feature flags, logs, integrations, jobs/health.

## ADM-001 — Admin Dashboard
### Goal
Give admins a real-time operational overview.
### Who can access
- Platform Admin.
### Entry / exit
- Entry: admin shell home. Exit: any admin module.
### Main UI blocks / sections
- KPI cards (users, active teams, pending scanlator apps, open cases, publish errors)
- Queues (applications, reports, failed jobs)
- System health summary
- Recent audit/activity
### Primary / secondary actions
- Primary: open queue/item.
- Secondary: refresh; filter time range.
### Business data shown
- Operational counts, alerts, queue items, health status.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop widget grid; mobile stacked cards.
### UX / accessibility notes
- KPIs labeled; alerts not color-only.

## ADM-002 — User Management
### Goal
Search and manage user accounts.
### Who can access
- Platform Admin.
### Entry / exit
- Entry: admin sidebar Users. Exit: user detail (`ADM-003`).
### Main UI blocks / sections
- Search/filters (role, status, created date)
- Users table (name, email masked/role-safe, role, status, created, last active)
- Row actions (view, suspend/ban/reactivate, reset)
### Primary / secondary actions
- Primary: open user detail.
- Secondary: filter, suspend/reactivate.
### Business data shown
- User identity, role, account status.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop table; mobile cards.
### UX / accessibility notes
- Sensitive actions require confirmation.

## ADM-003 — User Detail (Admin)
### Goal
Provide a 360° admin view of a user.
### Who can access
- Platform Admin.
### Entry / exit
- Entry: ADM-002. Exit: related team/case/session actions.
### Main UI blocks / sections
- Profile summary and account status
- Roles/permissions
- Team memberships
- Standing/strikes summary (`MOD-004` reference)
- Sessions/security actions
- Admin action history
### Primary / secondary actions
- Primary: take admin action (suspend/reactivate/reset).
- Secondary: open related records.
### Business data shown
- User profile, status, teams, standing, sessions.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop tabs; mobile stacked.
### UX / accessibility notes
- Mask sensitive data.

## ADM-004 — Scanlator Application Management
### Goal
Review and decide scanlator applications.
### Who can access
- Platform Admin.
### Entry / exit
- Entry: dashboard/admin sidebar. Exit: application decision recorded.
### Main UI blocks / sections
- Applications queue
- Application detail panel (experience, languages, roles, portfolio links)
- Decision actions (approve/reject) with reason
- History
### Primary / secondary actions
- Primary: approve/reject.
- Secondary: filter; request more info (future-capable).
### Business data shown
- Applicant info, application content, status, decision reason.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop list+detail; mobile stacked.
### UX / accessibility notes
- Rejection reason required.

## ADM-005 — Team Management
### Goal
Administer teams across platform.
### Who can access
- Platform Admin.
### Entry / exit
- Entry: admin sidebar Teams. Exit: team detail/actions.
### Main UI blocks / sections
- Teams table (name, owner/admin, members count, status, created)
- Filters/search
- Actions (view, suspend/reactivate, transfer ownership support)
### Primary / secondary actions
- Primary: open team.
- Secondary: manage status.
### Business data shown
- Team identity, status, ownership, member counts.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop table; mobile cards.
### UX / accessibility notes
- Ownership transfer actions need strong confirmation.

## ADM-006 — Global Series/Chapter Management
### Goal
Perform global editorial/catalog operations.
### Who can access
- Platform Admin / catalog admin role.
### Entry / exit
- Entry: admin sidebar Catalog. Exit: CAT screens/detail.
### Main UI blocks / sections
- Global catalog list
- Visibility controls (`isPublic` / public-private)
- Duplicate/merge tools (future-capable)
- Metadata edit links
### Primary / secondary actions
- Primary: edit/review series.
- Secondary: publish/unpublish visibility; merge/flag duplicate.
### Business data shown
- Series/chapter metadata, visibility, ownership/operational flags.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop table/detail; mobile cards.
### UX / accessibility notes
- Public visibility change confirmation required.

## ADM-007 — Reports Management (Admin View)
### Goal
Oversee moderation/legal queues and escalations.
### Who can access
- Platform Admin (and moderation roles as scoped).
### Entry / exit
- Entry: admin dashboard/sidebar. Exit: MOD-002 case detail.
### Main UI blocks / sections
- Cross-queue overview
- SLA/escalation metrics
- Assignment controls
- Link to case queue/detail
### Primary / secondary actions
- Primary: open/escalate case.
- Secondary: assign/reprioritize.
### Business data shown
- Case counts, SLA, assignees, categories.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop dashboard/table; mobile cards.
### UX / accessibility notes
- Escalation state clear.

## ADM-008 — Platform Settings
### Goal
Manage global platform configuration.
### Who can access
- Platform Admin.
### Entry / exit
- Entry: admin settings. Exit: save.
### Main UI blocks / sections
- General settings (locales, defaults)
- Limits/policies toggles (high-level)
- Maintenance mode controls
- Save/history
### Primary / secondary actions
- Primary: save settings.
- Secondary: reset/cancel.
### Business data shown
- Setting keys/values, maintenance state.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop sectioned form; mobile stacked.
### UX / accessibility notes
- Dangerous toggles (maintenance) require confirmation.

## ADM-009 — Feature Flags / Rollout
### Goal
Control feature availability and rollout.
### Who can access
- Platform Admin.
### Entry / exit
- Entry: admin settings. Exit: audit/history.
### Main UI blocks / sections
- Flags list (name, description, status, rollout scope)
- Toggle/rollout controls
- Environment/scope selectors
- Change history
### Primary / secondary actions
- Primary: enable/disable/rollout.
- Secondary: view history.
### Business data shown
- Flag status, scope, updated by/time.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop table; mobile cards.
### UX / accessibility notes
- Show blast radius/scope before applying.

## ADM-010 — Global Logs / Audit
### Goal
Investigate platform events and actions.
### Who can access
- Platform Admin.
### Entry / exit
- Entry: admin sidebar Logs/Audit. Exit: related entity.
### Main UI blocks / sections
- Filters (actor, action, entity, severity, date)
- Log/audit table
- Event detail drawer
- Export (optional)
### Primary / secondary actions
- Primary: filter/review.
- Secondary: export/open entity.
### Business data shown
- Event metadata, actor, target, timestamps.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop table; mobile list.
### UX / accessibility notes
- Read-only audit indicators.

## ADM-011 — Integrations / Webhooks
### Goal
Configure external integrations and webhooks.
### Who can access
- Platform Admin.
### Entry / exit
- Entry: admin integrations. Exit: test/log details.
### Main UI blocks / sections
- Integrations list
- Webhook endpoint config (URL, events, secret)
- Test delivery action
- Delivery logs/retries
### Primary / secondary actions
- Primary: save endpoint.
- Secondary: test/retry/disable.
### Business data shown
- Endpoint config, event subscriptions, delivery status.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop table+form; mobile stacked.
### UX / accessibility notes
- Secret fields masked with reveal control.

## ADM-012 — Queue / Jobs / Storage Health
### Goal
Monitor technical operational health.

### Who can access
- Platform Admin.
### Entry / exit
- Entry: admin dashboard/ops. Exit: logs/job detail.
### Main UI blocks / sections
- Queue/job status cards
- Failed jobs table with retry
- Storage/asset pipeline health
- Alerts
### Primary / secondary actions
- Primary: inspect/retry failed job.
- Secondary: refresh/filter.
### Business data shown
- Job states, errors, queue depth, storage health.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop cards+table; mobile stacked.
### UX / accessibility notes
- Retry actions confirmed when impactful.

## Cross-interface behavior checklist (ADM)

- Admin-only access and clear permission boundaries.
- Sensitive actions audited and confirmed.
- Tables use standard list/filter patterns (`GLOB-019/020`).
- Desktop/mobile and dark/light variants are required in Figma.
