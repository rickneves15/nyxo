# NYXO — Product Documentation

- **Status:** Active planning baseline
- **Last updated:** 2026-12-17
- **Scope:** Complete NYXO product

## Purpose

This is the canonical product and engineering documentation for NYXO. It consolidates product scope, requirements, feature catalog, architecture, domain/data model, testing, infrastructure/DevOps, security/privacy/compliance, improvements, and UI traceability.

## Source of truth

- Record product decisions, domain terminology, and execution criteria in this document. GitHub issues track work against this baseline.
- [UI foundations](design/ui-design-foundations.md) and the [UI inventory](design/ui-interface-inventory.md) are design references. The inventory lists 196 interfaces; 178 have detailed briefs.
- [ADRs](adr/) record architectural rationale. [Archived documentation](archive/) preserves historical evidence and earlier specifications.

## Contents

- [Product requirements](#product-requirements) and [feature catalog](#feature-catalog)
- [Architecture](#architecture) and [domain and data model](#domain-and-data-model)
- [Testing strategy](#testing-strategy) and [infrastructure and DevOps](#infrastructure-and-devops)
- [Security, privacy, and compliance](#security-privacy-and-compliance)
- [Delivery milestones and operating gates](#delivery-milestones-and-operating-gates) and [improvements](#improvements-and-evolution-backlog)
- [UI traceability](#ui-traceability) and [work tracking](#work-tracking)

## Product summary

NYXO is a web platform for manga/manhwa/webtoon scanlation operations and reading. It connects catalog, team collaboration, production workflow, QA, publication, and reader consumption in one product.

### Goals

- Provide an end-to-end workflow from chapter production to publication and reading.
- Make ownership, progress, QA decisions, and publication state traceable.
- Support both operational users (scanlation teams/admin/moderation) and readers.
- Support monetization (team subscriptions and reader premium/early access) and legal/trust operations.
- Provide a complete, design-ready UI scope for Figma before implementation.

### Non-goals (current planning baseline)

- Native mobile app implementation (iOS/Android).
- Defining final legal/tax jurisdiction decisions without validation.
- Requiring AI features for core workflow completion (AI is assistive).

### Planning assumptions

- **UI-first:** Figma design/specification happens before implementation.
- **Language:** product files/docs in English; default UI language English; UI supports PT-BR/EN (and future locales) when a language selector is present.
- **Design reference:** MangaDex-inspired structure for home/discovery only (structural reference; no visual/copy/asset copying).
- **Validation gates:** pricing/tax/jurisdiction and DMCA/TIDA operational automation require legal/business validation before production charging/enforcement automation.

## Scope boundaries

### Included
- Public web experience (discovery, series/chapter, reader, public pages/legal/help)
- Auth/account/profile/preferences/security
- Reader features (history, following, library/lists/favorites, settings)
- Scanlator/team workspace (applications, invites, roles, series assignments)
- Catalog operations and metadata management
- Production workflow (releases, tasks, assets, uploads, versioning)
- QA/review/correction workflow
- Publishing/scheduling/visibility/access windows
- Partnerships/claims
- Moderation/trust & safety/legal ops (reports, DMCA/TIDA, standing, timers, transparency)
- Platform admin (users, teams, settings, flags, logs, integrations, jobs/health)
- Billing/monetization (team B2B + reader premium/early access)
- Notifications (in-app preferences/center; delivery channels planned)
- AI/OCR/translation assistance entry points (human review required)

### Excluded as native implementation (for now)
- Native mobile apps (iOS/Android) as separate clients (web responsive is required)
- Offline-first mobile reading

## Product requirements

### 4. Personas and roles

| Persona | Primary goals | Key permissions (high level) |
|---|---|---|
| Visitor | Discover series and understand NYXO | Public pages only |
| Reader (authenticated) | Read, follow, track, personalize | Library/history/following/preferences |
| Scanlator / Team Member | Execute assigned production tasks | Assigned releases/tasks/assets |
| Project Leader (series-scoped) | Manage a series workflow | Series assignment scope, QA/review actions (as configured) |
| Team Admin | Manage team operations and members | Team settings/members/invites/series ops/billing (role-limited) |
| Community Moderator | Handle reports and community safety | Reports/cases/mod actions (scoped) |
| Platform Admin | Operate the full platform | Users/teams/global catalog/settings/flags/logs/integrations |
| Rights Holder / Publisher | Submit claims/requests and manage partnership presence | Claim/report flows, partnership-facing pages |

### 5. Functional requirements (FR)

#### 5.1 Public / discovery / reading
- **FR-PUB-001:** The system shall provide a public home with discovery sections (featured, latest updates, popular/trending, recommendations/editorial, recently added, self-published/originals, seasonal highlights, staff picks, news, active groups/teams when available).
- **FR-PUB-002:** The system shall provide search and filtering for series/chapters (text, tags/genres/themes, status, sort, pagination).
- **FR-PUB-003:** The system shall provide series detail pages with metadata, chapters list, and follow/reading CTAs.
- **FR-PUB-004:** The system shall provide chapter/release pages with metadata, availability state, and reader entry.
- **FR-PUB-005:** The system shall provide a web reader supporting page mode (RTL/LTR) and long-strip/vertical mode.
- **FR-PUB-006:** The system shall support reading position resume for authenticated users (and local fallback behavior defined in UI/spec).
- **FR-PUB-007:** The system shall provide public institutional/legal/help pages (about, contact, terms, privacy, DMCA/copyright, content policy, transparency report, help/FAQ).

#### 5.2 Auth / account / preferences
- **FR-AUTH-001:** Users shall be able to sign up, sign in, sign out, and recover passwords.
- **FR-AUTH-002:** The system shall support email verification and resend verification flows.
- **FR-AUTH-003:** Authenticated users shall manage profile, preferences (language/theme/reader defaults), notifications, privacy, and security settings.
- **FR-AUTH-004:** The system shall provide active session visibility and session revocation.
- **FR-AUTH-005:** The system shall support account deletion/deactivation request flow with clear consequences.

#### 5.3 Reader personalization
- **FR-READ-001:** The system shall provide reading history with remove/clear actions.
- **FR-READ-002:** The system shall provide following/subscriptions for series and updates feed.
- **FR-READ-003:** The system shall provide library statuses and favorites according to the [domain model](#domain-and-data-model).
- **FR-READ-004:** The system shall support custom lists/collections (create/edit/delete/add/remove/reorder as designed).

#### 5.4 Scanlation / team workspace
- **FR-TEAM-001:** Users shall be able to apply to become scanlators.
- **FR-TEAM-002:** Team admins shall manage teams, members, roles, and invites.
- **FR-TEAM-003:** The system shall support series-scoped assignment (project leader/member assignments).
- **FR-TEAM-004:** The system shall provide a team dashboard and operational views (active releases, pending actions).

#### 5.5 Catalog and metadata operations
- **FR-CAT-001:** Authorized users shall create/edit series and chapter metadata.
- **FR-CAT-002:** The system shall support genres/tags/themes/credits and metadata relations.
- **FR-CAT-003:** The system shall support duplicate detection warnings and merge workflows (admin/catalog ops).
- **FR-CAT-004:** The system shall support cover/media management and public/private visibility controls.

#### 5.6 Production workflow
- **FR-PROD-001:** Teams shall create chapter releases for a series/chapter/language context.
- **FR-PROD-002:** The system shall support a configurable workflow-stage model for full product scope (fixed stages remain a valid baseline template).
- **FR-PROD-003:** Teams shall create/assign/update tasks by stage/release.
- **FR-PROD-004:** The system shall support asset upload, preview, versioning, replacement, and metadata.
- **FR-PROD-005:** The system shall track release/task/asset status transitions with auditability.

#### 5.7 QA / review / correction
- **FR-QA-001:** Authorized reviewers shall review releases/pages and annotate issues.
- **FR-QA-002:** Reviewers shall approve or reject/request corrections.
- **FR-QA-003:** Rejections shall route work back for correction with traceable reasons.
- **FR-QA-004:** Corrections shall preserve release identity/URL continuity when republishing corrected content.

#### 5.8 Publishing and access control
- **FR-PUBLSH-001:** Authorized users shall publish approved releases immediately or schedule publication.
- **FR-PUBLSH-002:** The system shall support visibility/access states (private/unlisted/public as defined; including restricted access windows).
- **FR-PUBLSH-003:** The system shall support unpublish/takedown/block states with reason and audit trail.
- **FR-PUBLSH-004:** The reader/public pages shall reflect availability states (scheduled, unavailable, blocked, removed).

#### 5.9 Partnerships
- **FR-PART-001:** Platform admins shall manage partnership requests and records.
- **FR-PART-002:** The system shall support publisher/partner pages and claimed-series relations.
- **FR-PART-003:** The system shall support rights-claim submission/handling workflows.

#### 5.10 Moderation / trust & safety / legal ops
- **FR-MOD-001:** Users/rights holders shall submit reports/claims (copyright/DMCA, TIDA, quality, inappropriate content).
- **FR-MOD-002:** Staff shall triage cases in a unified queue with SLA/priority tracking.
- **FR-MOD-003:** Staff shall apply moderation actions (dismiss, warn, request correction, block release, restore, strike/suspend actions as policy allows).
- **FR-MOD-004:** The system shall track account/team standing and strike history with expiry rules.
- **FR-MOD-005:** The system shall support counter-notice and legal-case communication timelines.
- **FR-MOD-006:** The system shall produce transparency-report data and publishable report records.

#### 5.11 Platform admin
- **FR-ADM-001:** Admins shall manage users, applications, teams, and roles.
- **FR-ADM-002:** Admins shall manage global catalog visibility and operational overrides.
- **FR-ADM-003:** Admins shall manage platform settings, feature flags, and integrations/webhooks.
- **FR-ADM-004:** Admins shall view audit logs and operational health (jobs/queues/storage).

#### 5.12 Billing / monetization
- **FR-BILL-001:** The system shall present plans/pricing and support team subscription checkout/management.
- **FR-BILL-002:** The system shall support seat/extra-member management and billing history/invoices/payment methods.
- **FR-BILL-003:** The system shall support reader premium/early-access monetization flows (paywall, subscription management, access windows).
- **FR-BILL-004:** The system shall handle payment failure/past-due states with recovery actions.

#### 5.13 Notifications
- **FR-NOTIF-001:** The system shall provide an in-app notification inbox and notification context/deep links.
- **FR-NOTIF-002:** Users shall manage personal notification preferences.
- **FR-NOTIF-003:** Team admins shall manage team operational notification routing (role-based).
- **FR-NOTIF-004:** The system shall support system announcements.

#### 5.14 AI / OCR / translation assistance
- **FR-AI-001:** The system shall provide AI assistance entry points in production workflows.
- **FR-AI-002:** The system shall support OCR and translation-suggestion workflows with human review before apply.
- **FR-AI-003:** The system shall provide AI usage history and admin/team controls (enablement/limits/policy).

### 6. Non-functional requirements (NFR)

#### 6.1 Usability and accessibility
- **NFR-UX-001:** Web UI shall be responsive across mobile/tablet/desktop breakpoints.
- **NFR-UX-002:** UI shall support dark and light themes.
- **NFR-UX-003:** UI shall target WCAG 2.1 AA compliance.
- **NFR-UX-004:** All critical flows shall provide loading, empty, error, success, and no-permission states.

#### 6.2 Performance
- **NFR-PERF-001:** Public pages and reader shall be optimized for fast perceived loading (skeletons/SSR/streaming where applicable).
- **NFR-PERF-002:** Search/filter interactions shall provide immediate UI feedback. Validate response-time budgets against representative devices and traffic before setting SLOs.
- **NFR-PERF-003:** Uploads shall show progress and support retry for recoverable failures.

#### 6.3 Security and privacy
- **NFR-SEC-001:** All protected endpoints/actions shall enforce authentication and role/permission authorization.
- **NFR-SEC-002:** Sensitive actions shall be auditable (who/when/what/target/outcome).
- **NFR-SEC-003:** PII and secrets shall be protected in transit and at rest.
- **NFR-SEC-004:** File uploads shall be validated (type/size/malware scanning strategy) before trusted use.

#### 6.4 Reliability and observability
- **NFR-REL-001:** Critical workflows (auth, upload, publish, billing, moderation actions) shall emit structured logs and metrics.
- **NFR-REL-002:** System shall provide error tracking and operational alerts.
- **NFR-REL-003:** Backups and restore procedures shall be documented and tested.

#### 6.5 Maintainability and scalability
- **NFR-MAINT-001:** Codebase shall follow modular boundaries and documented ADRs.
- **NFR-MAINT-002:** Schema and API changes shall be versioned/migrated safely.
- **NFR-MAINT-003:** Feature flags shall support controlled rollout for risky features.

### 7. Business requirements (BR)

- **BR-001:** NYXO shall support a B2B team subscription model via Stripe. [A4](https://github.com/rickneves15/nyxo/issues/18) records the pricing hypothesis: USD 29 per month per team for up to 10 members, plus USD 5 per additional member. Validate pricing and tax treatment before charging.
- **BR-002:** NYXO shall support reader premium/early-access monetization as a product capability.
- **BR-003:** NYXO shall support publisher/partnership workflows and claim handling.
- **BR-004:** NYXO shall provide trust/safety operations to reduce legal/reputation risk.
- **BR-005:** NYXO shall provide operational visibility (admin metrics/logs/health) for platform management.

Publisher revenue sharing (including the 70/30 proposal in A4) and the operating entity/jurisdiction are open business decisions.

### 8. Legal / policy / compliance requirements (LR)

- **LR-001:** Provide DMCA/copyright and rights-holder reporting channels.
- **LR-002:** Support TIDA and inappropriate-content/quality reporting categories (policy scope as approved/validated).
- **LR-003:** Support case SLA tracking, notices, counter-notice flow, and auditable outcomes.
- **LR-004:** Support release-level blocking/removal and restoration flows.
- **LR-005:** Publish transparency reports on a defined cadence (A5 baseline: semiannual).
- **LR-006:** Legal deadlines/automation and jurisdiction-specific behavior require legal validation before enforcement automation.

The [content policy decision](https://github.com/rickneves15/nyxo/issues/19) sets operational triage targets of 24 hours for copyright/TIDA and 72 hours for other reports. A 48-hour correction window applies to quality and inappropriate-content cases, excluding copyright and TIDA. Standing expires after 90 days by default, 180 days for copyright/TIDA and 30 days for quality. Release-level blocks preserve the canonical `Serie` and `Chapter` metadata. Validate the proposed 10-business-day restoration rule, applicable notice deadlines, and invalidation of cached asset access before automating legal actions.

### 9. Core business rules (selected)

- A `Chapter` is canonical series content; a `ChapterRelease` is a team/language-specific publication candidate/release.
- A release is the primary unit for workflow, QA, publishing, moderation actions, and reader access.
- Correction/republication should preserve release identity/URL continuity where applicable.
- Private/unpublished/restricted content must not leak to unauthorized users.
- Moderation actions and permission-sensitive admin actions must be auditable.
- AI output is advisory and requires human review before application/publication.

### 10. Acceptance criteria (product-level)

- Each in-scope interface has a design brief before Figma review.
- Figma designs can be created for all in-scope interfaces without missing required states/roles/feedback.
- Engineering docs define requirements, architecture, testing, infra, and security baselines for implementation planning.
- Critical flows (discover → read, auth, team workflow → QA → publish, moderation case, billing) are fully specified at product/UX level.

## Feature catalog

### Purpose

Complete feature catalog for the complete NYXO product scope, mapped to UI areas and major dependencies.

### Feature map by domain

| Domain | Features (full scope) | Primary UI IDs | Key dependencies |
|---|---|---|---|
| Public discovery | Home sections, search, filters, rankings, latest updates, series/chapter pages, group/team public pages, SEO/share surfaces | `PUB-001..PUB-021` | Catalog, search index, publication visibility |
| Public trust/content pages | About, contact, pricing, help, terms, privacy, DMCA policy, content policy, transparency report | `PUB-022..PUB-030`, `MOD-009` | CMS/content management, legal ops data |
| Auth/account | Signup/login/reset/verify, onboarding, profile, settings, security/sessions, privacy/data requests, deletion | `AUTH-001..AUTH-017` | Auth provider/session store, email service |
| Reader experience | Reader modes (page/long strip), navigation, settings, resume, chapter states, comments/report entry | `READ-001..READ-012`, `PUB-018`, `PUB-029` | Publication/assets, reader prefs, history |
| Library/following | History, following feed, library statuses, favorites, custom lists, series actions | `LIB-001..LIB-010` | User profile, series catalog, notifications |
| Scanlator onboarding | Scanlator application, team invites, acceptance, team creation/join | `SCAN-001..SCAN-006` | Auth/users, admin approvals, team membership |
| Team workspace | Team dashboard, members, roles, series assignment, team settings, team profile | `TEAM-001..TEAM-010` | RBAC, team/project permissions |
| Catalog operations | Series/chapter CRUD, metadata/taxonomy, relations, covers, import/review, duplicate/merge | `CAT-001..CAT-010` | DB/search, media storage, admin permissions |
| Production | Release creation, board/list, task details, assets upload/preview/versioning, comments, activity | `PROD-001..PROD-015` | Workflow engine, storage, notifications |
| QA/review/correction | QA queue, review/annotation, approve/reject, compare versions, readiness checks | `QA-001..QA-010` | Workflow engine, asset versions, audit log |
| Publishing | Publish/schedule, visibility/access, chapter status mgmt, unpublish/takedown, history | `PUBL-001..PUBL-008` | QA gate, scheduler/jobs, permissions |
| Partnerships | Partner pages, admin management, requests, claims, series links | `PART-001..PART-006` | Admin tooling, legal/moderation linkage |
| Moderation/legal ops | Reports queue/case, actions, standing/strikes, counter-notice, timers, legal block/removal, comms, audit, transparency builder | `MOD-001..MOD-010`, `PUB-027..PUB-030` | Policy rules, audit logs, notifications |
| Platform admin | Dashboard, users/apps/teams mgmt, catalog oversight, settings, flags, logs, integrations, jobs/health | `ADM-001..ADM-012` | RBAC, observability, feature flags |
| Billing/monetization | Plans, checkout, team subscription/seats, invoices/payments/methods, reader premium, early access, failures | `BILL-001..BILL-010`, `PUB-022` | Stripe/payments, entitlements, auth |
| Notifications | Inbox/context, user prefs, team prefs, system announcements | `NOTIF-001..NOTIF-005`, `GLOB-005/007` | Event bus, templates, delivery providers |
| AI assist | AI panel, OCR, translation suggestion, AI history, AI settings | `AI-001..AI-005` | AI providers, quotas/limits, permissions |
| Global/system | Shells, search palette, toasts/banners/dialogs, uploader, error/maintenance/offline/session-expired | `GLOB-001..GLOB-020` | Shared UI system, observability |

### Cross-cutting feature capabilities

#### Permissions and access control
- Role-based and context-based access (global role + team role + series-scoped assignment).
- Public/private/restricted content access checks.
- Admin/moderation scoped actions and audit trails.

#### Workflow and state management
- Release lifecycle and workflow-stage transitions.
- QA approval/rejection/correction loop.
- Publication/scheduling/access-window states.
- Moderation case states and SLA timers.

#### Content/media management
- Asset uploads, validation, previews, versioning.
- Cover/artwork management.
- Safe public rendering of published assets only.

#### Search/discovery
- Full-text search (series/chapter/team) and faceted filtering.
- Ranking/trending/popular sections (configurable logic).

#### Auditability and compliance
- Immutable audit events for sensitive actions.
- Case timeline for moderation/legal actions.
- Transparency reporting aggregates.

### Feature dependencies (high-level)

- **Auth/RBAC** is prerequisite for team workspace, admin, billing management, moderation actions.
- **Catalog + production + QA** are prerequisites for publishing.
- **Publishing + entitlements** are prerequisites for reader access windows/premium.
- **Event/logging infrastructure** is prerequisite for notifications, audit, and operational monitoring.
- **Billing provider integration** is prerequisite for paid plans/seat changes/invoices.

### UI design coverage

- See the [UI traceability section](#ui-traceability) for coverage and gaps.

## Architecture

NYXO uses one pnpm workspace with `apps/api` (NestJS) and `apps/web` (Next.js), shared HTTP contracts in `@nyxo/types`, REST/OpenAPI, and JWT sessions with a refresh cookie. The API owns the domain and database schema. Domain enterprise and application layers stay separate from NestJS composition and HTTP adapters. Cross-context communication uses events; calls within a context can be direct. See [D1](https://github.com/rickneves15/nyxo/issues/8), [D3](https://github.com/rickneves15/nyxo/issues/14), [ADR-007](adr/ADR-007-shared-http-contracts.md), and [ADR-008](adr/ADR-008-api-infrastructure-layout.md).

### Architectural goals

- Support end-to-end workflow (catalog -> production -> QA -> publish -> read).
- Enforce explicit permissions and auditable sensitive actions.
- Scale public reading/discovery separately from team/ops workflows.
- Support integrations (payments, email, storage, AI, webhooks) with clear boundaries.
- Keep UI-first delivery feasible (Figma-aligned frontend modules).

### System overview (logical)

```text
[Web App (Next.js/React, responsive)]
   |  public + auth + workspace + admin
   v
[API / BFF Layer]
   |-- Auth/RBAC
   |-- Catalog/Discovery
   |-- Reader/Library
   |-- Team/Workflow/QA/Publishing
   |-- Moderation/Legal Ops
   |-- Billing/Entitlements
   |-- Notifications
   |-- Admin/Settings/Flags
   |-- AI Assist (OCR/Translation)
   v
[PostgreSQL] [Object Storage/CDN] [Search Index] [Queue/Jobs] [Cache]
   \            \                    \              \             \
    \            \                    \              \             + rate limits/session/cache
     \            \                    \              + async jobs (emails, thumbnails, publish, reports)
      \            \                    + search/filter/ranking
       \            + chapter pages/covers/assets
        + primary relational data
```

### Frontend architecture (web)

- **App shell:** public shell + authenticated shell + admin shell (per UI inventory).
- **Route groups (conceptual):**
  - Public: home/discovery/series/chapter/reader/legal/help
  - Auth/account
  - Reader personal (history/following/library)
  - Workspace (scanlator/team/catalog/production/QA/publishing/partnerships)
  - Moderation/admin
  - Billing/notifications/settings
- **UI system:** shared design tokens/components based on `docs/design/ui-design-foundations.md`.
- **State/data:** server-state cache (query layer), form state, URL state for filters/search/pagination.
- **Rendering:** SSR/streaming for public/discovery pages; client interactivity for workspace/admin/reader controls.

### Backend architecture (modular)

Recommended modular monolith (initial) with clear domain boundaries:

- `auth`: sessions, verification, password reset, account lifecycle
- `users`: profiles, preferences, privacy
- `catalog`: series, chapters, metadata, media relations
- `teams`: teams, memberships, invites, role assignments
- `workflow`: releases, stages, tasks, assignments
- `assets`: uploads, versions, validation, previews
- `qa`: reviews, annotations, decisions
- `publishing`: publish/schedule/unpublish/access windows
- `reader`: reading progress, history, follow, library
- `moderation`: reports/cases/actions/standing/timers
- `billing`: plans, subscriptions, seats, invoices, entitlements
- `notifications`: in-app notifications, preferences, delivery orchestration
- `admin`: settings, feature flags, integrations, operational views
- `ai`: OCR/translation assist orchestration and usage logging

### Key integration boundaries

| Integration | Purpose | Notes |
|---|---|---|
| PostgreSQL with Drizzle | Primary data store | transactional consistency for workflow, billing, and moderation |
| Object storage + CDN | Covers/pages/assets | signed upload/read URLs; public only for published assets |
| Search engine/index | Discovery/search/ranking | can start with Postgres FTS, evolve to dedicated search |
| Queue/worker | Async jobs | emails, thumbnails, publish tasks, reports, webhooks, AI jobs |
| Email provider | verification/reset/notifications | templated, auditable delivery status |
| Stripe | subscriptions/payments/invoices | webhooks drive billing state sync |
| AI provider(s) | OCR/translation suggestions | human review required; usage/cost logging |
| Observability stack | logs/metrics/traces/errors | dashboards + alerts |

### Core flows (architectural)

#### 1. Production to publish
1. Team creates `ChapterRelease` for chapter/language.
2. Tasks/assets move through workflow stages.
3. QA review approves/rejects (annotations/corrections).
4. Publish action validates readiness/permissions.
5. Publication record/state updated (immediate/scheduled).
6. Reader/discovery surfaces expose only allowed published content.

#### 2. Correction after publish
1. Issue found (team/QA/report).
2. Correction work opens on same release (new asset/version).
3. Re-review required.
4. Republish updates live assets while preserving release identity/URL.

#### 3. Moderation/legal case
1. Report/claim submitted.
2. Case triaged in queue (SLA/priority).
3. Action taken (request correction/block/remove/dismiss/etc.).
4. Affected release visibility/access updated.
5. Notifications/audit/timers updated; transparency stats aggregated.

#### 4. Billing/entitlements
1. User/team selects plan.
2. Checkout via Stripe.
3. Webhook confirms subscription/payment state.
4. Entitlements updated (team seats / reader premium access).
5. Access checks enforce premium/early-access rules.

### Data/storage strategy

- **Primary DB:** normalized relational schema for core entities + audit tables.
- **Object storage:** original and processed assets; immutable versioned paths.
- **Search index:** denormalized documents for series/chapter discovery.
- **Cache:** public page fragments/query caches and permission-safe response caching.

### Security/permissions architecture

- Central RBAC/ABAC policy checks in backend services.
- Resource-level checks (team membership, series assignment, ownership).
- Signed URLs for private assets/uploads.
- Audit log for sensitive actions (admin/moderation/publishing/billing/security).

### Observability and operations

- Structured logs with request/correlation IDs.
- Metrics: latency, error rates, queue lag, upload failures, publish failures.
- Traces across API -> DB/queue/storage/providers.
- Feature flags for risky rollouts (billing, AI, moderation automations).

### Scalability considerations

- Separate read-heavy public discovery/reader paths from workspace mutations.
- Async processing for heavy tasks (media processing, AI, notifications, reports exports).
- CDN for static assets and published images.
- Pagination/cursor-based lists for large admin/moderation datasets.

### Technical risks and mitigations

- **Complex permissions:** maintain explicit permission matrix + tests.
- **Workflow/state drift:** centralize state machines and transition validation.
- **Legal/moderation complexity:** auditable case model and manual-review fallbacks.
- **Billing sync issues:** webhook-driven reconciliation + idempotent handlers.
- **Asset handling costs:** validation, lifecycle policies, and CDN caching.

### Open architecture decisions (to formalize as ADRs)

- Search backend (Postgres FTS vs OpenSearch/Meilisearch/Typesense)
- Queue/worker stack (BullMQ/Temporal/etc.)
- AI provider abstraction and data retention policy
- Real-time updates strategy (polling/SSE/WebSocket) for workspace boards
- Multi-region/CDN strategy for media delivery

## Domain and data model

### Purpose

Define the domain model, key entities, relationships, and state rules for the complete NYXO product.

### Core domain areas

1. Identity & access (users, roles, sessions)
2. Catalog (series, chapters, metadata, media)
3. Team operations (teams, memberships, assignments)
4. Production workflow (releases, tasks, assets, QA)
5. Publishing & reader access (publication states, entitlements)
6. Moderation/legal ops (reports, cases, actions, standing)
7. Monetization (plans, subscriptions, invoices/payments)
8. Notifications & audit (events, notifications, logs)

### Key entities (conceptual)

| Entity | Description | Key relationships |
|---|---|---|
| User | Platform account | memberships, roles, sessions, library, notifications |
| Session | Authenticated session/token record | belongs to user |
| ScanlatorApplication | Request to become scanlator | belongs to user; reviewed by admin |
| Team | Scanlation group/workspace | members, releases, subscriptions, settings |
| TeamMembership | User membership in team | user + team + role |
| `Serie` | Platform-owned canonical work record | chapters, metadata, followers, team associations |
| Chapter | Canonical chapter in series | series; chapter releases |
| ChapterRelease | Team/language release for a chapter | chapter + team + language; tasks/assets/publication |
| WorkflowDefinition | Team-owned, ordered sequence of production stages with mandatory QA | team, stages |
| WorkflowStage | Individual step in a workflow definition | workflow definition, releases, tasks |
| Task | Work item in release workflow | release + assignee + stage |
| Asset | Uploaded file/version (raw/cleaned/typeset/etc.) | release/task; versioned |
| QAReview | Review decision/annotations | release/assets/reviewer |
| Publication | Publish/schedule/visibility state | release |
| ReportCase | Moderation/legal report case | target (release/series/user/team), reporter |
| ModerationAction | Action taken on case/target | case + actor + target |
| AccountStanding | Standing/strikes state | user/team; actions history |
| Partnership | Serie-specific agreement between teams granting read-only access to eligible in-progress work from acceptance onward | participating teams, `Serie` |
| Subscription | Team or reader subscription | owner (team/user) + plan |
| Invoice/Payment | Billing records | subscription |
| Notification | In-app notification | recipient + event target |
| AuditEvent | Immutable action/event log | actor + target + metadata |
| ReadingHistory | Opt-in progress keyed by user and canonical chapter; records the last release read for exact resumption | user, `Chapter`, last `ChapterRelease` |
| LibraryEntry | User's optional reading status and independent favorite flag for a work | user, `Serie` |

### Important relationships and invariants

- A **Serie** has many **Chapters**. Only a Platform Admin can make a `Serie` public.
- A **Chapter** may have many **ChapterReleases** (different teams/languages).
- At most one release per `(teamId, chapterId, language)`.
- A **ChapterRelease** has tasks, assets, QA reviews, and publication state/history.
- A correction updates the same `ChapterRelease` and preserves its reader URL. Keep the approved pages live during re-review unless a separate access restriction applies.
- The default production workflow is Draft → Translation → Cleaning → Typesetting → QA → Approved → Published. Keep the current workflow stage separate from release and publication status. Configurable workflows must keep a mandatory QA stage.
- Production images accept JPEG, PNG, or WebP up to 50 MiB with at least 800 pixels on the short side. The non-image `translated_text` contract remains open.
- A `Serie` supplies the reading layout unless a `ChapterRelease` overrides it. Layout and source art color are independent.
- A `LibraryEntry` supports `reading`, `on_hold`, `plan_to_read`, `dropped`, `completed`, and `re_reading`. A read marker applies across releases of the same canonical `Chapter`; resumption still uses the last release read.
- Publisher relationships and rights claims are separate concepts from a team `Partnership`. Teams cannot see each other's in-progress work by default.
- Visibility/access checks must consider publication state, moderation blocks, and entitlements.

### State models (high-level)

#### ChapterRelease lifecycle (conceptual)
- `draft` -> `in_progress` -> `qa` -> `approved` -> `published`
- Rejection/correction loop: `qa`/`approved`/`published` -> correction requested -> rework -> `qa` -> `approved` -> republish
- Blocked/takedown state may overlay or transition based on moderation/legal action (must be auditable)

#### Task state (baseline compatible)
- `todo` -> `in_progress` -> `done`
- `done`/`in_progress` -> `reopened` (on QA rejection/correction)

#### Publication/availability
- `draft` (not public)
- `scheduled`
- `live` (private/unlisted/public as configured)
- `unpublished` / `blocked` / `removed` (policy-specific)

#### Moderation case
- `new` -> `triaged` -> `in_review` -> `waiting_user/legal` -> `resolved` / `dismissed` / `escalated`
- SLA timers attached by case type.

### Permissions model (high-level)

#### Dimensions
- Global role (visitor/user/mod/admin)
- Team membership role (admin/member/custom role)
- Series-scoped assignment (project leader/member)
- Resource ownership (own profile/history/library)

#### Examples
- Team Admin can manage team settings/members/invites and team releases.
- Project Leader can manage assigned series releases/tasks but not all team admin settings.
- Moderator can act on cases but not platform settings.
- Platform Admin can override/manage global configuration.

### Data and audit requirements

- Store audit events for sensitive actions (role changes, moderation actions, publish/unpublish, billing-impacting actions, admin overrides).
- Keep moderation case timelines (messages, actions, evidence metadata, SLA events).
- Preserve version history for assets and relevant release publication changes.
- Soft-delete vs hard-delete strategy must be explicit per entity (legal/compliance-sensitive).

### Data classification (planning)

- **Public:** published series/chapter metadata, public pages.
- **Authenticated user data:** profile, preferences, history/library/following.
- **Operational sensitive:** team workflow data, unpublished assets, internal notes.
- **Highly sensitive:** auth secrets, payment-related identifiers (tokenized), legal case evidence/contact data.

### Open data/spec items to detail before implementation

- Final permission matrix (role x action x resource)
- Canonical state machines and allowed transitions (per module)
- Retention policies (logs, cases, deleted accounts, assets)
- Search indexing model and denormalization strategy
- Entitlement model for premium/early access

## Testing strategy

### Purpose

Define the testing and quality strategy for the complete NYXO product across web UI, API/services, workflows, integrations, and operations.

### Quality goals

- Prevent regressions in critical flows (auth, reading, workflow, publishing, moderation, billing).
- Validate permissions and data isolation.
- Ensure UI states and accessibility are covered before release.
- Provide confidence for incremental rollout via CI/CD.

### Test levels

#### 1. Static checks (CI, every PR)
- Linting (ESLint) and formatting checks.
- TypeScript type checking.
- Schema/contract validation where applicable.
- Secret scanning and dependency vulnerability scanning.

#### 2. Unit tests
- Domain rules (state transitions, permissions helpers, validators).
- Utility functions (formatters, mappers, guards).
- Pricing/entitlement calculations (deterministic cases).

#### 3. Integration tests (API/service + DB)
- Auth flows (signup/login/verify/reset/session revoke).
- RBAC/authorization checks by role and resource scope.
- Catalog/release/task/asset/publishing workflows.
- Moderation case actions and audit log writes.
- Billing webhook handling (idempotency, state sync).
- Notification generation and preference filtering.

#### 4. End-to-end tests (web)
Critical user journeys (smoke + regression suites):
- Public discovery -> series -> chapter -> reader
- Login/signup/recovery
- Follow/library/history actions
- Team create/invite/member role change
- Release create -> upload assets -> QA approve/reject -> publish
- Correction and republish same release
- Report submission and moderation case handling (role-based)
- Checkout/billing management and payment failure recovery (test mode)
- Notification inbox/preferences

#### 5. Visual/UI state tests (Figma parity support)
- Component/page stories or screenshot tests for key states (loading/empty/error/no-permission/success/partial).
- Responsive viewport checks (mobile/tablet/desktop).
- Dark/light theme checks.
- Design token conformance (colors/typography/spacing/radius) via review checklist.

#### 6. Accessibility tests
- Automated checks (axe) in CI for key pages/components.
- Manual keyboard navigation checks for critical flows.
- Screen-reader smoke tests (NVDA/VoiceOver) for reader, auth, forms, dialogs.
- Focus management checks for modals/drawers/palette.

#### 7. Performance tests
- API load tests for search, reader metadata, workspace lists.
- Frontend performance budgets (LCP/INP/CLS targets) on representative pages.
- Upload and media pipeline stress tests (large files, concurrent uploads).
- Queue/job throughput and lag tests.

#### 8. Security tests
- Authorization tests (IDOR/object-level access).
- Auth/session tests (expiry, revocation, CSRF as applicable).
- Upload validation tests (type/size/malicious payload handling).
- Rate limiting/abuse tests (login, report, upload endpoints).
- Dependency and container/image scanning.

#### 9. Reliability / operational tests
- Backup/restore drill (DB + object storage metadata).
- Failover/degradation scenarios (storage unavailable, email provider down, Stripe webhook delay).
- Idempotency/retry tests for jobs and webhooks.

### Test environments

| Environment | Purpose | Data |
|---|---|---|
| Local | Developer fast feedback | Seeded fixtures/local DB |
| CI | Automated PR validation | Ephemeral test DB/storage mocks/services |
| Staging | Pre-prod integration/UAT | Sanitized seed + realistic test data |
| Production | Live system | Real data; smoke/monitoring only |

### Test data strategy

- Deterministic seed scripts for core personas/teams/series/releases.
- Factories/builders for integration tests.
- Public-domain sample content for reader/workflow flows.
- Synthetic billing/moderation cases in staging (no real PII/payment data).

### Traceability

- Requirements (`FR/NFR/BR/LR`) map to features and UI IDs.
- UI IDs (`docs/design/ui-interface-inventory.md`) map to E2E/visual test cases.
- Critical bugs/regressions link to GitHub issues and affected requirement/UI IDs.

### Quality gates (release)

A release candidate must pass:
- All CI static checks
- Unit + integration suites
- E2E smoke suite on staging
- No open critical/high severity security or data-loss bugs
- Accessibility smoke checks for changed critical flows
- Migration/rollback plan verified for schema changes

### Special test focus by domain

- **Reader:** layout modes (RTL/LTR/vertical), progress resume, blocked/unavailable states.
- **Workflow:** state transitions, rejection/reopen loops, audit trail integrity.
- **Publishing:** visibility/entitlements enforcement, scheduled publish accuracy.
- **Moderation:** case permissions, SLA timers, action side effects, auditability.
- **Billing:** webhook idempotency, plan/seat changes, dunning/payment failure states.
- **AI:** human-review gate (no auto-apply), quota/limit handling, failure fallbacks.

### Ownership and cadence

- Developers: unit/integration tests with feature work.
- QA/product review: E2E/UAT checklists per release.
- Design review: Figma parity checks for UI states/responsiveness.
- Ops/security: periodic restore drills, dependency scans, access reviews.

## Infrastructure and DevOps

### Purpose

Define the infrastructure, deployment, CI/CD, observability, and operational practices for the complete NYXO product.

### Environments

| Environment | Purpose | Notes |
|---|---|---|
| Local | Development and debugging | Docker/local services where practical; seeded DB |
| Preview (per PR) | UI/feature review | ephemeral or shared preview; safe test integrations |
| Staging | Pre-production validation | production-like config; test mode integrations |
| Production | Live users | monitored, backed up, restricted access |

### Reference deployment architecture

- **Web app:** Next.js app (public + workspace + admin) deployed on managed platform (or containers).
- **API/services:** modular backend service(s), horizontally scalable.
- **Database:** PostgreSQL with Drizzle migrations; local development and CI use PostgreSQL 16.
- **Object storage:** S3-compatible storage for assets/covers/uploads.
- **CDN:** serves public static assets and published media.
- **Queue/workers:** async jobs (email, thumbnails, publishing, webhooks, AI tasks, reports).
- **Cache:** Redis-compatible cache for sessions/rate limits/hot queries (optional but recommended).
- **Search:** Postgres FTS initially; dedicated search service when needed.

### CI/CD pipeline

#### CI (pull requests)
1. Install dependencies / cache
2. Lint + format check
3. Typecheck
4. Unit tests
5. Integration tests (ephemeral DB/services)
6. Build
7. E2E smoke (selected suites) / preview deploy checks
8. Security scans (SAST/dependency/secret)

#### CD (main/release)
1. Build artifact/image
2. Run DB migrations (safe/approved strategy)
3. Deploy to staging
4. Run smoke/E2E checks
5. Manual approval / automated gate
6. Progressive deploy to production
7. Post-deploy smoke + monitoring

### Branching and release strategy

- Trunk-based or short-lived feature branches.
- PR required for main; checks must pass.
- Feature flags for risky/incomplete features.
- Semantic versioning/changelog for releases (recommended).

### Infrastructure as code and configuration

- The approved deployment direction is AWS for staging and production, AWS CDK for infrastructure as code, and ECS Fargate for the API. Development and CI use LocalStack for S3. See [D2](https://github.com/rickneves15/nyxo/issues/13) and the [local setup](../packages/infra/README.md).
- Environment configuration via secret manager / env vars (no secrets in repo).
- Separate credentials per environment.
- Documented runbooks for provisioning and rotation.

### Secrets and configuration management

- Store secrets in managed secret store.
- Rotate keys (DB, Stripe, email, AI, storage) periodically.
- Least-privilege service credentials.
- Audit access to production secrets.

### Observability

#### Logs
- Structured JSON logs.
- Correlation/request IDs across web/API/workers.
- Audit logs for sensitive domain actions (separate from debug logs).

#### Metrics
- Request rate/latency/error rate (per route/service).
- DB latency/connection pool saturation.
- Queue depth/processing time/failures.
- Upload success/failure rates.
- Publish job success/latency.
- Billing webhook failures/retries.

#### Tracing
- Distributed traces for critical flows (publish, checkout, upload, moderation actions).

#### Alerts
- API 5xx/error-rate spikes
- DB availability/latency
- Queue backlog/failure growth
- Storage/CDN errors
- Payment webhook failure spikes
- Auth/login anomaly spikes

### Backups and disaster recovery

- Automated daily DB backups + PITR (if supported).
- Backup retention policy documented.
- Object storage versioning/lifecycle policies.
- Regular restore drills (staging).
- Runbooks for incident response and rollback.

### Operational runbooks (minimum)

- Deploy/rollback procedure
- Incident triage and severity levels
- DB migration failure recovery
- Queue backlog recovery
- Payment webhook replay/reconciliation
- Asset/storage outage mitigation
- Moderation/legal urgent takedown procedure

### Performance and scaling

- CDN caching for published pages/assets.
- Cache public discovery queries and metadata where safe.
- Horizontal scale for stateless web/API/worker services.
- Background processing for heavy/async work.
- Rate limiting for abuse-prone endpoints.

### Cost and capacity controls

- Media lifecycle policies (temp uploads, orphan cleanup).
- AI usage quotas/limits and cost monitoring.
- Observability retention tuning.
- Staging resource caps.

### DevOps security baseline

- Protected main branch and required reviews/checks.
- Dependency and container scanning in CI.
- Least-privilege CI/CD credentials.
- Production access logging and MFA.
- Regular patching of runtime/images.

## Security, privacy, and compliance

### Purpose

Define security, privacy, abuse-prevention, and legal/compliance controls for the complete NYXO product.

### Security principles

- Least privilege by default (RBAC/ABAC).
- Defense in depth (app + API + infra + operational controls).
- Secure-by-default configuration.
- Auditability for sensitive actions.
- Privacy-safe handling of user and legal-case data.

### Identity and access control

#### Authentication
- Email/password authentication with secure password hashing.
- Email verification and password reset flows.
- Session management with expiration and revocation.
- Re-auth/session-expired recovery UX (`GLOB-009`).

#### Authorization
- Centralized permission checks on backend.
- Role dimensions: global role, team role, series-scoped assignment, resource ownership.
- Deny-by-default for protected resources.
- Object-level authorization to prevent IDOR.

#### Admin/moderation access
- Restricted admin/mod surfaces (`ADM-*`, `MOD-*`).
- Strong confirmation for destructive/sensitive actions.
- Audit logging for role changes, moderation actions, publishing overrides, billing/admin actions.

### Data protection

#### Data in transit / at rest
- TLS everywhere (web/API/storage endpoints).
- Encryption at rest for DB/storage backups where supported.
- Secrets stored in secret manager (never in repo).

#### Data classification
- Public content (published metadata/pages)
- User account data (profile/preferences/history/library)
- Operational confidential data (unpublished assets, internal notes)
- Sensitive/legal/payment data (case evidence/contact info, billing identifiers/tokens)

#### PII handling
- Collect minimum necessary data.
- Mask sensitive fields in admin/mod UI where full value is unnecessary.
- Define retention and deletion/anonymization rules (to be finalized per entity).

### Application security controls

- Input validation and output encoding.
- CSRF protection strategy (as applicable to auth/session model).
- Rate limiting and bot/abuse protection on auth/report/upload endpoints.
- Secure file upload pipeline:
  - MIME/type/extension/size validation
  - image/page dimension checks
  - malware scanning (recommended)
  - signed upload URLs
  - quarantine/processing before public exposure
- SSRF-safe handling for external URLs/imports/webhooks.
- Content Security Policy (CSP) and secure headers.

### Privacy requirements

- Privacy policy and terms pages (`PUB-026`, `PUB-025`).
- User controls for privacy/notifications/data export/deletion requests (`AUTH-013`, `AUTH-017`).
- Clear consent/notice for optional analytics/AI features (where applicable).
- Data export/deletion request workflow with identity verification.
- Account deletion/deactivation flow with explicit consequences.

### Payments and billing security

- Use Stripe (or equivalent PCI-compliant provider) for payment collection; do not store raw card numbers.
- Store only provider tokens/IDs needed for billing operations.
- Verify webhook signatures and handle idempotently.
- Restrict billing management to authorized owners/admins.
- Audit plan/seat/subscription changes.

### Moderation, legal, and trust & safety controls

- Report/claim intake for DMCA/copyright, TIDA, quality, inappropriate content (`PUB-027`, `PUB-029`, `MOD-*`).
- Unified case queue with SLA timers and priority handling.
- Release-level blocking/takedown/restoration flows with audit trail.
- Counter-notice workflow support (legal validation required before automation).
- Account/team standing, strikes, expiries, and appeals/counter-notice history.
- Transparency report publication support (`MOD-009`, `PUB-028`).
- Anti-abuse safeguards for reports (rate limits, duplicate detection, evidence requirements).

### AI/OCR/translation safeguards

- AI features are assistive only; human review required before apply/publish.
- Team/admin controls for enablement, limits, and permissions (`AI-005`, `ADM-*`).
- Usage logging/history for traceability (`AI-004`).
- Avoid sending unnecessary sensitive data to providers; define data retention policy.
- Clear UI labeling for AI-generated suggestions.

### Logging, audit, and monitoring

- Structured application logs with correlation IDs.
- Immutable audit events for sensitive actions (security, moderation, publishing, billing, admin).
- Security alerts for anomalous login/report/upload patterns.
- Access logs for admin actions and secret/config changes.

### Vulnerability and dependency management

- Dependency scanning in CI.
- Regular patch cadence for OS/runtime/packages.
- Static analysis and secret scanning in CI.
- Incident response process for vulnerabilities and breaches.

### Compliance / legal validation items (open)

- Final legal entity/jurisdiction and tax handling (A4 assumptions need validation).
- DMCA/TIDA operational workflow legal review (deadlines, counter-notice automation, restoration rules).
- Data retention/deletion requirements by jurisdiction (LGPD/GDPR-like obligations depending on operation).
- Age/minor policy and content restrictions enforcement details.
- Terms/privacy/DPA language review by legal counsel before production launch.

### Security testing minimum

- AuthZ tests for all protected resources (including IDOR cases).
- Session/security regression tests.
- Upload abuse/malware validation tests.
- Webhook signature/idempotency tests.
- Moderation permission/audit tests.
- Periodic backup/restore and incident runbook drills.

## Delivery milestones and operating gates

The product has one scope. Delivery milestones establish implementation order and operating gates determine when a capability can be used. A capability can remain in scope while its rollout gate is open.

| Gate | Evidence required | Status |
|---|---|---|
| Controlled internal validation | Rick completes two independent releases using public-domain or otherwise authorized material in a private workspace, with no charging and no technical blocker. Exercise production, QA, private publication, reading, and correction at the same URL. Record provenance, outcomes, and blockers. | Automated technical verification is [recorded](archive/operations/pilot-validation.md); it does not satisfy the operator acceptance criterion, which remains open in that record. |
| External access | Verify permissions and team isolation in the intended operating environment, confirm publication rights and report intake, and review critical accessibility, reliability, and support readiness. Define external audience and measurable acceptance thresholds before opening access. | Criteria and approval owner to be agreed. Internal technical verification is not evidence of team adoption or reader retention. |
| Commercial operation | Validate demand and pricing; confirm entity, jurisdictions, tax and invoicing treatment, applicable rights, and subscription/payment operations before collecting money. | Separate validation track; accountable owner and acceptance evidence to be assigned. |
| Legal automation | Validate jurisdiction, notice eligibility, deadlines, counter-notices, and restoration rules; verify audit trails, manual intervention, and revocation of access to affected media. | Separate validation track; legal approval owner and acceptance evidence to be assigned. |

Business and legal validation can run alongside planning and development. The commercial and legal automation gates apply independently. Product/engineering owns the documentation of each gate; assignment of checking and approval responsibilities remains an open decision.

## Improvements and evolution backlog

### Purpose

Track architecture/product/operational improvements and evolution items for the complete NYXO product. This is an execution hardening and evolution backlog.

### How to use

- Prioritize items by risk, dependency, and user impact.
- Convert items into GitHub issues/specs when implementation is scheduled.
- Keep security/legal/compliance validations explicit before rollout.

### Improvement backlog

#### Architecture / code quality
- Define permission matrix as code (policy layer) with tests for every sensitive resource action.
- Formalize domain state machines (release/task/publication/case/subscription) with transition guards.
- Add ADRs for search backend, queue/worker, real-time updates, AI provider abstraction.
- Establish API contract strategy (OpenAPI/typed contracts) and versioning rules.
- Create modular boundaries and ownership map per domain module.

#### Product / UX
- Validate MangaDex-inspired home structure with usability testing and content hierarchy metrics.
- Add onboarding checklists for scanlators and team admins.
- Improve reader accessibility (screen reader labels, keyboard shortcuts help, contrast checks).
- Add empty-state guidance and recovery CTAs across workspace flows.
- Add bulk operations UX for moderation/admin/catalog where safe.

#### Performance / scalability
- Define SLOs (availability, latency, error budgets) for public and workspace APIs.
- Add CDN/image optimization pipeline (responsive sizes, AVIF/WebP, cache policies).
- Add search indexing pipeline and relevance tuning.
- Add background job observability and dead-letter handling.
- Add load tests for release publish spikes and reader traffic bursts.

#### Security / trust / compliance
- Complete legal validation for DMCA/TIDA timelines and counter-notice automation.
- Validate billing/tax/legal entity assumptions before charging.
- Add malware scanning and content safety pipeline for uploads.
- Add abuse detection/rate limits for reports, auth, and uploads.
- Perform threat modeling for auth, uploads, billing, and moderation flows.

#### Data / analytics / observability
- Define canonical analytics taxonomy (events, funnels, dashboards).
- Add audit-log viewer filters/export with strict access controls.
- Add transparency report data pipeline and reproducible metric definitions.
- Add data retention/deletion jobs and verification.

#### AI / OCR / translation
- Define provider-agnostic AI adapter and prompt/version logging.
- Add cost/usage quotas and per-team budgets.
- Add quality evaluation set for OCR/translation suggestions.
- Add explicit "human reviewed" markers where required by workflow policy.

#### DevOps / operations
- Create staging parity checklist and production runbooks.
- Automate backup restore drills.
- Add feature-flag rollout playbooks and kill switches.
- Add incident severity matrix and on-call/escalation policy.

### Suggested implementation sequencing (technical)

1. **Foundations:** auth/RBAC, design system, catalog, storage, audit/logging.
2. **Core workflow:** releases/tasks/assets/QA/publish/reader.
3. **Operations:** moderation/admin/settings/notifications.
4. **Monetization:** billing/entitlements/paywalls.
5. **Assistive/scale features:** AI/OCR/translation, advanced search/ranking, automation.

### Exit criteria for “implementation-ready” planning

- Figma review completed for the interfaces affected by each implementation item, including required states and variants.
- Permission matrix approved.
- State machines approved for release/publication/moderation/billing.
- Open legal/tax validations tracked with owners.
- Critical-path specs/issues created and linked to docs/UI IDs.

## UI traceability

### Purpose

Map major requirements to feature domains, UI interfaces, and implementation/test focus.

### Matrix

| Requirement group | Feature/domain | UI IDs | Primary implementation areas | Test focus |
|---|---|---|---|---|
| FR-PUB-001..007 | Public discovery + legal/help pages | `PUB-001..PUB-030`, `GLOB-002..004`, `GLOB-010..016` | catalog/search/public pages/CMS/SEO | E2E discovery, SEO/render, accessibility, empty/error states |
| FR-AUTH-001..005 | Auth/account/security | `AUTH-001..AUTH-017`, `GLOB-009` | auth service, sessions, email, profile prefs | auth integration/E2E, session/security tests |
| FR-READ-001..004 | Library/following/history | `LIB-001..LIB-010`, `READ-001..READ-012` | reader/user data services | personalization E2E, privacy/authorization |
| FR-TEAM-001..004 | Scanlator/team workspace | `SCAN-001..SCAN-006`, `TEAM-001..TEAM-010` | teams/memberships/invites/RBAC | role-based integration tests, invite flows |
| FR-CAT-001..004 | Catalog operations | `CAT-001..CAT-010` | catalog/media/search indexing | CRUD integration, validation, duplicate/merge tests |
| FR-PROD-001..005 | Production workflow | `PROD-001..PROD-015`, `GLOB-017..018` | workflow/tasks/assets/uploads | workflow state tests, upload resilience |
| FR-QA-001..004 | QA/review/correction | `QA-001..QA-010` | QA annotations/decisions/versioning | rejection/reopen loops, audit trail |
| FR-PUBLSH-001..004 | Publishing/access | `PUBL-001..PUBL-008`, `PUB-017..PUB-018`, `READ-012` | publish scheduler/visibility/entitlements | access control, schedule jobs, unpublish/block |
| FR-PART-001..003 | Partnerships/claims | `PART-001..PART-006`, `PUB-029..PUB-030` | partnerships admin + claim linkage | admin workflows, claim routing |
| FR-MOD-001..006 | Moderation/legal ops | `MOD-001..MOD-010`, `PUB-027..PUB-030` | case management/SLA/actions/audit | permission/audit/SLA/timer tests |
| FR-ADM-001..004 | Platform admin | `ADM-001..ADM-012`, `GLOB-019..020` | admin services/settings/flags/logs | admin RBAC, audit logs, ops dashboards |
| FR-BILL-001..004 | Billing/monetization | `BILL-001..BILL-010`, `PUB-022` | Stripe integration/entitlements | webhook idempotency, billing E2E (test mode) |
| FR-NOTIF-001..004 | Notifications | `NOTIF-001..NOTIF-005`, `GLOB-005..007` | event bus/notification service | preference filtering, deep-link fallback |
| FR-AI-001..003 | AI/OCR/translation | `AI-001..AI-005` | AI orchestration/quotas/logging | human-review gate, failure/limit handling |
| NFR-UX/SEC/PERF/REL/MAINT | Cross-cutting | all | platform-wide | a11y, perf, security, observability, backups |

### UI coverage status

- Inventory: 196 IDs.
- Detailed briefs: 178 IDs. `PUB-013` through `PUB-030` have inventory entries and still need individual briefs.
- Figma design and approval: pending.

### Next traceability step

Create implementation specs/issues per module and reference:
- requirement IDs (`FR/NFR/BR/LR`)
- UI IDs (`GLOB/PUB/.../AI`)
- test cases (unit/integration/E2E/a11y)

## Work tracking

- Track work in [NYXO GitHub Issues](https://github.com/rickneves15/nyxo/issues). The [Wayfinder map](https://github.com/rickneves15/nyxo/issues/1) records earlier decisions and evidence.
- Use the canonical triage labels as written: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix`. A work item is ready for implementation after its specification and acceptance criteria are approved. See [ADR-005](adr/ADR-005-sdd-workflow.md).
- Link delivery issues to the relevant requirements, dependencies, and acceptance tests. Keep scope and domain decisions here; issues track execution and evidence.
- Use a feature branch and pull request for review and CI before merging into `main`.
