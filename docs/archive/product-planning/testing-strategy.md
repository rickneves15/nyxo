# NYXO — Testing Strategy (Final Version)

**Status:** Draft
**Last updated:** 2026-12-17

## Purpose

Define the testing and quality strategy for the complete NYXO product across web UI, API/services, workflows, integrations, and operations.

## Quality goals

- Prevent regressions in critical flows (auth, reading, workflow, publishing, moderation, billing).
- Validate permissions and data isolation.
- Ensure UI states and accessibility are covered before release.
- Provide confidence for incremental rollout via CI/CD.

## Test levels

### 1. Static checks (CI, every PR)
- Linting (ESLint) and formatting checks.
- TypeScript type checking.
- Schema/contract validation where applicable.
- Secret scanning and dependency vulnerability scanning.

### 2. Unit tests
- Domain rules (state transitions, permissions helpers, validators).
- Utility functions (formatters, mappers, guards).
- Pricing/entitlement calculations (deterministic cases).

### 3. Integration tests (API/service + DB)
- Auth flows (signup/login/verify/reset/session revoke).
- RBAC/authorization checks by role and resource scope.
- Catalog/release/task/asset/publishing workflows.
- Moderation case actions and audit log writes.
- Billing webhook handling (idempotency, state sync).
- Notification generation and preference filtering.

### 4. End-to-end tests (web)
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

### 5. Visual/UI state tests (Figma parity support)
- Component/page stories or screenshot tests for key states (loading/empty/error/no-permission/success/partial).
- Responsive viewport checks (mobile/tablet/desktop).
- Dark/light theme checks.
- Design token conformance (colors/typography/spacing/radius) via review checklist.

### 6. Accessibility tests
- Automated checks (axe) in CI for key pages/components.
- Manual keyboard navigation checks for critical flows.
- Screen-reader smoke tests (NVDA/VoiceOver) for reader, auth, forms, dialogs.
- Focus management checks for modals/drawers/palette.

### 7. Performance tests
- API load tests for search, reader metadata, workspace lists.
- Frontend performance budgets (LCP/INP/CLS targets) on representative pages.
- Upload and media pipeline stress tests (large files, concurrent uploads).
- Queue/job throughput and lag tests.

### 8. Security tests
- Authorization tests (IDOR/object-level access).
- Auth/session tests (expiry, revocation, CSRF as applicable).
- Upload validation tests (type/size/malicious payload handling).
- Rate limiting/abuse tests (login, report, upload endpoints).
- Dependency and container/image scanning.

### 9. Reliability / operational tests
- Backup/restore drill (DB + object storage metadata).
- Failover/degradation scenarios (storage unavailable, email provider down, Stripe webhook delay).
- Idempotency/retry tests for jobs and webhooks.

## Test environments

| Environment | Purpose | Data |
|---|---|---|
| Local | Developer fast feedback | Seeded fixtures/local DB |
| CI | Automated PR validation | Ephemeral test DB/storage mocks/services |
| Staging | Pre-prod integration/UAT | Sanitized seed + realistic test data |
| Production | Live system | Real data; smoke/monitoring only |

## Test data strategy

- Deterministic seed scripts for core personas/teams/series/releases.
- Factories/builders for integration tests.
- Public-domain sample content for reader/workflow flows.
- Synthetic billing/moderation cases in staging (no real PII/payment data).

## Traceability

- Requirements (`FR/NFR/BR/LR`) map to features and UI IDs.
- UI IDs (`docs/design/ui-interface-inventory.md`) map to E2E/visual test cases.
- Critical bugs/regressions link to GitHub issues and affected requirement/UI IDs.

## Quality gates (release)

A release candidate must pass:
- All CI static checks
- Unit + integration suites
- E2E smoke suite on staging
- No open critical/high severity security or data-loss bugs
- Accessibility smoke checks for changed critical flows
- Migration/rollback plan verified for schema changes

## Special test focus by domain

- **Reader:** layout modes (RTL/LTR/vertical), progress resume, blocked/unavailable states.
- **Workflow:** state transitions, rejection/reopen loops, audit trail integrity.
- **Publishing:** visibility/entitlements enforcement, scheduled publish accuracy.
- **Moderation:** case permissions, SLA timers, action side effects, auditability.
- **Billing:** webhook idempotency, plan/seat changes, dunning/payment failure states.
- **AI:** human-review gate (no auto-apply), quota/limit handling, failure fallbacks.

## Ownership and cadence

- Developers: unit/integration tests with feature work.
- QA/product review: E2E/UAT checklists per release.
- Design review: Figma parity checks for UI states/responsiveness.
- Ops/security: periodic restore drills, dependency scans, access reviews.
