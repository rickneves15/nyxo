# NYXO — Product Documentation

- **Status:** Active planning baseline
- **Last updated:** 2026-12-18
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

When delivery priorities conflict, address the bottleneck that prevents teams from reliably producing, reviewing, or publishing releases first. Reader capabilities remain part of the product scope.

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
- **FR-PUB-008:** Offer continuous reading through vertical scrolling and by advancing past the last page in paged layouts. Consider only the reader's selected languages for the next chapter or part, even after a direct link opened a release outside that selection. Within the selected languages, continue in the current language and team if possible. Otherwise, continue automatically only when there is exactly one eligible alternative in the current language. If there are multiple same-language alternatives, let the reader choose. If only other selected languages are available, offer them for explicit selection. Pause at a missing or inaccessible chapter or part; moving beyond the gap requires an explicit action.
- **FR-PUB-009:** Let readers select multiple release languages independently of the interface language. Store the selection in the account for signed-in readers and in the browser for guests. Apply it wherever a reader-facing feature filters chapters or release updates, including chapter listings, discovery updates, following, and notification eligibility. Do not hide a work from a shared or thematic list merely because it has no release in the selected languages. When a reader opens the work, filter its release listing using that reader's language selection. A direct link to an otherwise accessible release works even if its language is not selected; opening it does not change the reader's preferences.

#### 5.2 Auth / account / preferences
- **FR-AUTH-001:** Users shall be able to sign up, sign in, sign out, and recover passwords.
- **FR-AUTH-002:** The system shall support email verification and resend verification flows.
- **FR-AUTH-003:** Authenticated users shall manage profile, preferences (language/theme/reader defaults), notifications, privacy, and security settings.
- **FR-AUTH-004:** The system shall provide active session visibility and session revocation.
- **FR-AUTH-005:** The system shall support account deletion or deactivation requests with clear consequences. When deleting a contributor's account, remove or anonymize personal data according to applicable policy and remove the visible profile. Preserve releases, submitted files, and the minimum operational history that the team or platform must retain.
- **FR-AUTH-006:** A reader can export their own account data, preferences, library, and reading history after identity verification. A personal export does not grant access to private team files, team records, or other users' data; team exports require separate authorization.

