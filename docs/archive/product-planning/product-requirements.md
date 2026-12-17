# NYXO — Product Requirements (Final Version)

**Status:** Draft
**Last updated:** 2026-12-17

## 1. Product summary

NYXO is a web platform for manga/manhwa/webtoon scanlation operations and reading. It connects catalog, team collaboration, production workflow, QA, publication, and reader consumption in one product.

## 2. Goals

- Provide an end-to-end workflow from chapter production to publication and reading.
- Make ownership, progress, QA decisions, and publication state traceable.
- Support both operational users (scanlation teams/admin/moderation) and readers.
- Support monetization (team subscriptions and reader premium/early access) and legal/trust operations.
- Provide a complete, design-ready UI scope for Figma before implementation.

## 3. Non-goals (for this planning baseline)

- Native mobile app implementation (iOS/Android).
- Defining final legal/tax jurisdiction decisions without validation.
- Requiring AI features for core workflow completion (AI is assistive).

## 4. Personas and roles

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

## 5. Functional requirements (FR)

### 5.1 Public / discovery / reading
- **FR-PUB-001:** The system shall provide a public home with discovery sections (featured, latest updates, popular/trending, recommendations/editorial, recently added, self-published/originals, seasonal highlights, staff picks, news, active groups/teams when available).
- **FR-PUB-002:** The system shall provide search and filtering for series/chapters (text, tags/genres/themes, status, sort, pagination).
- **FR-PUB-003:** The system shall provide series detail pages with metadata, chapters list, and follow/reading CTAs.
- **FR-PUB-004:** The system shall provide chapter/release pages with metadata, availability state, and reader entry.
- **FR-PUB-005:** The system shall provide a web reader supporting page mode (RTL/LTR) and long-strip/vertical mode.
- **FR-PUB-006:** The system shall support reading position resume for authenticated users (and local fallback behavior defined in UI/spec).
- **FR-PUB-007:** The system shall provide public institutional/legal/help pages (about, contact, terms, privacy, DMCA/copyright, content policy, transparency report, help/FAQ).

### 5.2 Auth / account / preferences
- **FR-AUTH-001:** Users shall be able to sign up, sign in, sign out, and recover passwords.
- **FR-AUTH-002:** The system shall support email verification and resend verification flows.
- **FR-AUTH-003:** Authenticated users shall manage profile, preferences (language/theme/reader defaults), notifications, privacy, and security settings.
- **FR-AUTH-004:** The system shall provide active session visibility and session revocation.
- **FR-AUTH-005:** The system shall support account deletion/deactivation request flow with clear consequences.

### 5.3 Reader personalization
- **FR-READ-001:** The system shall provide reading history with remove/clear actions.
- **FR-READ-002:** The system shall provide following/subscriptions for series and updates feed.
- **FR-READ-003:** The system shall provide library statuses (reading, plan to read, completed, on hold, dropped) and favorites.
- **FR-READ-004:** The system shall support custom lists/collections (create/edit/delete/add/remove/reorder as designed).

### 5.4 Scanlation / team workspace
- **FR-TEAM-001:** Users shall be able to apply to become scanlators.
- **FR-TEAM-002:** Team admins shall manage teams, members, roles, and invites.
- **FR-TEAM-003:** The system shall support series-scoped assignment (project leader/member assignments).
- **FR-TEAM-004:** The system shall provide a team dashboard and operational views (active releases, pending actions).

### 5.5 Catalog and metadata operations
- **FR-CAT-001:** Authorized users shall create/edit series and chapter metadata.
- **FR-CAT-002:** The system shall support genres/tags/themes/credits and metadata relations.
- **FR-CAT-003:** The system shall support duplicate detection warnings and merge workflows (admin/catalog ops).
- **FR-CAT-004:** The system shall support cover/media management and public/private visibility controls.

### 5.6 Production workflow
- **FR-PROD-001:** Teams shall create chapter releases for a series/chapter/language context.
- **FR-PROD-002:** The system shall support a configurable workflow-stage model for full product scope (pilot fixed stages remain a valid baseline template).
- **FR-PROD-003:** Teams shall create/assign/update tasks by stage/release.
- **FR-PROD-004:** The system shall support asset upload, preview, versioning, replacement, and metadata.
- **FR-PROD-005:** The system shall track release/task/asset status transitions with auditability.

### 5.7 QA / review / correction
- **FR-QA-001:** Authorized reviewers shall review releases/pages and annotate issues.
- **FR-QA-002:** Reviewers shall approve or reject/request corrections.
- **FR-QA-003:** Rejections shall route work back for correction with traceable reasons.
- **FR-QA-004:** Corrections shall preserve release identity/URL continuity when republishing corrected content.

### 5.8 Publishing and access control
- **FR-PUBLSH-001:** Authorized users shall publish approved releases immediately or schedule publication.
- **FR-PUBLSH-002:** The system shall support visibility/access states (private/unlisted/public as defined; including restricted access windows).
- **FR-PUBLSH-003:** The system shall support unpublish/takedown/block states with reason and audit trail.
- **FR-PUBLSH-004:** The reader/public pages shall reflect availability states (scheduled, unavailable, blocked, removed).

### 5.9 Partnerships
- **FR-PART-001:** Platform admins shall manage partnership requests and records.
- **FR-PART-002:** The system shall support publisher/partner pages and claimed-series relations.
- **FR-PART-003:** The system shall support rights-claim submission/handling workflows.

### 5.10 Moderation / trust & safety / legal ops
- **FR-MOD-001:** Users/rights holders shall submit reports/claims (copyright/DMCA, TIDA, quality, inappropriate content).
- **FR-MOD-002:** Staff shall triage cases in a unified queue with SLA/priority tracking.
- **FR-MOD-003:** Staff shall apply moderation actions (dismiss, warn, request correction, block release, restore, strike/suspend actions as policy allows).
- **FR-MOD-004:** The system shall track account/team standing and strike history with expiry rules.
- **FR-MOD-005:** The system shall support counter-notice and legal-case communication timelines.
- **FR-MOD-006:** The system shall produce transparency-report data and publishable report records.

