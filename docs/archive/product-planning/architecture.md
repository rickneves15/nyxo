# NYXO — Architecture (Final Version)

**Status:** Draft
**Last updated:** 2026-12-17

## Purpose

Define the target architecture for the complete NYXO product (web platform) covering product, operational, and platform-admin surfaces.

## Architectural goals

- Support end-to-end workflow (catalog -> production -> QA -> publish -> read).
- Enforce explicit permissions and auditable sensitive actions.
- Scale public reading/discovery separately from team/ops workflows.
- Support integrations (payments, email, storage, AI, webhooks) with clear boundaries.
- Keep UI-first delivery feasible (Figma-aligned frontend modules).

## System overview (logical)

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

## Frontend architecture (web)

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

## Backend architecture (modular)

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

## Key integration boundaries

| Integration | Purpose | Notes |
|---|---|---|
| PostgreSQL (Neon or equivalent managed Postgres) | Primary data store | transactional consistency for workflow/billing/moderation |
| Object storage + CDN | Covers/pages/assets | signed upload/read URLs; public only for published assets |
| Search engine/index | Discovery/search/ranking | can start with Postgres FTS, evolve to dedicated search |
| Queue/worker | Async jobs | emails, thumbnails, publish tasks, reports, webhooks, AI jobs |
| Email provider | verification/reset/notifications | templated, auditable delivery status |
| Stripe | subscriptions/payments/invoices | webhooks drive billing state sync |
| AI provider(s) | OCR/translation suggestions | human review required; usage/cost logging |
| Observability stack | logs/metrics/traces/errors | dashboards + alerts |

## Core flows (architectural)

### 1. Production to publish
1. Team creates `ChapterRelease` for chapter/language.
2. Tasks/assets move through workflow stages.
3. QA review approves/rejects (annotations/corrections).
4. Publish action validates readiness/permissions.
5. Publication record/state updated (immediate/scheduled).
6. Reader/discovery surfaces expose only allowed published content.

### 2. Correction after publish
1. Issue found (team/QA/report).
2. Correction work opens on same release (new asset/version).
3. Re-review required.
4. Republish updates live assets while preserving release identity/URL.

### 3. Moderation/legal case
1. Report/claim submitted.
2. Case triaged in queue (SLA/priority).
3. Action taken (request correction/block/remove/dismiss/etc.).
4. Affected release visibility/access updated.
5. Notifications/audit/timers updated; transparency stats aggregated.

### 4. Billing/entitlements
1. User/team selects plan.
2. Checkout via Stripe.
3. Webhook confirms subscription/payment state.
4. Entitlements updated (team seats / reader premium access).
5. Access checks enforce premium/early-access rules.

## Data/storage strategy

- **Primary DB:** normalized relational schema for core entities + audit tables.
- **Object storage:** original and processed assets; immutable versioned paths.
- **Search index:** denormalized documents for series/chapter discovery.
- **Cache:** public page fragments/query caches and permission-safe response caching.

## Security/permissions architecture

- Central RBAC/ABAC policy checks in backend services.
- Resource-level checks (team membership, series assignment, ownership).
- Signed URLs for private assets/uploads.
- Audit log for sensitive actions (admin/moderation/publishing/billing/security).

## Observability and operations

- Structured logs with request/correlation IDs.
- Metrics: latency, error rates, queue lag, upload failures, publish failures.
- Traces across API -> DB/queue/storage/providers.
- Feature flags for risky rollouts (billing, AI, moderation automations).

## Scalability considerations

- Separate read-heavy public discovery/reader paths from workspace mutations.
- Async processing for heavy tasks (media processing, AI, notifications, reports exports).
- CDN for static assets and published images.
- Pagination/cursor-based lists for large admin/moderation datasets.

## Technical risks and mitigations

- **Complex permissions:** maintain explicit permission matrix + tests.
- **Workflow/state drift:** centralize state machines and transition validation.
- **Legal/moderation complexity:** auditable case model and manual-review fallbacks.
- **Billing sync issues:** webhook-driven reconciliation + idempotent handlers.
- **Asset handling costs:** validation, lifecycle policies, and CDN caching.

## Open architecture decisions (to formalize as ADRs)

- Search backend (Postgres FTS vs OpenSearch/Meilisearch/Typesense)
- Queue/worker stack (BullMQ/Temporal/etc.)
- AI provider abstraction and data retention policy
- Real-time updates strategy (polling/SSE/WebSocket) for workspace boards
- Multi-region/CDN strategy for media delivery
