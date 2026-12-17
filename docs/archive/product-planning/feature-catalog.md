# NYXO — Feature Catalog (Final Version)

**Status:** Draft
**Last updated:** 2026-12-17

## Purpose

Complete feature catalog for the full NYXO product scope, mapped to UI areas and major dependencies.

## Feature map by domain

| Domain | Features (full scope) | Primary UI IDs | Key dependencies |
|---|---|---|---|
| Public discovery | Home sections, search, filters, rankings, latest updates, series/chapter pages, group/team public pages, SEO/share surfaces | `PUB-001..PUB-021` | Catalog, search index, publication visibility |
| Public trust/content pages | About, contact, pricing, help, terms, privacy, DMCA policy, content policy, transparency report | `PUB-022..PUB-030`, `MOD-009` | CMS/content management, legal ops data |
| Auth/account | Signup/login/reset/verify, onboarding, profile, settings, security/sessions, privacy/data requests, deletion | `AUTH-001..AUTH-017` | Auth provider/session store, email service |
| Reader experience | Reader modes (page/long strip), navigation, settings, resume, chapter states, comments/report entry | `READ-001..READ-012`, `PUB-010` | Publication/assets, reader prefs, history |
| Library/following | History, following feed, library statuses, favorites, custom lists, series actions | `LIB-001..LIB-010` | User profile, series catalog, notifications |
| Scanlator onboarding | Scanlator application, team invites, acceptance, team creation/join | `SCAN-001..SCAN-006` | Auth/users, admin approvals, team membership |
| Team workspace | Team dashboard, members, roles, series assignment, team settings, team profile | `TEAM-001..TEAM-010` | RBAC, team/project permissions |
| Catalog operations | Series/chapter CRUD, metadata/taxonomy, relations, covers, import/review, duplicate/merge | `CAT-001..CAT-010` | DB/search, media storage, admin permissions |
| Production | Release creation, board/list, task details, assets upload/preview/versioning, comments, activity | `PROD-001..PROD-015` | Workflow engine, storage, notifications |
| QA/review/correction | QA queue, review/annotation, approve/reject, compare versions, readiness checks | `QA-001..QA-010` | Workflow engine, asset versions, audit log |
| Publishing | Publish/schedule, visibility/access, chapter status mgmt, unpublish/takedown, history | `PUBL-001..PUBL-008` | QA gate, scheduler/jobs, permissions |
| Partnerships | Partner pages, admin management, requests, claims, series links | `PART-001..PART-006` | Admin tooling, legal/moderation linkage |
| Moderation/legal ops | Reports queue/case, actions, standing/strikes, counter-notice, timers, legal block/removal, comms, audit, transparency builder | `MOD-001..MOD-010`, `PUB-009`, `PUB-026` | Policy engine, audit logs, notifications |
| Platform admin | Dashboard, users/apps/teams mgmt, catalog oversight, settings, flags, logs, integrations, jobs/health | `ADM-001..ADM-012` | RBAC, observability, feature flags |
| Billing/monetization | Plans, checkout, team subscription/seats, invoices/payments/methods, reader premium, early access, failures | `BILL-001..BILL-010`, `PUB-022` | Stripe/payments, entitlements, auth |
| Notifications | Inbox/context, user prefs, team prefs, system announcements | `NOTIF-001..NOTIF-005`, `GLOB-005/007` | Event bus, templates, delivery providers |
| AI assist | AI panel, OCR, translation suggestion, AI history, AI settings | `AI-001..AI-005` | AI providers, quotas/limits, permissions |
| Global/system | Shells, search palette, toasts/banners/dialogs, uploader, error/maintenance/offline/session-expired | `GLOB-001..GLOB-020` | Shared UI system, observability |

## Cross-cutting feature capabilities

### Permissions and access control
- Role-based and context-based access (global role + team role + series-scoped assignment).
- Public/private/restricted content access checks.
- Admin/moderation scoped actions and audit trails.

### Workflow and state management
- Release lifecycle and workflow-stage transitions.
- QA approval/rejection/correction loop.
- Publication/scheduling/access-window states.
- Moderation case states and SLA timers.

### Content/media management
- Asset uploads, validation, previews, versioning.
- Cover/artwork management.
- Safe public rendering of published assets only.

### Search/discovery
- Full-text search (series/chapter/team) and faceted filtering.
- Ranking/trending/popular sections (configurable logic).

### Auditability and compliance
- Immutable audit events for sensitive actions.
- Case timeline for moderation/legal actions.
- Transparency reporting aggregates.

## Feature dependencies (high-level)

- **Auth/RBAC** is prerequisite for team workspace, admin, billing management, moderation actions.
- **Catalog + production + QA** are prerequisites for publishing.
- **Publishing + entitlements** are prerequisites for reader access windows/premium.
- **Event/logging infrastructure** is prerequisite for notifications, audit, and operational monitoring.
- **Billing provider integration** is prerequisite for paid plans/seat changes/invoices.

## UI design coverage

- Layer 1 inventory: 178 interfaces (`GLOB/PUB/AUTH/READ/LIB/SCAN/TEAM/CAT/PROD/QA/PUBL/PART/MOD/ADM/BILL/NOTIF/AI`) documented.
- Layer 2 detailing: 178/178 interfaces detailed in `docs/design/ui-interface-details-*.md`.
- This catalog is feature-complete at planning level; implementation specs should be created per feature/module before coding.