### 5.11 Platform admin
- **FR-ADM-001:** Admins shall manage users, applications, teams, and roles.
- **FR-ADM-002:** Admins shall manage global catalog visibility and operational overrides.
- **FR-ADM-003:** Admins shall manage platform settings, feature flags, and integrations/webhooks.
- **FR-ADM-004:** Admins shall view audit logs and operational health (jobs/queues/storage).

### 5.12 Billing / monetization
- **FR-BILL-001:** The system shall present plans/pricing and support team subscription checkout/management.
- **FR-BILL-002:** The system shall support seat/extra-member management and billing history/invoices/payment methods.
- **FR-BILL-003:** The system shall support reader premium/early-access monetization flows (paywall, subscription management, access windows).
- **FR-BILL-004:** The system shall handle payment failure/past-due states with recovery actions.

### 5.13 Notifications
- **FR-NOTIF-001:** The system shall provide an in-app notification inbox and notification context/deep links.
- **FR-NOTIF-002:** Users shall manage personal notification preferences.
- **FR-NOTIF-003:** Team admins shall manage team operational notification routing (role-based).
- **FR-NOTIF-004:** The system shall support system announcements.

### 5.14 AI / OCR / translation assistance
- **FR-AI-001:** The system shall provide AI assistance entry points in production workflows.
- **FR-AI-002:** The system shall support OCR and translation-suggestion workflows with human review before apply.
- **FR-AI-003:** The system shall provide AI usage history and admin/team controls (enablement/limits/policy).

## 6. Non-functional requirements (NFR)

### 6.1 Usability and accessibility
- **NFR-UX-001:** Web UI shall be responsive across mobile/tablet/desktop breakpoints.
- **NFR-UX-002:** UI shall support dark and light themes.
- **NFR-UX-003:** UI shall target WCAG 2.1 AA compliance.
- **NFR-UX-004:** All critical flows shall provide loading, empty, error, success, and no-permission states.

### 6.2 Performance
- **NFR-PERF-001:** Public pages and reader shall be optimized for fast perceived loading (skeletons/SSR/streaming where applicable).
- **NFR-PERF-002:** Search/filter interactions shall provide responsive feedback (<500ms perceived UI response for local UI actions; server targets defined in SLOs).
- **NFR-PERF-003:** Uploads shall show progress and support retry for recoverable failures.

### 6.3 Security and privacy
- **NFR-SEC-001:** All protected endpoints/actions shall enforce authentication and role/permission authorization.
- **NFR-SEC-002:** Sensitive actions shall be auditable (who/when/what/target/outcome).
- **NFR-SEC-003:** PII and secrets shall be protected in transit and at rest.
- **NFR-SEC-004:** File uploads shall be validated (type/size/malware scanning strategy) before trusted use.

### 6.4 Reliability and observability
- **NFR-REL-001:** Critical workflows (auth, upload, publish, billing, moderation actions) shall emit structured logs and metrics.
- **NFR-REL-002:** System shall provide error tracking and operational alerts.
- **NFR-REL-003:** Backups and restore procedures shall be documented and tested.

### 6.5 Maintainability and scalability
- **NFR-MAINT-001:** Codebase shall follow modular boundaries and documented ADRs.
- **NFR-MAINT-002:** Schema and API changes shall be versioned/migrated safely.
- **NFR-MAINT-003:** Feature flags shall support controlled rollout for risky features.

## 7. Business requirements (BR)

- **BR-001:** NYXO shall support a B2B team subscription model (baseline pricing hypothesis: USD 29/month/team up to 10 members + USD 5/extra member; validate before charging).
- **BR-002:** NYXO shall support reader premium/early-access monetization as a product capability.
- **BR-003:** NYXO shall support publisher/partnership workflows and claim handling.
- **BR-004:** NYXO shall provide trust/safety operations to reduce legal/reputation risk.
- **BR-005:** NYXO shall provide operational visibility (admin metrics/logs/health) for platform management.

## 8. Legal / policy / compliance requirements (LR)

- **LR-001:** Provide DMCA/copyright and rights-holder reporting channels.
- **LR-002:** Support TIDA and inappropriate-content/quality reporting categories (policy scope as approved/validated).
- **LR-003:** Support case SLA tracking, notices, counter-notice flow, and auditable outcomes.
- **LR-004:** Support release-level blocking/removal and restoration flows.
- **LR-005:** Publish transparency reports on a defined cadence (A5 baseline: semiannual).
- **LR-006:** Legal deadlines/automation and jurisdiction-specific behavior require legal validation before enforcement automation.

## 9. Core business rules (selected)

- A `Chapter` is canonical series content; a `ChapterRelease` is a team/language-specific publication candidate/release.
- A release is the primary unit for workflow, QA, publishing, moderation actions, and reader access.
- Correction/republication should preserve release identity/URL continuity where applicable.
- Private/unpublished/restricted content must not leak to unauthorized users.
- Moderation actions and permission-sensitive admin actions must be auditable.
- AI output is advisory and requires human review before application/publication.

## 10. Acceptance criteria (product-level)

- All interfaces in `docs/design/ui-interface-inventory.md` have Layer 2 detailing (completed).
- Figma designs can be created for all in-scope interfaces without missing required states/roles/feedback.
- Engineering docs define requirements, architecture, testing, infra, and security baselines for implementation planning.
- Critical flows (discover → read, auth, team workflow → QA → publish, moderation case, billing) are fully specified at product/UX level.