#### 5.3 Reader personalization
- **FR-READ-001:** Provide opt-in account reading history with remove and clear actions. Turning history off stops recording new account reading activity without deleting existing records. Clearing existing history is a separate action.
- **FR-READ-002:** The system shall provide following/subscriptions for series and updates feed.
- **FR-READ-003:** The system shall provide library statuses and favorites according to the [domain model](#domain-and-data-model).
- **FR-READ-004:** The system shall support custom lists and collections (create, edit, delete, add, remove, reorder, and share). Works remain visible in a shared or thematic list regardless of their available release languages; the reader's filter applies when entering a work and looking at its chapters.

#### 5.4 Scanlation / team workspace
- **FR-TEAM-001:** Users shall be able to apply to become scanlators. A user can receive a team invitation before approval, but production workspace access requires platform approval as a scanlator and that user's acceptance of the team invitation.
- **FR-TEAM-002:** Team admins shall manage teams, members, roles, and invitations. When membership ends, revoke access granted through it immediately, preserve submitted work and contribution history, and make open tasks available for reassignment.
- An active team must have at least one active Team Admin. The last administrator must transfer the role to another active member before voluntarily leaving an active team or stepping down. Platform-assisted recovery when the only administrator loses account access must be audited.
- If the last administrator requests account deletion, transfer administration to another willing active member when possible. Otherwise, archive the team and record the decision so the request can proceed without leaving an active team without an administrator.
- A team invitation expires seven days after issue and can be revoked. An invitation may await scanlator approval, but an expired or revoked invitation cannot grant membership. Issue a new invitation if the original expires.
- **FR-TEAM-003:** The system shall support assignments scoped to a `Serie`. A Project Leader can manage releases and tasks for the assigned work. QA approval and publishing are separate permissions; leading a work grants neither automatically. A team may explicitly delegate publishing only for the assigned work.
- Only a Team Admin can appoint a Project Leader or grant QA or publishing authority. Assigning a task does not grant a role; Project Leaders assign work to people already authorized for the relevant scope.
- **FR-TEAM-004:** The system shall provide a team dashboard and operational views (active releases, pending actions).
- **FR-TEAM-005:** An approved scanlator can request a new team. The team is created only after Platform Admin approval, and the requester becomes its first Team Admin.
- **FR-TEAM-006:** Closing or archiving a team stops new production work and cancels scheduled publications that have not run. Preserve work in progress without publishing it. Existing public releases and their URLs remain available unless explicitly withdrawn or restricted under the normal moderation or access rules.

#### 5.5 Catalog and metadata operations
- **FR-CAT-001:** An authorized scanlation team can register a missing `Serie`, chapter, or part in the shared catalog without prior manual platform approval. Teams can propose changes to existing shared metadata for platform review and manage their own release metadata within their permissions.
- **FR-CAT-002:** The system shall support genres/tags/themes/credits and metadata relations.
- **FR-CAT-003:** The system shall support duplicate detection and reviewed merges. When a work, edition, chapter, and optional part match unambiguously, reuse the canonical chapter or part even if teams register it concurrently. Each team may create its own release. A similar title or matching number alone flags a possible duplicate for review without merging it. If reconciling canonical records would make two existing releases collide, route the case for catalog review. Do not automatically select a survivor or invalidate existing reader URLs.
- **FR-CAT-004:** The system shall support cover/media management and public/private visibility controls.
- **FR-CAT-005:** The catalog shall support numbered parts, such as `1.1` and `1.2`, as normal entries in the chapter sequence. Chapter and part numbers represent separate ordinals: `1.10` is distinct from `1.1` and follows `1.9`. Each part can be produced, reviewed, published, linked, and tracked independently. Reading one part does not mark another as read. The reader does not require a separate choice between a whole-chapter format and a parts format.

#### 5.6 Production workflow
- **FR-PROD-001:** Teams shall create chapter releases for a series/chapter/language context.
- **FR-PROD-002:** Teams shall be able to configure workflows around the mandatory QA stage. A workflow change applies to new releases by default. An in-progress release keeps the workflow it started with unless an authorized operator explicitly moves it to the revised workflow.
- **FR-PROD-003:** Teams shall create/assign/update tasks by stage/release.
- **FR-PROD-004:** The system shall support asset upload, preview, versioning, replacement, and metadata. For a partially failed batch, preserve successful files and allow failed files to be retried without duplicating the successful uploads. Block a workflow transition if a required page for that transition is still missing.
- Each release defines its own ordered list of expected final pages; the canonical chapter's page count does not control release completeness. QA verifies that the release's expected pages are present and ordered correctly.
- Concurrent uploads for the same page and asset type must not silently overwrite an accepted file. Keep the accepted file, report the conflict, and require an explicit replacement by an authorized actor. Retrying an already successful upload after a lost response must not replace or duplicate the file.
- **FR-PROD-005:** The system shall track release/task/asset status transitions with auditability.

#### 5.7 QA / review / correction
- **FR-QA-001:** Authorized reviewers shall review releases/pages and annotate issues.
- **FR-QA-002:** Authorized reviewers shall record approval or rejection with any required correction. Teams can allow a contributor to review a release or require a separate reviewer. QA remains mandatory under both configurations.
- **FR-QA-003:** Rejections shall route work back for correction with traceable reasons.
- **FR-QA-004:** Corrections shall preserve the release ID and reader URL. A page-only correction requires re-review of the changed page while preserving approvals of unaffected pages. A page count or ordering change also requires review of the affected sequence. Continue serving the previously approved version during re-review unless a separate restriction applies.

#### 5.8 Publishing and access control
- **FR-PUBLSH-001:** Authorized users shall publish approved releases immediately or schedule publication. At the scheduled time, verify that the intended content still has valid QA approval and no applicable block. If either check fails, hold publication and notify the responsible team.
- Scanlation teams may publish releases that meet QA, publishing-permission, and visibility requirements. NYXO does not pre-clear releases for copyright. Copyright notices and takedown requests are handled after publication.
- **FR-PUBLSH-002:** The system shall support visibility/access states (private/unlisted/public as defined; including restricted access windows).
- An authorized team can produce, review, and privately publish a release for a `Serie` that is not public. An eligible public release makes the `Serie` discoverable without a separate platform approval. Other releases remain private unless an authorized actor changes their visibility. If moderation later blocks all chapter content, the public `Serie` page stays available.
- **FR-PUBLSH-003:** The system shall support unpublish/takedown/block states with reason and audit trail. A voluntary unpublish stops public reading at the same release URL, which continues to identify the release and report it as unavailable. Authorized team members retain workspace access to the work and its history subject to separate restrictions. Republishing uses the same URL and rechecks QA approval for the version being made live and any applicable blocks.
- Unpublishing is separate from deleting files or records. Preserve production assets and their history when a release is unpublished; deletion is a separate action governed by the applicable retention policy.
- **FR-PUBLSH-004:** The reader and public pages shall reflect availability states (scheduled, unavailable, blocked, removed). When a reader opens a blocked release directly, preserve its URL and offer an accessible alternative release if one exists. Do not redirect the reader to a different release from that URL.

#### 5.9 Partnerships
- **FR-PART-001:** Platform admins shall manage partnership requests and records.
- **FR-PART-002:** The system shall support publisher/partner pages and claimed-series relations.
- **FR-PART-003:** The system shall support rights-claim submission/handling workflows.
- **FR-PART-004:** A jointly produced `ChapterRelease` can credit multiple contributing scanlation teams. For each release, the lead team identifies the teams that contributed; each team confirms its own credit before it is displayed publicly. Pending credits remain visible internally and do not block publication. The lead team can add a confirmed credit to a live release without reopening page QA. It submits content and corrections for QA, publishes, and republishes. Other credited teams can request a correction without changing the published release directly.
- **FR-PART-005:** A scanlation team can invite one or more other teams to a partnership and acts as the lead team. Its scope can cover one or more works or a standalone canonical chapter. Each invitee accepts independently. The first acceptance activates the partnership, and pending invitees receive access only after accepting. An expansion requires each affected partner's acceptance before its access expands; the previously accepted scope remains in effect while the change is pending.
- **FR-PART-006:** Members of an accepted partner team can receive tasks and submit production assets for assigned work within the partnership scope. This access does not extend to unrelated work in the lead team's workspace or grant publishing authority. A departing team loses access through the partnership and cannot receive new assignments. Preserve contribution history and existing public credits; credit corrections follow a separate process.

#### 5.10 Moderation / trust & safety / legal ops
- **FR-MOD-001:** Users/rights holders shall submit reports/claims (copyright/DMCA, TIDA, quality, inappropriate content).
- **FR-MOD-002:** Staff shall triage cases in a unified queue with SLA/priority tracking and review a report before blocking content. Intake alone does not apply a block.
- **FR-MOD-003:** Staff shall apply moderation actions (dismiss, warn, request correction, block chapter content, restore, strike/suspend actions as policy allows). A block may target a specific `ChapterRelease` (one team's version in one language) or all releases of a canonical `Chapter`. A case may cover one, several, or all chapters of a `Serie`. The public `Serie` page remains available even when all of its chapters are blocked.
- **FR-MOD-004:** The system shall track account/team standing and strike history with expiry rules.
- **FR-MOD-005:** The system shall support counter-notices and a case communication timeline. On a block or restoration, notify the affected team of the reason, affected content, and any available next step. Show the reporter only the progress and outcome they are allowed to see. Keep private data and internal case notes out of external updates.
- **FR-MOD-006:** The system shall produce transparency-report data and publishable report records.

#### 5.11 Platform admin
- **FR-ADM-001:** Admins shall manage users, applications, teams, and roles.
- **FR-ADM-002:** Admins shall manage global catalog visibility and operational overrides.
- **FR-ADM-003:** Admins shall manage platform settings, feature flags, and integrations/webhooks.
- **FR-ADM-004:** Admins shall view audit logs and operational health (jobs/queues/storage).

#### 5.12 Billing / monetization
- **FR-BILL-001:** The system shall present plans/pricing and support team subscription checkout/management.
- **FR-BILL-002:** The system shall support seat management, billing history, invoices, and payment methods. Count active direct memberships toward a team's seats. Pending invitations and contributors working through a partnership do not consume seats in the lead team's subscription unless they also hold active direct memberships there.
- When no paid seat is available, accepting an invitation cannot activate the membership or create a charge. Keep the invitation pending while it remains valid. A Team Admin can free a seat or approve an additional seat after seeing the cost.
- Reject a seat reduction below the number of active members. An authorized Team Admin must explicitly end enough memberships before confirming the reduction. Apply normal membership revocation, contribution preservation, and task reassignment rules.
- **FR-BILL-003:** The system shall support reader premium/early-access monetization flows (paywall, subscription management, access windows). Reader cancellation stops renewal and preserves benefits through the paid term, subject to each content item's continued eligibility and any active access restriction.
- At the configured end of a paid early-access window, make the release free only if the intended content still has valid QA approval, public distribution authorization, and no applicable block. If a check fails, keep public access restricted and notify the responsible team.
- A failed Reader Premium renewal does not shorten the current paid term. Notify the reader and let them recover payment. Access for a new term starts only after the payment provider confirms that term's payment.
- **FR-BILL-004:** On the first confirmed failure for an outstanding team payment, notify the billing contacts and start a seven-day grace period during which the workspace stays active. If the grace period expires without payment, make the production workspace read-only while preserving billing management and authorized data exports. Keep existing public releases available under their normal publication and moderation rules. Pause upcoming scheduled publications and require an authorized team member to reschedule after payment is resolved.
- Voluntary team cancellation stops renewal and preserves production access through the end of the paid term. When the term ends, apply the same read-only, export, public-release, and scheduled-publication rules as a payment suspension.

#### 5.13 Notifications
- **FR-NOTIF-001:** The system shall provide an in-app notification inbox and notification context/deep links.
- **FR-NOTIF-002:** Users shall manage personal notification preferences.
- **FR-NOTIF-003:** Team admins shall manage team operational notification routing (role-based).
- **FR-NOTIF-004:** The system shall support system announcements.
- **FR-NOTIF-005:** Notify a reader who follows a work only when a release matches a selected language and notification preferences. Create one notification per reader and canonical chapter or separately published part on the first eligible release. Additional eligible translations update the available options without sending another chapter notification. A publication in an unselected language does not trigger a notification. Language changes update listings immediately and apply to future publications, with no retroactive notifications or deletion of existing inbox history. This filter does not apply to unrelated account, system, or team operational notices.

#### 5.14 AI / OCR / translation assistance
- **FR-AI-001:** The system shall provide AI assistance entry points in production workflows.
- **FR-AI-002:** The system shall support OCR and translation-suggestion workflows with human review before apply.
- **FR-AI-003:** OCR and AI translation are disabled by default. A Team Admin can enable them for all works in the team's workspace or for selected works after seeing what data is sent, how it is handled, and what usage limits apply. Enablement does not expand a member's access to any work. The system shall provide usage history and applicable controls and limits.
- **FR-AI-004:** A work-specific setting takes precedence over the team's default, within platform policy. All AI operations performed for a team use its shared quota. Warn before the quota is exhausted and refuse new AI requests at the limit. Do not charge overages automatically; manual production remains available.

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
- **NFR-SEC-005:** Require two-factor authentication for Platform Admin accounts, operators with permission to block or restore content, and accounts with production infrastructure access.

#### 6.4 Reliability and observability
- **NFR-REL-001:** Critical workflows (auth, upload, publish, billing, moderation actions) shall emit structured logs and metrics.
- **NFR-REL-002:** System shall provide error tracking and operational alerts.
- **NFR-REL-003:** Backups and restore procedures shall be documented and tested.
- **NFR-REL-004:** Target 99.9% monthly availability for public reading. Measure successful access to eligible chapter releases through the reader and the ability to load their published page images, so an image delivery failure counts against the target.
- **NFR-REL-005:** For major incidents, target at most one hour of lost changes (recovery point objective) and restore critical workflows within four hours (recovery time objective). Verify both targets before opening access broadly.
- **NFR-REL-006:** A provider outage must leave unrelated workflows usable. Expose dependent operations as pending or failed according to their outcome, retain delivery failures for operational follow-up, and never confirm a payment without payment-provider confirmation. Manual production remains available when AI assistance is unavailable.

#### 6.5 Maintainability and scalability
- **NFR-MAINT-001:** Codebase shall follow modular boundaries and documented ADRs.
- **NFR-MAINT-002:** Schema and API changes shall be versioned/migrated safely.
- **NFR-MAINT-003:** Feature flags shall support controlled rollout for risky features.

### 7. Business requirements (BR)

- **BR-001:** NYXO shall support a B2B team subscription model via Stripe. [A4](https://github.com/rickneves15/nyxo/issues/18) records the pricing hypothesis: USD 29 per month per team for up to 10 members, plus USD 5 per additional member. Validate pricing and tax treatment before charging.
- **BR-002:** The team subscription pays for production tools and does not change reader access. Reader Premium and paid early access may include only releases with documented, express commercial authorization for that use.
- The team subscription and Reader Premium have independent commercial readiness decisions. Team billing can open once its value and charging requirements are validated, while the reader offering remains gated on sufficient commercially authorized content and its own validation.
- **BR-003:** NYXO shall support publisher/partnership workflows and claim handling.
- **BR-004:** NYXO shall provide trust/safety operations to reduce legal/reputation risk.
- **BR-005:** NYXO shall provide operational visibility (admin metrics/logs/health) for platform management.

Publisher revenue sharing (including the 70/30 proposal in A4) and the operating entity/jurisdiction are open business decisions.

### 8. Legal / policy / compliance requirements (LR)

- **LR-001:** Provide DMCA/copyright and rights-holder reporting channels.
- **LR-002:** Support TIDA and inappropriate-content/quality reporting categories (policy scope as approved/validated).
- **LR-003:** Support case SLA tracking, notices, counter-notice flow, and auditable outcomes.
- **LR-004:** Support blocking, removal, and restoration of affected chapter content after case review. Copyright blocks and restorations require an explicit rights-enforcement permission. Record the decision-maker, reason, and affected `ChapterRelease` or canonical `Chapter` scope for each action.
- **LR-005:** Publish transparency reports on a defined cadence (A5 baseline: semiannual).
- **LR-006:** Legal deadlines/automation and jurisdiction-specific behavior require legal validation before enforcement automation.

Record whether a chapter-wide or work-wide decision covers only existing content or explicitly extends to future releases or chapters. A new publication follows the normal publishing rules unless it falls within an active block. Cases retain independent decisions: lifting one block never overrides a separate applicable block. Access resumes only when all applicable blocks are lifted or no longer apply and the ordinary publication conditions are met.

The [content policy decision](https://github.com/rickneves15/nyxo/issues/19) sets operational triage targets of 24 hours for copyright/TIDA and 72 hours for other reports. A 48-hour correction window applies to quality and inappropriate-content cases, excluding copyright and TIDA. Standing expires after 90 days by default, 180 days for copyright/TIDA and 30 days for quality. A block denies access to the affected chapter content and preserves its catalog metadata. Validate the proposed 10-business-day restoration rule, applicable notice deadlines, and invalidation of cached asset access before automating legal actions.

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
3. Authorized staff review the case and record the action and its scope.
4. If the decision blocks chapter content, access changes for the affected chapters. The public `Serie` page stays available.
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
| TeamCreationRequest | An approved scanlator's request to start a team, decided by a Platform Admin | requester, decision, resulting team when approved |
| TeamInvitation | Time-limited invitation for a user to join a team. Membership requires an approved scanlator accepting a valid invitation. | team, invitee, expiration |
| ProjectLeaderAssignment | Project leadership granted within one team's work on one `Serie` | team, active member, `Serie` |
| `Serie` | Platform-owned canonical work record | chapters, metadata, followers, team associations |
| Chapter | One canonical chapter of a work and edition, shared across translations of that same chapter. Translation language is not part of its identity. | `Serie`, chapter releases |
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
| Partnership | Collaboration led by the scanlation team that invites one or more other teams. Its scope covers one or more `Serie` records or a standalone `Chapter`. The lead team owns the jointly produced releases; accepted teams can contribute within scope. | lead team, independently accepted invitations, scoped works or chapter |
| Subscription | Team or reader subscription | owner (team/user) + plan |
| Invoice/Payment | Billing records | subscription |
| Notification | In-app notification | recipient + event target |
| AuditEvent | Immutable action/event log | actor + target + metadata |
| ReadingHistory | Opt-in progress keyed by user and canonical chapter; records the last release read for exact resumption | user, `Chapter`, last `ChapterRelease` |
| LibraryEntry | User's optional reading status and independent favorite flag for a work | user, `Serie` |

### Important relationships and invariants

- A **Serie** has many **Chapters**. It enters the public catalog when it has its first eligible public release; private work alone does not expose it.
- A **Chapter** may have many **ChapterReleases**, including several releases in the same language from different teams. Translations of the same chapter in the same edition reference one canonical `Chapter`; each `ChapterRelease` records its translation language.
- For a given chapter or part and release language, each team has at most one `ChapterRelease` ([ADR-004](adr/ADR-004-serie-release-model.md)). A revision by that team follows the correction flow and preserves the existing release ID and URL.
- A **ChapterRelease** has tasks, assets, QA reviews, and publication state/history.
- A correction updates the same `ChapterRelease` and preserves its reader URL. Keep the approved pages live during re-review unless a separate access restriction applies.
- The default production workflow is Draft → Translation → Cleaning → Typesetting → QA → Approved → Published. Keep the current workflow stage separate from release and publication status. Configurable workflows must keep a mandatory QA stage.
- Production images accept JPEG, PNG, or WebP up to 50 MiB with at least 800 pixels on the short side. The non-image `translated_text` contract remains open.
- A `Serie` supplies the reading layout unless a `ChapterRelease` overrides it. Layout and source art color are independent.
- A `LibraryEntry` supports `reading`, `on_hold`, `plan_to_read`, `dropped`, `completed`, and `re_reading`. A read marker applies across releases of the same canonical `Chapter`; resumption still uses the last release read.
- Publisher relationships and rights claims are separate concepts from a team `Partnership`. Teams cannot see each other's in-progress work by default. Public attribution identifies contributors; it does not itself grant control of the release.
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

#### Confirmed permissions

| Actor | Can act on | Scope and conditions |
|---|---|---|
| Approved scanlator | Request a new team and accept a valid team invitation | Scanlator approval alone does not grant access to a team's workspace. |
| Team Admin | Manage team settings, members, and invitations; appoint Project Leaders and grant QA or publishing permissions; manage team releases | Limited to the admin's team. The team must retain an active administrator. |
| Project Leader | Manage releases and assign tasks to eligible participants for an assigned `Serie` | Task assignment does not grant roles. QA and publishing are separate permissions. A publishing delegation for one work does not apply to another. |
| Accepted partner contributor | Complete assigned tasks and submit production assets | Requires accepted scope and assigned work. Publication and correction transitions stay with the lead team. |
| Community Moderator | Receive, classify, and route copyright cases | Blocking and restoring on copyright grounds require separate rights-enforcement permission. |
| Operator with rights-enforcement permission | Decide copyright blocks or restorations | Requires case review and an auditable reason and scope. |
| Platform Admin | Approve team creation, recover team administration, manage global settings | Record administrative recovery actions. |

Platform administration does not grant routine access to a team's private assets. Exceptional access requires a support or moderation case, explicit authorization, limited content scope, and expiry. Record the case, reason, scope, and actor who accessed the material. Team membership and partnership revocation rules continue to apply to ordinary access.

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
- Catalog migration for shared chapter identity. Current catalog lookup and uniqueness include `(serieId, chapterNumber, language)`. Before changing that contract, define edition and numbering rules, review existing records, and preserve release IDs, reader URLs, and associated history when reconciling language-specific chapter records.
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
- Notification generation, language preference filtering, and deduplication across releases of the same chapter or part. Verify that an unselected-language release sends nothing, the first matching release sends one notice, and additional matching releases add options without another delivery. Changing preferences must not backfill past notifications or delete existing inbox entries.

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
- Changes affecting private access, QA, publishing, content blocks, or billing must pass the affected end-to-end flows in staging and have a verified rollback or recovery plan. The plan must cover persisted data and external effects where applicable.

### Special test focus by domain

- **Reader:** layout modes (RTL/LTR/vertical), progress resume, language filtering across the catalog, same-language continuous transitions, explicit language choices, missing parts, and blocked/unavailable states.
- **Workflow:** state transitions, rejection/reopen loops, audit trail integrity.
- **Publishing:** visibility/entitlements enforcement, scheduled publish accuracy.
- **Moderation:** triage and enforcement permissions; single-release, chapter-wide, and multi-chapter scope; decisions covering future content; overlapping blocks and restoration; recipient-specific notices; unaffected releases and catalog pages remain accessible; SLA timers and audit trail.
- **Billing:** webhook idempotency, plan/seat changes, dunning/payment failure states.
- **AI:** human-review gate (no auto-apply), quota/limit handling, failure fallbacks.

### End-to-end acceptance scenarios

| Scenario | Expected result | Requirements |
|---|---|---|
| The last administrator requests account deletion with no willing active successor. A draft is scheduled, and another release is already public. | Account deletion can proceed after the team is archived and the decision is recorded. The schedule is canceled and the draft is retained. The public release remains readable under its existing URL. | `FR-AUTH-005`, `FR-TEAM-002`, `FR-TEAM-006` |
| Two scans register part `1.10` concurrently, then publish in the same language. | One catalog entry is reused, distinct from `1.1` and ordered after `1.9`. Each scan has its own release and reader URL. | `FR-CAT-003`, `FR-CAT-005`, `FR-PROD-001` |
| A reader selects PT and EN. The current scan has no next chapter; one other scan publishes it in PT, then a third scan adds PT. | In separate runs, one matching PT alternative continues automatically; two matching PT alternatives require a choice. An EN-only next chapter requires an explicit language change. A missing part is not skipped automatically. | `FR-PUB-008`, `FR-PUB-009` |
| A followed chapter is released first in ES, then in PT and EN for a reader who selected PT and EN. | ES does not trigger a notice. PT generates one notice. EN adds an option without another notice. Changing languages does not backfill or delete notifications. | `FR-PUB-009`, `FR-NOTIF-005` |
| A release receives a page-only correction, then a block before its scheduled republication. | Unaffected page approvals are retained, the changed page needs review, and the block prevents republication even if QA passes. The original release URL is retained. | `FR-QA-004`, `FR-PUBLSH-001`, `LR-004` |
| A team tries to accept an invitation with no seats left, then has a confirmed payment failure. | No membership or added charge is created by acceptance. When the grace period ends unpaid, the workspace becomes read-only, pending schedules pause, and already-public releases remain available. | `FR-BILL-002`, `FR-BILL-004` |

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

- Use database and object storage recovery controls that meet [NFR-REL-005](#64-reliability-and-observability). A daily backup alone does not meet the recovery point objective.
- Backup retention policy documented.
- Object storage versioning/lifecycle policies.
- Run a restore exercise before broad external access and repeat it periodically. Verify database records and their corresponding files together. Confirm permissions and blocks still apply before treating access as restored.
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
- Audited blocking and restoration for individual releases, entire chapters, or sets of chapters. Keep catalog metadata available.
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

### Delivery sequence

Milestone dependencies determine when acceptance can be assessed. Preparation can run in parallel wherever its dependencies are available. Use the requirement groups in the [traceability matrix](#matrix) to break each milestone into work items.

| Milestone | Depends on | Deliverables and acceptance evidence |
|---|---|---|
| **M1 — Verify the internal production workflow** | Existing identity, catalog, storage, and private production workflow | Rick completes and records two independent releases with authorized material. Exercise assignment, assets, rejection and rework, approval, private publication, reading, and a corrected page at the same URL. Record blockers and their resolution. Automated checks support this evidence. |
| **M2 — Validate collaboration with invited teams** | M1 acceptance before invitations; tested team isolation and restricted access | Deliver identity and account flows, scanlator applications and invitations, team roles, catalog operations, configurable workflows and QA, restricted publication, in-app operational notifications, and scoped partnerships. Each of two independent teams completes two chapters with separate producers and reviewers and without Rick operating the workflow. Verify cross-team isolation, a scoped co-production, and access revocation on departure. |
| **M3 — Establish trust and platform operations** | Scoped identity and the publishing model from M2; can be built while invited teams validate | Deliver report intake and tracking, staff triage and rights enforcement, review and restoration, audit and notices, standing and transparency reports, and administrative controls. Exercise a case from intake to a reviewed block and restoration, including multiple scopes, overlapping blocks, and notices. Demonstrate privileged 2FA, access revocation, and recovery of both data and media. |
| **M4 — Open discovery and public reading** | M2 and M3 acceptance; external-access gate | Deliver public catalog, discovery/search and ranking, public information and policy pages, reader layouts and availability states, library, following, history, and release selection. Verify publication scheduling and block rechecks, reader access, acceptable accessibility, media uptime measurement, and recovery targets. Rick approves opening public access based on that evidence. |
| **M5 — Launch the team subscription** | Validated team workflows from M2; team commercial gate | Deliver plan selection, seats, checkout, invoices, payment methods, recovery from failure, and team entitlements. Verify successful, delayed, and failed provider events, including retries and reconciliation without duplicate charges. Record demand, price, tax, and operating approval before charging. Public reader monetization is a separate dependency path. |
| **M6 — Launch Reader Premium and paid early access** | M4 reader access, tested subscription infrastructure, and reader commercial gate | Verify a sufficient catalog with documented commercial authorization. Exercise checkout, access windows, term-end cancellation, and removal of access when a release is blocked or loses eligibility. The launch of the paid team subscription is not a prerequisite and a team subscription does not grant reader access. |
| **M7 — Enable AI assistance in production** | M2 production workflow and approved provider, data handling, and cost limits | Deliver OCR, translation drafts, per-work controls, usage history, and quota enforcement. Show that teams can work manually when AI is disabled or unavailable, quota exhaustion cannot create an automatic charge, and no AI output changes release content without human review. |
| **M8 — Complete integrations and operational reach** | The relevant operational systems in M2–M7; legal automation gate for automated legal actions | Deliver publisher partnership and claim operations, outbound integrations and webhooks, notification routing and announcements, and any approved legal automation. Verify separation of publisher claims from team partnerships, authenticated and retried deliveries, and auditable manual intervention for automated legal actions. Manual report handling belongs to M3 and can operate independently of legal automation. |

### M2 first package: team access and private-content isolation

**Status:** Specification draft. **Requirements:** `FR-TEAM-001` through `FR-TEAM-006`, `FR-PUBLSH-002`, `NFR-SEC-001`, `NFR-SEC-002`, and `NFR-SEC-005`.

**Starting point.** The [collaboration schema](../apps/api/src/infra/database/drizzle/schema/collaboration.ts) already models membership, invitations, and assignments to a `Serie`. Several production flows still check membership against a single seeded team; for example, the [private publication service](../apps/api/src/domains/production/application/services/pilot-publication.service.ts) checks that team before issuing media links. Reuse the current identity/session and collaboration records where they fit the approved rules. Replace fixed-team access assumptions with checks against the actual resource scope. Preserve existing identifiers, private visibility, and the working M1 flow.

| Work item | Depends on | Contract and acceptance |
|---|---|---|
| Approve scanlators and team creation | Existing identity and platform administration | A pending account cannot act as a scanlator. One approved team request creates one team and one active membership for its first administrator. Repeating the same approval cannot duplicate either record. Require an authorized Platform Admin with 2FA and record the decision and actor. |
| Admit members by invitation | Scanlator eligibility and active team administration | Accept only an unexpired, unrevoked invitation for the intended approved user. Record acceptance and activate membership together. A retry must not create another membership. |
| Enforce team and work permissions | Active memberships and approved delegation rules | Resolve the owning team and `Serie` from the stored resource. Use that scope for lists, direct reads, and mutations. A Project Leader can assign eligible participants to work on their assigned `Serie`, but cannot grant roles or perform QA or publication without separate authority. A shared `Serie` does not grant access to another team's releases. |
| Protect private reading and media | Resource-scoped authorization | Check access before returning private release data, previews, or page media. A user from another team cannot gain access by opening a direct release link or a private media reference. After revocation, deny new access through the old membership, including with a still-valid account session. Validate how previously issued media links stop working before approving the package for external access. |
| Revoke access and preserve continuity | Scoped authorization; existing tasks and audit records | Remove the effective permissions granted by the membership or assignment and preserve submitted work. Unassign open tasks when membership ends. Prevent concurrent removals from leaving an active team without an administrator, and record last-admin transfer, recovery, or team closure as applicable. |

**First verification slice.** In staging, use two teams with releases under the same `Serie`. An authorized member of team A can open its private release and pages. A member of team B cannot see that release in lists, open it directly, retrieve its pages, or change it. Remove the member from team A and repeat the checks with the existing session and a previously issued media reference. Record the results alongside the [M2 acceptance evidence](#m2-acceptance-evidence).

**Before implementation approval:** confirm endpoint and error contracts, invitation and membership transitions, and the private-media delivery approach. The provider must support the approved access-revocation behavior; issuing no new links alone is insufficient evidence if an earlier link still grants access. Reuse the existing [HTTP contract boundary](adr/ADR-007-shared-http-contracts.md). Billing and cross-team production grants are specified in their respective work items; they must not create implicit access in this package.

### M2 acceptance evidence

- Before invitations, record M1 operator acceptance and verify in staging that an unapproved invitee, a user from an unrelated team, and a departed member cannot access protected work or assets. Verify a scoped partner has access only to assigned work.
- Record the two teams and the four completed releases. For each release, use NYXO's activity history to identify production, QA, and publication actors; verify that the producer and reviewer were different people. Record elapsed time, rework, and requests for help.
- Guidance and reported problems are compatible with independent operation. A release does not count as independent if Rick had to perform a production, QA, or publishing action for the team. Record the blocker before retrying.
- Verify that a Project Leader cannot grant permissions or publish without the appropriate delegation, and that any exceptional administrator access is case-linked, scoped, time-limited, and audited.

### Operating gates

| Gate | Evidence required | Status |
|---|---|---|
| Controlled internal validation | Rick completes two independent releases using public-domain or otherwise authorized material in a private workspace, with no charging and no technical blocker. Exercise production, QA, private publication, reading, and correction at the same URL. Record provenance, outcomes, and blockers. | Automated technical verification is [recorded](archive/operations/pilot-validation.md); it does not satisfy the operator acceptance criterion, which remains open in that record. |
| External access | After controlled internal validation, invite real scanlation teams to isolated workspaces, with publication and reading limited to authorized participants. Before opening team registration broadly, at least two independent teams must each complete two chapters, with production and QA performed by different people and without relying on Rick to operate the workflow. Before opening the public catalog, verify team isolation, report intake, and blocking, and review critical accessibility, reliability, and support readiness. | Rick approves access based on technical evidence. Team selection and metric thresholds remain open. Track time to publication, rework, and requests for help. |
| Team subscription | Validate team demand and pricing, entity and tax/invoicing treatment, payment operations, and team entitlements before charging for production tools. | Rick approves charging after technical, legal, and tax validation. Qualified reviewers and evidence owners are still to be assigned. |
| Reader Premium and paid early access | Validate reader demand, price, payment and access operations, and sufficient commercially authorized content before charging readers. | Rick approves separately from the team subscription. Qualified reviewers and evidence owners are still to be assigned. |
| Legal automation | Validate jurisdiction, notice eligibility, deadlines, counter-notices, and restoration rules; verify audit trails, manual intervention, and revocation of access to affected media. | Rick approves product rollout after qualified legal validation and technical verification. The legal reviewer and specific acceptance evidence are still to be assigned. |

Business and legal validation can run alongside planning and development. The team subscription, Reader Premium, and legal automation gates apply independently. Record the approver, supporting evidence, and decision for each gate here.

### Open decisions and evidence

| Decision | What must be settled | Needed before |
|---|---|---|
| Invited teams and evidence | Select the participating teams and test material. The two-team, two-chapter acceptance minimum and the evidence to record are set. | Inviting teams for M2 |
| Permissions and state transitions | Approve allowed actions and state transitions per domain, including delegated partner roles, moderation permissions, and entitlement changes. | Implementation of each affected feature |
| Service limits and recovery | Establish workload and performance budgets, media capacity, backup retention, and recovery verification. Public-reader availability and recovery objectives are already set. | External-access gate |
| Providers and integration contracts | Compare queue/worker, search, real-time updates, email, AI, and media delivery options against workload, reliability, data handling, and cost. Retain approved architecture choices unless a new decision supersedes them. | The affected integration or rollout |
| Commercial terms and operations | Validate team pricing and seat accounting, reader pricing, catalog sufficiency and rights, entity and tax treatment, invoice/refund rules, and any publisher revenue share. | The affected commercial gate |
| Content policy and data handling | Validate jurisdiction-specific notice/counter-notice/restoration rules, data retention and deletion, restrictions, and the ability to revoke issued media access. Assign qualified reviewers for the relevant decisions. | The affected public, commercial, or legal automation gate |

### Readiness for implementation

- An implementation item links to its milestone and requirement IDs, states its dependencies, and has an approved spec with acceptance cases for success, permission denial, and failure or recovery where applicable.
- Review affected Figma designs and their required states before implementing UI changes under the approved design-first workflow.
- Approve the relevant permissions, state transitions, contracts, and migration or recovery strategy before work on the affected item starts.
- A milestone is accepted when its evidence is recorded and the relevant operating gate is approved. Planning status is separate from completed implementation or operational approval.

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
- Instrument the public-reader availability target and define latency and workspace availability targets using measured production-like workloads.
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

## UI traceability

### Purpose

Map major requirements to feature domains, UI interfaces, and implementation/test focus.

### Matrix

| Requirement group | Feature/domain | UI IDs | Primary implementation areas | Test focus |
|---|---|---|---|---|
| FR-PUB-001..009 | Public discovery, reading, and legal/help pages | `PUB-001..PUB-030`, `READ-001..READ-012`, `GLOB-002..004`, `GLOB-010..016` | catalog/search/public pages/reader | E2E discovery, multi-language filtering, continuous chapter transitions, accessibility, SEO/render, empty/error states |
| FR-AUTH-001..006 | Auth/account/security | `AUTH-001..AUTH-017`, `GLOB-009` | auth service, sessions, email, profile prefs | auth and session tests, account deletion with preserved production history, personal export isolation |
| FR-READ-001..004 | Library/following/history | `LIB-001..LIB-010`, `READ-001..READ-012` | reader/user data services | personalization E2E, stop recording versus clear history, privacy and authorization |
| FR-TEAM-001..006 | Scanlator/team workspace | `SCAN-001..SCAN-006`, `TEAM-001..TEAM-010` | teams/memberships/invites/RBAC | team creation, invitation expiry, scoped delegation, access revocation and task reassignment, last-admin recovery, closure without implicit release withdrawal |
| FR-CAT-001..005 | Catalog operations | `CAT-001..CAT-010` | catalog/media/search indexing | chapter and part registration without prior approval, concurrent registrations reusing one canonical record, numbered part identity and ordering, same-language releases across teams, reviewed merge collisions |
| FR-PROD-001..005 | Production workflow | `PROD-001..PROD-015`, `GLOB-017..018` | workflow/tasks/assets/uploads | workflow state tests, in-progress workflow changes, partial batch retry, ordered per-release page checks, upload conflicts and explicit replacement |
| FR-QA-001..004 | QA/review/correction | `QA-001..QA-010` | QA annotations/decisions/versioning | reviewer eligibility, rejection/reopen loops, partial page and sequence re-review, preservation of approved content and links |
| FR-PUBLSH-001..004 | Publishing/access | `PUBL-001..PUBL-008`, `PUB-017..PUB-018`, `READ-012` | publish scheduler/visibility/entitlements | private publishing under a non-public `Serie`, scheduled and manual QA/block rechecks, voluntary unpublish with stable URL and retained work history, accessible alternatives for blocked releases |
| FR-PART-001..006 | Partnerships/claims/co-production credits | `PART-001..PART-006`, `PUB-017..PUB-018`, `PUB-029..PUB-030` | partnership records, release credits, claim linkage | independent invitation and expansion acceptance, scoped access and removal, lead-only publication, per-release credit confirmation, claim routing |
| FR-MOD-001..006 | Moderation/legal ops | `MOD-001..MOD-010`, `PUB-027..PUB-030` | case management/SLA/actions/audit | permission/audit/SLA/timer tests |
| FR-ADM-001..004 | Platform admin | `ADM-001..ADM-012`, `GLOB-019..020` | admin services/settings/flags/logs | admin RBAC, audit logs, ops dashboards |
| FR-BILL-001..004 | Billing/monetization | `BILL-001..BILL-010`, `PUB-022` | Stripe integration/entitlements | seat changes, team grace and read-only recovery, webhook idempotency, failed reader renewal without cutting the paid term, authorization and block rechecks at early-access expiry |
| FR-NOTIF-001..005 | Notifications | `NOTIF-001..NOTIF-005`, `GLOB-005..007` | event bus/notification service | preference filtering, deduplication by reader and chapter or part, deep-link fallback |
| FR-AI-001..004 | AI/OCR/translation | `AI-001..AI-005` | AI orchestration/quotas/logging | disabled default, per-work precedence, shared quota and warning, no automatic overages, human-review gate, failure handling |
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
