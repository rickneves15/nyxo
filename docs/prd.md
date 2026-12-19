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
- [Product behavior by domain](#product-behavior-by-domain)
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
- **FR-PUB-008:** Offer continuous reading through vertical scrolling and by advancing past the last page in paged layouts. When a language filter is set, use it for the next chapter or part even after a direct link opened a release outside that selection. Within the eligible languages, continue in the current language and team if possible. Otherwise, continue automatically only when there is exactly one eligible alternative in the current language. If there are multiple same-language alternatives, let the reader choose. If only other eligible languages are available, offer them for explicit selection. Pause at a missing or inaccessible chapter or part; moving beyond the gap requires an explicit action.
- **FR-PUB-009:** Let readers select multiple release languages independently of the interface language. Store the selection in the account for signed-in readers and in the browser for guests. Before selection, browsing does not filter releases by language. After selection, apply it to reader-facing chapter lists, discovery updates, following, and notification eligibility. A public work can appear in search and in shared or thematic lists even if none of its chapters match; show the lack of matching chapters on the work without changing the selection. An accessible direct link works even if its language is not selected and does not change preferences.
- **FR-PUB-010:** Support chapter comments and reactions. Enable them only when users can report content and authorized moderators can act and record their decisions. Opening public discovery or reading does not require enabling engagement features at the same time.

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
- **FR-CAT-003:** The system shall support duplicate detection and reviewed merges. When a work, edition, chapter, and optional part match unambiguously, reuse the canonical chapter or part even if teams register it concurrently. Each team may create its own release. Keep sources with different content or chapter sequences separate even when they use the same numbering. A similar title or matching number alone flags a possible duplicate for review without merging it. If reconciling canonical records would make two existing releases collide, route the case for catalog review. Do not automatically select a survivor or invalidate existing reader URLs.
- **FR-CAT-004:** The system shall support cover/media management and public/private visibility controls.
- **FR-CAT-005:** The catalog shall support numbered parts, such as `1.1` and `1.2`, as normal entries in the chapter sequence. Chapter and part numbers represent separate ordinals: `1.10` is distinct from `1.1` and follows `1.9`. Each part can be produced, reviewed, published, linked, and tracked independently. Reading one part does not mark another as read. The reader does not require a separate choice between a whole-chapter format and a parts format.

#### 5.6 Production workflow
- **FR-PROD-001:** Teams shall create chapter releases for a series/chapter/language context.
- **FR-PROD-002:** Teams shall be able to configure workflow stages and which tasks and asset types must be complete before advancing. QA is mandatory regardless of those settings. A workflow change applies to new releases by default. An in-progress release keeps the workflow it started with unless an authorized operator explicitly moves it to the revised workflow.
- **FR-PROD-003:** Teams shall create/assign/update tasks by stage/release.
- **FR-PROD-004:** The system shall support asset upload, preview, versioning, replacement, and metadata. For a partially failed batch, preserve successful files and allow failed files to be retried without duplicating the successful uploads. Block a workflow transition if a required page for that transition is still missing.
- Each release defines its own ordered list of expected final pages; the canonical chapter's page count does not control release completeness. QA verifies that the release's expected pages are present and ordered correctly.
- Concurrent uploads for the same page and asset type must not silently overwrite an accepted file. Keep the accepted file, report the conflict, and require an explicit replacement by an authorized actor. Retrying an already successful upload after a lost response must not replace or duplicate the file.
- **FR-PROD-005:** The system shall track release/task/asset status transitions with auditability.

#### 5.7 QA / review / correction
- **FR-QA-001:** Authorized reviewers shall review releases/pages and annotate issues.
- **FR-QA-002:** Authorized reviewers shall record approval or rejection with any required correction. Teams can allow a contributor to review a release or require a separate reviewer. For co-production, the lead team's administrator can grant a contributor from an accepted partner QA authority for assigned work, subject to the lead team's reviewer-independence rule. This grant does not authorize submission to QA, publication, or republication on behalf of the lead team.
- **FR-QA-003:** Rejections shall route work back for correction with traceable reasons.
- **FR-QA-004:** Corrections shall preserve the release ID and reader URL. A page-only correction requires re-review of the changed page while preserving approvals of unaffected pages. A page count or ordering change also requires review of the affected sequence. Continue serving the previously approved version during re-review unless a separate restriction applies.

#### 5.8 Publishing and access control
- **FR-PUBLSH-001:** Authorized users shall publish approved releases immediately or schedule publication. At the scheduled time, verify that the intended content still has valid QA approval and no applicable block. If either check fails, hold publication and notify the responsible team.
- Scanlation teams may publish releases that meet QA, publishing-permission, and visibility requirements. NYXO does not pre-clear releases for copyright. Copyright notices and takedown requests are handled after publication.
- **FR-PUBLSH-002:** Support private, unlisted, and public publications, including restricted access windows. Active members of the owning team can read that team's privately published releases without a production assignment; access to drafts, tasks, and production assets requires its own grant. After public opening, readers can open an unlisted release by direct link, but the release is excluded from search, chapter lists, update feeds, and chapter notifications. Active blocks and paid access rules still apply.
- An authorized team can produce, review, and privately publish a release for a `Serie` that is not public. An eligible public release makes the `Serie` discoverable without a separate platform approval. Other releases remain private unless an authorized actor changes their visibility. If moderation later blocks all chapter content, the public `Serie` page stays available.
- **FR-PUBLSH-003:** The system shall support unpublish/takedown/block states with reason and audit trail. A voluntary unpublish stops public reading at the same release URL, which continues to identify the release and report it as unavailable. Authorized team members retain workspace access to the work and its history subject to separate restrictions. Republishing uses the same URL and rechecks QA approval for the version being made live and any applicable blocks.
- Unpublishing is separate from deleting files or records. Preserve production assets and their history when a release is unpublished; deletion is a separate action governed by the applicable retention policy.
- **FR-PUBLSH-004:** The reader and public pages shall reflect availability states (scheduled, unavailable, blocked, removed). When a reader opens a blocked release directly, preserve its URL and offer an accessible alternative release if one exists. Do not redirect the reader to a different release from that URL.

#### 5.9 Partnerships
- **FR-PART-001:** Platform admins shall manage publisher relationship requests and records. Team-led production partnerships use the invitation and consent rules in `FR-PART-005`.
- **FR-PART-002:** Support publisher and partner pages and their relationships to works. Show a requested publisher-to-work relationship publicly only after NYXO verifies the publisher's identity and the evidence for that relationship. A pending claim does not become a public affiliation or grant control over a release.
- **FR-PART-003:** The system shall support rights-claim submission/handling workflows.
- **FR-PART-004:** A jointly produced `ChapterRelease` can credit multiple contributing scanlation teams. For each release, the lead team identifies the teams that contributed; each team confirms its own credit before it is displayed publicly. Pending credits remain visible internally and do not block publication. The lead team can add a confirmed credit to a live release without reopening page QA. It submits content and corrections for QA, publishes, and republishes. Other credited teams can request a correction without changing the published release directly.
- **FR-PART-005:** A scanlation team can invite one or more other teams to a partnership and acts as the lead team. Its scope can cover one or more works or a standalone canonical chapter. Each invitee accepts independently. The first acceptance activates the partnership, and pending invitees receive access only after accepting. An expansion requires each affected partner's acceptance before its access expands; the previously accepted scope remains in effect while the change is pending.
- **FR-PART-006:** Members of an accepted partner team can receive tasks and submit production assets for assigned work within the partnership scope. This access does not extend to unrelated work in the lead team's workspace or grant publishing authority. A departing team loses access through the partnership and cannot receive new assignments. Preserve contribution history and existing public credits; credit corrections follow a separate process.

#### 5.10 Moderation / trust & safety / legal ops
- **FR-MOD-001:** Users and rights holders can submit reports or claims (copyright/DMCA, TIDA, quality, and inappropriate content). If comments and reactions are enabled, users must be able to report content from those features for moderation.
- **FR-MOD-002:** Staff shall triage cases in a unified queue with SLA/priority tracking and review a report before blocking content. Intake alone does not apply a block.
- **FR-MOD-003:** Staff shall apply moderation actions (dismiss, warn, request correction, block chapter content, restore, strike/suspend actions as policy allows). A block may target a specific `ChapterRelease` (one team's version in one language) or all releases of a canonical `Chapter`. A case may cover one, several, or all chapters of a `Serie`. The public `Serie` page remains available even when all of its chapters are blocked.
- **FR-MOD-004:** Track account and team standing and strike history with expiry rules. A content block does not automatically create a warning or strike. An authorized moderator records a separate reason and identifies the accountable user or team before applying a standing action.
- **FR-MOD-005:** The system shall support counter-notices and a case communication timeline. On a block or restoration, notify the affected team of the reason, affected content, and any available next step. Show the reporter only the progress and outcome they are allowed to see. Keep private data and internal case notes out of external updates.
- **FR-MOD-006:** Produce publishable transparency reports with aggregate counts by reporting period and case category. Exclude names, attachments, and breakdowns or other details that could identify reporters or teams in specific cases. Keep detailed records accessible only to authorized staff.

#### 5.11 Platform admin
- **FR-ADM-001:** Admins shall manage users, applications, teams, and roles.
- **FR-ADM-002:** Admins shall manage global catalog visibility and operational overrides.
- **FR-ADM-003:** Platform Admins manage platform settings, feature flags, and global integrations. Team Admins can configure webhooks for permitted events of their own team only. Include only the data required by the integration; omit private attachments, unnecessary personal data, and links that grant access to restricted files.
- **FR-ADM-004:** Admins shall view audit logs and operational health (jobs/queues/storage).

#### 5.12 Billing / monetization
- **FR-BILL-001:** Present plans and pricing and support team subscription checkout and management. Only a Team Admin with billing permission for that team can view its invoices, manage payment methods, authorize paid seat changes, or cancel the plan. Authorized billing management remains available when production access is read-only.
- **FR-BILL-002:** The system shall support seat management, billing history, invoices, and payment methods. Count active direct memberships toward a team's seats. Pending invitations and contributors working through a partnership do not consume seats in the lead team's subscription unless they also hold active direct memberships there.
- When no paid seat is available, accepting an invitation cannot activate the membership or create a charge. Keep the invitation pending while it remains valid. A Team Admin can free a seat or approve an additional seat after seeing the cost.
- Reject a seat reduction below the number of active members. An authorized Team Admin must explicitly end enough memberships before confirming the reduction. Apply normal membership revocation, contribution preservation, and task reassignment rules.
- For mid-term seat additions, show the prorated cost and effective date before approval; activate the extra seats only after payment confirmation. A reduction lowers the billed capacity at the next renewal. Show the effective date and expected cost before confirmation.
- **FR-BILL-003:** The system shall support reader premium/early-access monetization flows (paywall, subscription management, access windows). Reader cancellation stops renewal and preserves benefits through the paid term, subject to each content item's continued eligibility and any active access restriction.
- Paid early access requires a planned free-access date. Premium-exclusive content does not require a free-access date when its commercial authorization permits exclusivity. Identify which offer applies and disclose the planned free-access date for early access.
- At the configured end of a paid early-access window, make the release free only if the intended content still has valid QA approval, public distribution authorization, and no applicable block. If a check fails, keep public access restricted and notify the responsible team.
- A failed Reader Premium renewal does not shorten the current paid term. Notify the reader and let them recover payment. Access for a new term starts only after the payment provider confirms that term's payment.
- **FR-BILL-004:** On the first confirmed failure for an outstanding team payment, notify the billing contacts and start a seven-day grace period during which the workspace stays active. If the grace period expires without payment, make the production workspace read-only while preserving billing management and authorized data exports. Keep existing public releases available under their normal publication and moderation rules. Pause upcoming scheduled publications and require an authorized team member to reschedule after payment is resolved.
- Voluntary team cancellation stops renewal and preserves production access through the end of the paid term. When the term ends, apply the same read-only, export, public-release, and scheduled-publication rules as a payment suspension.

#### 5.13 Notifications
- **FR-NOTIF-001:** The system shall provide an in-app notification inbox and notification context/deep links.
- **FR-NOTIF-002:** Users shall manage personal notification preferences.
- **FR-NOTIF-003:** Team admins shall manage team operational notification routing (role-based).
- **FR-NOTIF-004:** The system shall support system announcements.
- **FR-NOTIF-005:** Send chapter notifications for followed works only after the reader selects at least one release language, and only when a release matches the selected languages and notification preferences. Create one notification per reader and canonical chapter or separately published part on the first eligible release. Additional eligible translations update the available options without sending another chapter notification. Language changes update listings immediately and apply to future publications, with no retroactive notifications or deletion of existing inbox history. This filter does not apply to unrelated account, system, or team operational notices.

#### 5.14 AI / OCR / translation assistance
- **FR-AI-001:** The system shall provide AI assistance entry points in production workflows.
- **FR-AI-002:** The system shall support OCR and translation-suggestion workflows with human review before apply.
- **FR-AI-003:** OCR and AI translation are disabled by default. A Team Admin can enable them for all works in the team's workspace or for selected works after seeing what data is sent, how it is handled, and what usage limits apply. Enablement does not expand a member's access to any work. The system shall provide usage history and applicable controls and limits.
- Collaborative assets may be sent to a provider only if the applicable partnership agreement permits that processing. Providers may process uploaded pages and text for the requested task but may not use them for model training. Verify retention and deletion terms before enablement.
- **FR-AI-004:** A work-specific setting takes precedence over the team's default, within platform policy. All AI operations performed for a team use its shared quota. Warn before the quota is exhausted and refuse new AI requests at the limit. Do not charge overages automatically; manual production remains available.
- Reserve quota while a request is pending. Record confirmed consumption once and release the reservation if the provider confirms there was no consumption. A retry cannot count the same processing twice; reconcile uncertain outcomes instead of treating a failed response as zero usage.

### 6. Non-functional requirements (NFR)

#### 6.1 Usability and accessibility
- **NFR-UX-001:** Web UI shall be responsive across mobile/tablet/desktop breakpoints.
- **NFR-UX-002:** UI shall support dark and light themes.
- **NFR-UX-003:** UI shall target WCAG 2.1 AA compliance.
- **NFR-UX-004:** All critical flows shall provide loading, empty, error, success, and no-permission states.

#### 6.2 Performance
- **NFR-PERF-001:** Public pages and reader shall be optimized for fast perceived loading (skeletons/SSR/streaming where applicable).
- **NFR-PERF-002:** Search/filter interactions shall provide immediate UI feedback. Validate response-time budgets against representative devices and traffic before setting SLOs.
- **NFR-PERF-003:** Uploads shall show progress and support retry for recoverable failures. Bound upload and processing concurrency per team to preserve shared capacity. Reaching a limit does not discard accepted files; a team can resume work that is still pending.

#### 6.3 Security and privacy
- **NFR-SEC-001:** Enforce authentication and resource- and field-level authorization on protected actions. Use one shared CASL v7 policy for role, attribute, relationship, and field grants, as defined by [ADR-011](adr/ADR-011-casl-authorization.md).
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
- Teams can propose a paid offer and its access window. NYXO must verify the specific commercial authorization before the release becomes eligible for the paid offering. This approval applies to monetization; ordinary free publication follows the existing post-publication moderation policy.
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
- **LR-006:** Legal deadlines and jurisdiction-specific behavior require validation before enforcement automation. Automate only validated actions. If information is missing or decisions conflict, route the case to an authorized reviewer and keep the effective decision in place. Authorized operators can pause each rule and inspect its auditable actions and outcomes.

Record whether a chapter-wide or work-wide decision covers only existing content or explicitly extends to future releases or chapters. A new publication follows the normal publishing rules unless it falls within an active block. Cases retain independent decisions: lifting one block never overrides a separate applicable block. Access resumes only when all applicable blocks are lifted or no longer apply and the ordinary publication conditions are met.

The [content policy decision](https://github.com/rickneves15/nyxo/issues/19) sets operational triage targets of 24 hours for copyright/TIDA and 72 hours for other reports. A 48-hour correction window applies to eligible quality and inappropriate-content cases, excluding copyright and TIDA. The release stays available by default during that window unless an authorized reviewer records a separate reason to restrict it. If the issue remains unresolved at expiry, return the case for review without applying an automatic block. Standing expires after 90 days by default, 180 days for copyright/TIDA and 30 days for quality. A block denies access to the affected chapter content and preserves its catalog metadata. Validate the proposed 10-business-day restoration rule, applicable notice deadlines, and invalidation of cached asset access before automating legal actions.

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

### UI design coverage

- See the [UI traceability section](#ui-traceability) for coverage and gaps.

## Product behavior by domain

These flows describe what users and operators should be able to do, how decisions affect other domains, and what failure means. Requirement IDs remain authoritative. Proposed policies, choices of provider, and unresolved operating parameters are identified in [Open decisions and evidence](#open-decisions-and-evidence).

### Public discovery, information, and system states

- **Discovery:** Landing, search, rankings, public profiles, and updates use the eligible public catalog. Apply release-language preferences to chapter results and update feeds, including when a reader changes language without reloading the whole site. A `Serie` that remains public after a block may appear without readable chapters; do not include the blocked release in recommendations as if it were available.
- **Editorial and public information:** Featured and seasonal collections refer to eligible catalog entries. Provide public access to support, pricing, service status, terms, privacy, content policy, reporting, and transparency information. Policy publication needs a recorded effective date and an owner responsible for updates. Ranking windows, editorial responsibilities, and policy publishing permissions remain open.
- **Failures:** Distinguish no matches, unavailable content, denied access, maintenance, and a temporary failure. An unavailable ranking, status, or recommendation service must not prevent direct reading of an eligible chapter. Private metadata and stored media are outside public indexing even if a user knows a link.

### Accounts, sessions, and personal data

- **Account lifecycle:** Registration, verification, recovery, sign-in, and active session management are separate from approval to work as a scanlator. A verification or reset retry must not create another account. A revoked or expired session cannot be used for protected operations; a valid session does not restore a removed team grant.
- **Recovery and verification:** Handle expired, already-used, or invalid recovery attempts without revealing unrelated accounts. If mail delivery is delayed, show a recoverable pending or failed state while already authenticated users keep their ordinary access. Factor enrollment and recovery policy for privileged accounts must be decided before staff use them.
- **Data requests:** Verify the requester, distinguish account deactivation from deletion, and give export and deletion separate outcomes. Account deletion removes the personal profile and processes associated data according to policy without erasing the production record. If this is the last Team Admin, apply the transfer-or-archive rule. Personal exports, team exports, and retained legal evidence have separate access rules.

### Reader, library, and following

- **Reading order:** Start from the requested release, load only the published pages allowed for that reader, and support RTL, LTR, vertical, and the agreed continuous reading behavior. A direct link does not add an unselected language to the reader's preferences. Distinguish a missing next part from a chapter that has alternatives or is blocked.
- **Progress:** Read status applies to the canonical chapter or part; the resume position applies to the actual release and its page sequence. Do not assume another scan's page number matches. If the last release is no longer readable, use the existing unavailable-release flow and let the reader choose an eligible alternative.
- **Personal organization:** Following drives updates; library status, favorite flag, custom lists, and opt-in history represent separate choices. Unfollowing does not clear library or reading history. A shared thematic list contains work references; its viewer's own language and access rules still apply to releases. List discovery and sharing rules are open.

### Scanlator and team operations

- **Entry and scope:** Separate platform scanlator approval, team-creation approval, and invitation acceptance. Show which decision is pending, expired, rejected, or accepted. All workspace activity is scoped to the relevant team, with further `Serie`, task, or partnership restrictions where applicable. The [M2 first package](#m2-first-package-team-access-and-private-content-isolation) defines the first validation slice.
- **Departure and continuity:** Removing someone from a team revokes access through that membership and releases their open assignments without removing contributions. A person can still act in other teams where independently authorized. Recover, transfer, or archive an active team with no remaining administrator under the approved rules; a closure cancels future publication jobs without changing existing public releases.

### Catalog, editions, and parts

- **Register or reuse:** Teams may register missing works, chapters, and parts without a prior release approval from NYXO. Reuse an unambiguous match, including concurrent registration, and flag uncertain matches for review. Treat chapter and part ordinals separately. A translation's language belongs to its `ChapterRelease`; a canonical part identifier is shared by translations of the same material and edition.
- **Correct shared data:** Team proposals explain the target record and what is being corrected. Platform catalog staff review changes to shared metadata, relations, covers, or duplicates. Keep the decision and resulting identity traceable. A metadata correction is separate from a content correction, a publisher claim, and a legal block.
- **Import and reconciliation:** Import sources and rules require validation. Before merging records, identify affected releases, references, and visibility; defer collisions for review and preserve existing reader links. Never make private releases public merely because a shared `Serie` becomes discoverable.

### Workflow, tasks, and assets

- **Plan production:** The responsible team selects a workflow for the release, defines expected ordered final pages, and assigns tasks only within the actor's authority. Preserve the release's current workflow when the team changes its default. When moving an in-flight release explicitly, account for outstanding work, required assets, and existing approvals before treating the revised workflow as valid.
- **Submit work:** Distinguish an upload that is still pending or failed from an accepted asset. A partial batch retains successful files; retries and concurrent submissions cannot silently replace accepted work. Explicit replacements identify the changed asset and preserve history. Task completion alone cannot advance a stage with missing required outputs.
- **Recover:** If media processing is unavailable, preserve completed input and report which files still need validation or processing. A less complete or older production asset cannot be substituted for an approved reader page.

### QA, correction, and publishing

- **QA evidence:** Review the intended ordered set of page assets. Record approvals or rejection reasons against that set and apply the team's reviewer eligibility rule. A change after approval cannot inherit approval for the parts of the content it invalidates. Reopen affected work and keep the earlier approved publication live during correction unless a restriction prevents it.
- **Publication:** Immediate and scheduled operations use the same authority, QA, and access checks. A failed recheck preserves the scheduled or attempted outcome and alerts the team without exposing an unapproved version. A successful public release may bring a `Serie` into discovery; existing private versions keep their original audience.
- **Withdrawal and restricted availability:** Unpublishing, blocking, expiration of a paid access window, and deleting files have different consequences. Keep the stable release URL for availability and subsequent re-publication. A restricted state can be lifted only when all applicable restrictions are satisfied. Private publication and unlisted sharing use the separate audience rules in `FR-PUBLSH-002`.

### Team partnerships, publisher relationships, and claims

- **Co-production:** The lead team invites others for a work or chapter scope. Each acceptance and expansion is independent. Grant partners only the ability to contribute to assigned work in the accepted scope. The lead team remains responsible for submission to QA, publication, and correction. Ending an agreement stops shared access without erasing contribution history.
- **Credit:** Identify contributors per release and show a team's public credit only after that team confirms it. Pending credits do not block chapter publication; adding a confirmed credit does not trigger page re-review. A dispute over past credit uses an explicit correction process.
- **Publisher and claimant:** A publisher profile identifies an organization. Show its relationship to a work publicly only after identity and supporting evidence are verified. A claim does not grant catalog ownership, a production role, media access, a block, or permission to charge. Commercial authorization for a particular use is recorded separately. Verification criteria, agreement terms, and disputed credit handling are open.

### Moderation and legal operations

- **Intake through disposition:** Record each report or claim and its evidence with a reference for authorized tracking. Triage by type and urgency; duplicate or incomplete submissions can be linked or sent for clarification. Intake alone does not alter access. An authorized reviewer records the basis, affected releases or chapters, whether future content is covered, and the action taken.
- **Enforcement and restoration:** Apply independent blocking decisions without hiding the canonical work. Track the applicable case deadlines, notices, counter-notice stages, and corrections under policy. Restoration rechecks other active blocks, QA, and normal publication conditions; a successful appeal on one case cannot restore access blocked by another case.
- **Standing and transparency:** Record standing actions separately from a content block; retain the reason and change history as actions expire under policy. Status shared with reporters or affected teams excludes private evidence or internal notes they cannot access. Publish reproducible aggregate counts from the authorized case record. Legal automation, aggregation definitions, and any required suppression of small or sensitive groups are open.

### Platform administration and integration operations

- **Administration:** Keep account approvals, global catalog maintenance, settings, incident controls, flag changes, and case handling distinguishable. Validate roles and protect privileged actions with 2FA and an audit trail. Global administration does not grant blanket access to private production media.
- **Health and recovery:** Report the status of storage, publishing, notification delivery, payment reconciliation, and AI jobs separately. Operators distinguish a pending operation from a failed or completed one before retrying it. An audit record shows who changed settings, replayed an operation, or used exceptional access.
- **Outbound integrations:** Team Admins manage approved event subscriptions for their own teams; Platform Admins manage global integrations. Operators can inspect delivery state. Replays identify the same underlying event without repeating the product action. Permitted event coverage, credential handling, and retry windows belong to the later integration spec.

### Team subscription, Reader Premium, and early access

- **Entitlement ownership:** Team billing controls production seats and write access for the paying team; reader billing controls benefits for the paying account. A checkout return is not confirmation of payment. Show invoice, renewal, cancellation, and recovery state from reconciled billing records instead of interpreting browser navigation as a payment result.
- **Capacity and recovery:** Validate available seats at membership activation and do not charge for a pending invite. Make the impact of cancellation or a failed renewal visible to the relevant billing contacts. Read-only teams retain billing/export access and already-public releases; scheduled publications require explicit rescheduling after payment recovery.
- **Content eligibility:** Require express commercial authorization for paid reader access. Check current eligibility in addition to the paid term before serving protected pages. On early-access expiry, recheck QA, public distribution authorization, and active restrictions before making the release free. Commercial terms and reconciliation evidence are required before either paid offering opens.

### Notifications and announcements

- **Audience and delivery:** Separate a reader's chapter updates, operational team notices, case notices, billing, account/security, and system announcements. Resolve the intended recipients and preferences for each type; never use a language preference to suppress an unrelated operational notice.
- **Chapter updates:** Deduplicate by reader and canonical chapter or part. The first eligible translation triggers one notification and later eligible translations update the available choices. Recheck access before opening the target, so a previously sent link does not grant access after a block or membership removal.
- **Provider failure:** Preserve the in-app record independently of delivery attempts, expose a failed channel for follow-up, and avoid duplicate notification on replay. Channel availability, digest behavior, and which messages cannot be opted out of require policy approval.

### AI-assisted production

- **Authority and consent:** AI remains disabled until an authorized Team Admin chooses its scope after seeing the data-handling terms. A work override takes precedence within platform policy. Existing project and partnership permissions still decide whether a contributor may use the material; permission to view a file is not evidence that it can be sent to a third party.
- **Execution and review:** Show the input scope, pending or failed state, and output as a draft tied to the work it came from. Check quota and enablement before accepting a request. A human reviews any suggested text before use; existing QA and publication rules still apply. Preserve manual tools if AI is off, unavailable, or over quota.
- **Provider and cost:** Verify no-training terms, permitted material, residency and retention, quality against representative samples, and cost before enabling a provider. Record pending reservations and confirmed consumption without exposing raw pages or full prompts in general logs. No extra usage or charge is authorized automatically.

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
[NYXO API (NestJS)]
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

The modular API keeps domain decisions in the owning context. The boundaries below describe responsibilities, independent of the eventual folder structure or worker topology.

| Area | Owns | Boundary |
|---|---|---|
| Identity | Account lifecycle, sessions, verified identity, profile and personal preferences | Authenticates the current actor; team and resource grants are verified separately. |
| Collaboration | Team creation, memberships, invitations, scoped assignments and team partnerships | Grants scoped production access; does not grant legal authority or turn on billing benefits. |
| Catalog and discovery | Canonical works, editions and chapter identity, corrections, editorial data, search projections | Catalog visibility depends on eligible publications. Search and cache results cannot grant content access. |
| Production and QA | Workflows, releases, tasks, assets, review decisions and approved content versions | Supplies an approved content version to Publishing. A later upload does not modify active reader content. |
| Publishing | Publication lifecycle, scheduling, visibility, reader page delivery and access windows | Combines release approval, restrictions, grants, and entitlements before supplying content. |
| Reading | Library, favorites, lists, following, read markers and resume position | References canonical entries and eligible releases. User preferences cannot change publication authorization. |
| Trust and safety | Reports, evidence, case decisions, restrictions, standing and transparency inputs | Controls enforcement scope and records outcomes; it does not rewrite content, remove the public catalog entry, or grant commercial rights. |
| Billing | Plan/seat limits, subscription and payment reconciliation, entitlement state | Provider events and reconciled records determine access to paid features. The browser and the notification channel are not payment authorities. |
| Notifications and integrations | Recipient preferences, inbox records, delivery attempts, webhook subscriptions and replay | Consume scoped domain outcomes. Retrying delivery does not repeat the original business action. |
| Platform administration | Settings, flags, support access and cross-domain operational views | Calls domain operations with scoped authority and audit reason; avoids bypassing domain state transitions. |
| AI assistance | Usage limits, job state, provider interaction and draft suggestions | Reads only authorized scoped input and returns suggestions; Production and QA own application and release decisions. |

### Key integration boundaries

| Integration | Purpose | Notes |
|---|---|---|
| PostgreSQL with Drizzle | Primary data store | transactional consistency for workflow, billing, and moderation |
| Object storage + CDN | Covers/pages/assets | private by default; public delivery only for eligible published media. Validate the private access and revocation approach before rollout. |
| Search engine/index | Discovery/search/ranking | evaluate PostgreSQL full-text search and dedicated indexing against the required query and workload profile |
| Queue/worker | Async jobs | emails, thumbnails, publish tasks, reports, webhooks, AI jobs |
| Email provider | verification/reset/notifications | templated, auditable delivery status |
| Stripe | subscriptions/payments/invoices | webhooks drive billing state sync |
| AI provider(s) | OCR/translation suggestions | human review required; usage/cost logging |
| Observability stack | logs/metrics/traces/errors | dashboards + alerts |

### Consistency and failure boundaries

| Operation | Outcome that must stay consistent | Side effects and recovery |
|---|---|---|
| Approve a team or accept an invitation | One successful decision creates only its intended team and membership. A revoked invite or stale seat check cannot create access. | Retry retrieves or safely reproduces the recorded outcome. The notification can be retried independently. |
| Accept assets and approve content | An asset is usable only when the file and its valid metadata agree. A review identifies the approved version and expected sequence. | Interrupted uploads remain distinguishable from accepted assets. Retry recovers missing work or reports a conflict, without overwriting another accepted file. |
| Publish or republish | The live version changes only when publication and access checks succeed; readers never see a mixture of pending and approved versions. | Search, cache, notifications, and webhooks are downstream updates. Recover from propagation failures using the authoritative publication and do not expose an invalidated version. |
| Apply or lift a block | Effective access reflects all applicable decisions, including those affecting a scheduled or newly created release. | Reconcile caches and issued media access. A failed notice does not reverse enforcement; a failed propagation stays visible for follow-up. |
| Reconcile billing | Repeated or delayed provider confirmation cannot duplicate a charge, create an extra seat, or reopen an old term. | Resolve state against the provider before retrying an ambiguous operation. A failed delivery of an invoice or reminder does not determine the paid term. |
| Send a notice or run an AI job | Retrying an operation cannot create duplicate inbox entries, double-count confirmed use, or silently apply a suggestion. | Recheck scope and eligibility before an external call when authorization may have changed. Record pending, failed, and confirmed outcomes for reconciliation. |

Plan for interrupted requests, late or repeated delivery, and out-of-order processing in each domain. Persist authoritative outcomes before making them visible as completed. When a downstream notification is required, record the business change and a durable delivery intent in the same transaction, starting with publication. Retrying or replaying delivery must not repeat the original action. Authorized operators can review and replay failed deliveries with an audit trail. The worker/broker and retry limits remain open.

### Data/storage strategy

- **Primary DB:** normalized relational schema for core entities + audit tables.
- **Object storage:** original and processed assets; immutable versioned paths.
- **Search index:** denormalized documents for series/chapter discovery.
- **Cache:** cache public metadata and explicitly eligible media. Treat private responses as scope-sensitive and keep them out of shared public caches. Check that visibility changes and restrictions reach each reader delivery path, including already issued media references.

### Security/permissions architecture

- [ADR-011](adr/ADR-011-casl-authorization.md) selects CASL v7 and a shared authorization policy for the API and Web. The API enforces grants using current, trusted actor and resource facts; the Web uses a safe projection from those same rules for affordances.
- Enforce row scope before listing or counting and field scope before serializing or writing. Distinguish team membership, work assignment, ownership, and temporary exceptional grants rather than treating a role as blanket access.
- Private asset access is time- and scope-sensitive. The current signed-link approach is an implementation baseline to evaluate, not proof of immediate revocation.
- Audit log for sensitive actions (admin/moderation/publishing/billing/security).

### Observability and operations

- The [API engineering-tooling spec](specs/api/engineering-tooling.md) defines the approved initial observability stack: Pino, OpenTelemetry, and CloudWatch. Sentry requires approval of its data, retention, and cost before activation. Review sampling, budgets, and alert ownership before production. The [Web tooling spec](specs/web/engineering-tooling.md) builds on the same conventions later.
- Structured logs with request/correlation IDs.
- Metrics: latency, error rates, queue lag, upload failures, publish failures.
- Traces across API -> DB/queue/storage/providers.
- API-side feature flags for risky rollouts and operational pauses. See [Branching and release strategy](#branching-and-release-strategy).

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

### Architecture decisions still open

See the architecture, integration, and operating decisions in [Open decisions and evidence](#open-decisions-and-evidence). Record consequential technical choices in ADRs after validating the trade-offs against the approved behavior and operating targets.

## Domain and data model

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
| Edition identity | Distinguishes source editions when their chapter or part sequences differ; persistence representation is open | `Serie`, canonical chapter sequence |
| Chapter | One canonical chapter of a work and edition, shared across translations of that same chapter. Translation language is not part of its identity. | `Serie`, chapter releases |
| ChapterRelease | Team/language release for a chapter | chapter + team + language; tasks/assets/publication |
| WorkflowDefinition | Team-owned, ordered sequence of production stages with mandatory QA | team, stages |
| WorkflowStage | Individual step in a workflow definition | workflow definition, releases, tasks |
| Task | Work item in release workflow | release + assignee + stage |
| Asset | Uploaded file/version (raw/cleaned/typeset/etc.) | release/task; versioned |
| QAReview | Review decision/annotations | release/assets/reviewer |
| Publication | Publish/schedule/visibility state | release |
| Publication content version | Ordered assets approved together for a stable release, distinct from its pending working content | release, assets, QA evidence |
| ReportCase | Moderation/legal report case | target (release/series/user/team), reporter |
| ModerationAction | Action taken on case/target | case + actor + target |
| AccountStanding | Standing/strikes state | user/team; actions history |
| Partnership | Collaboration led by the scanlation team that invites one or more other teams. Its scope covers one or more `Serie` records or a standalone `Chapter`. The lead team owns the jointly produced releases; accepted teams can contribute within scope. | lead team, independently accepted invitations, scoped works or chapter |
| Publisher relationship or claim | Relationship or evidence-based claim involving a publisher or rights holder, separate from collaboration between scans | rights holder, work, case or agreement |
| Commercial authorization | Recorded permission for a specific paid or public distribution use, distinct from a rights claim | agreement, rights holder, eligible content and use |
| Subscription | Team or reader subscription | owner (team/user) + plan |
| Invoice/Payment | Billing records | subscription |
| Entitlement | Current authority to use paid workspace features or read eligible paid content | billing owner, paid term or seat capacity |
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

### State models

These states describe product behavior; names and storage representation are not API or database contracts.

| Lifecycle | Normal progression | Exceptions and independent state |
|---|---|---|
| Account and scanlator eligibility | Register, verify, authenticate; request scanlator approval, then receive an approval or rejection | Account deletion, suspension, and session revocation are separate from a scanlator application. Approval does not grant team membership. |
| Team creation, invitation, and membership | Review a creation request; issue an invitation; confirm eligibility and acceptance; activate membership | Rejected requests create no team. An expired or revoked invite cannot activate a membership. Membership removal invalidates its grants. Team archive stops new work and pending publications. |
| Partnership and credit | Invite → independently accept → work within accepted scope; assign and confirm credit per release | Expanding scope needs acceptance; leaving revokes access. Public credit can remain after departure. Pending credit does not block publication. |
| Release work and task progress | Draft → production stages → submitted for QA → approved. Tasks move from `todo` to `in_progress` to `done`. | Rejection or a correction can reopen affected tasks. Production stage and task status do not tell whether the public can read a release. |
| Assets and QA | Upload received → validated/accepted for work → nominated for review → approved or rejected as part of a content version | Uploads can fail independently. Replacements retain history. An in-review correction does not replace a previously approved active publication. |
| Publication and access | Approved content may be scheduled or made live; an authorized actor may withdraw and later republish it | Scheduling, visibility, and commercial access windows are distinct. Blocks constrain effective access without resetting a production stage, deleting the content, or necessarily removing a public `Serie`. |
| Case and enforcement | Report → triage → review or information request → decision and case outcome | Escalation is a way to route review, not necessarily a terminal outcome. Notices, standing, and each block or restoration have separately auditable effects; category timers do not replace a disposition. |
| Team billing | Pending checkout → confirmed active term; payment failure can start grace, followed by read-only or recovery | Cancellation ends at the paid term. Seat capacity and work access do not change public release availability. Reactivation does not publish missed schedules automatically. |
| Reader billing and access window | Confirmed payment grants the term; stop renewing on cancellation; convert early access only if eligible at expiry | A failed renewal preserves the current paid term. An active term cannot override an applicable block or loss of authorization. |
| Notifications and AI execution | Pending work becomes delivered, completed, or failed with an attributable outcome | The inbox record is separate from a provider delivery attempt. AI output remains a draft until reviewed, and quota exhaustion does not stop manual production. |

### Permissions model (high-level)

#### Dimensions
- Global role (visitor/user/mod/admin)
- Team membership role (admin/member/custom role)
- Series-scoped assignment (project leader/member)
- Resource ownership (own profile/history/library)

#### Confirmed permissions

| Actor | Can act on | Scope and conditions |
|---|---|---|
| Visitor | Browse and read eligible public content | A direct identifier is not permission to see private content or personal data. |
| Reader | Manage personal library, following, history, preferences, and subscription | Own data only; content access still requires an eligible release. |
| Approved scanlator | Request a new team and accept a valid team invitation | Scanlator approval alone does not grant access to a team's workspace. |
| Active team member | Read their team's privately published releases and carry out assigned production work | Private reading does not grant access to drafts, production assets, or tasks outside their authorized scope. |
| Team Admin | Manage team settings, members, and invitations; appoint Project Leaders and grant QA or publishing permissions; manage team releases | Limited to the admin's team. The team must retain an active administrator. |
| Team Admin with billing permission | View team invoices, manage payment methods, approve paid seat changes, and cancel the subscription | Limited to that team's billing records; available when production is read-only. |
| Project Leader | Manage releases and assign tasks to eligible participants for an assigned `Serie` | Task assignment does not grant roles. QA and publishing are separate permissions. A publishing delegation for one work does not apply to another. |
| Authorized reviewer or publisher | Review or publish within the granted scope | Reviewer independence follows team policy; publication requires valid QA and access checks. |
| Accepted partner contributor | Complete assigned tasks and submit production assets; perform QA when specifically authorized by the lead team's administrator | Requires accepted scope and assigned work. QA must satisfy the lead team's reviewer-independence rule. Submission for QA, publication, and republication stay with the lead team. |
| Community Moderator | Receive, classify, and route copyright cases | Blocking and restoring on copyright grounds require separate rights-enforcement permission. |
| Operator with rights-enforcement permission | Decide copyright blocks or restorations | Requires case review and an auditable reason and scope. |
| Platform Admin | Approve team creation, recover team administration, manage global settings | Record administrative recovery actions. |
| Rights holder or publisher claimant | Submit evidence and follow the authorized case or agreement | A claim does not grant production access, authority to block content, or commercial authorization. |

Platform administration does not grant routine access to a team's private assets. Exceptional access requires a support or moderation case, limited content scope and expiry, and approval by an authorized person other than the requester. Record the case, reason, scope, requester, approver, and actor who accessed the material. Team membership and partnership revocation rules continue to apply to ordinary access.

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

### Data lifecycle and migration planning

| Record class | Preserve | Restrict or remove |
|---|---|---|
| Public catalog and publications | Canonical references, stable release URLs, publication history, and contributor attribution under the applicable policy | Remove access to restricted media from all delivery paths; do not infer media availability from retained catalog metadata. |
| Account and reader data | User-controlled preferences, lists, history, and account recovery records while needed | Restrict export to authorized personal data. Honor history controls. Deletion/anonymization and restoration from backup must not revive a deleted profile. |
| Private production and partnerships | Accepted contributions, version history, scoped grants, decisions, and relationship to a release | Revoke access when a grant ends. File cleanup or export must consider referenced content, team permissions, and valid retention restrictions. |
| Cases, legal evidence, and audit | Decision and scope history, evidence provenance, communications, and data required for review or retention obligations | Store separately from ordinary analytics and minimize external visibility. Retention holds, deletion, and export require the validated policy. |
| Payments, provider usage, and delivery attempts | Reconciliation identifiers and outcomes needed for charging, quota tracking, and retries | Limit routine logs to the data needed to reconcile; avoid raw card data, credentials, private content, and unnecessary provider payloads. |

**Chapter identity migration.** Current catalog lookup and uniqueness include `(serieId, chapterNumber, language)`. Before changing that contract:

1. Inventory existing canonical rows, chapter display labels, release references, and visibility. Identify possible cross-language matches and cases with ambiguous editions, part numbers, or duplicate releases.
2. Prepare a reviewed mapping from legacy entries to the agreed canonical chapter or part identities. Verify that `1.1` and `1.10` survive distinctly, and do not auto-merge same-team/language release collisions. Keep conflicted cases intact until resolved.
3. Prove on representative sanitized data that publication and release IDs, reader URLs, access rules, and associated history survive reconciliation. Rebuild and verify derived views with the same access constraints.
4. Define compatibility during the transition, compare counts and mappings before opening writes on the revised identity, and record recovery steps for a partial or failed migration. A change that loses provenance or cannot recover a private publication is not ready.

Rehearse schema and data migrations in staging and keep the existing representation compatible while supported callers still use it. Remove legacy structures only after their consumers have moved and the migration and recovery checks have passed.

Retention periods, storage aliases or redirects, final edition representation, and the implementation of migration/recovery remain open.

## Testing strategy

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
- Pull requests are blocked by detected secrets, failed authorization tests, and new confirmed high- or critical-severity security findings. Give pre-existing findings an owner and remediation deadline. Track any exception with a reason and expiry; the PR policy does not waive the release security gate.

### Required evidence by operating gate

| Gate or dependency | Verification evidence |
|---|---|
| Internal flow | Two manual operator runs with authorized material, supported by the existing automated regression; include QA, private reading, and correction at the same URL. |
| Invited teams and private access | Positive and negative permission tests with independent teams, an eligible partner, a former member, and a valid but out-of-scope session. Exercise lists, direct links, assets, and previously issued media references. Preserve existing M1 records and workflows. |
| Public reading and moderation | Verify end-to-end public reader delivery and accessible alternatives, language and chapter-part order, published-data-only search, moderation authority, overlapping restrictions, backup restore, and access revocation through cache and media delivery. |
| Commercial operation | In provider test mode, exercise retries, concurrent seat requests, delayed or repeated confirmations, reconciliation, grace period, cancellation, and content eligibility at expiry. Test team and reader entitlements independently before their respective gates. |
| Integrations and AI | Simulate unavailable providers, duplicates, and restricted inputs; check visible job outcome, safe operator replay, quotas, and continued use of unrelated workflows. |

Failures are evidence about the affected gate, not delivery progress. Preserve the test setup, expected result, and actual outcome in the gate record. Production checks must avoid modifying real customer, billing, or case data.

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
| A publisher submits a claim about a work that two scans are producing jointly. | The claim is tracked separately from collaboration. The public relationship stays hidden until verified. Filing it grants no workspace access, block authority, or commercial authorization. | `FR-PART-002`, `FR-PART-003`, `FR-PART-005`, `LR-004` |
| Two rights decisions restrict a release. One is lifted, and the earlier media link is used. | The second active block continues to deny reader access. Restoring only the first case updates the case and notices but does not reopen the media. | `FR-MOD-003`, `FR-MOD-005`, `LR-004` |
| A platform administrator requests case-linked private access and tries to approve their own request. A different authorized person approves it, and the administrator later tries to reuse it after expiry. | Self-approval is denied. The grant is limited to the case and approved content, requester/approver/access are attributable, and access is denied after expiry. | `NFR-SEC-001`, `NFR-SEC-002`, `NFR-SEC-005` |
| A team enables AI generally but disables it for one work. A request from another work reaches the quota and is later retried. | The excluded work cannot submit an AI request. Quota exhaustion does not charge an overage, and retries do not bypass the limit or write generated text into a release. Manual production remains usable. | `FR-AI-002`, `FR-AI-003`, `FR-AI-004` |
| Payment is pending when the checkout page returns, and confirmation is later delivered twice. | No new access or seats are shown as paid until confirmation. Reconciliation produces one outcome, and a repeated event cannot grant extra access or send a duplicate notice. | `FR-BILL-001`, `FR-BILL-002`, `FR-BILL-003`, `NFR-REL-006` |
| An approved export is requested by a reader who is also a scanlator. | The personal export contains the reader's own data. The person's team affiliation does not include unpublished pages, another member's data, or private case records. | `FR-AUTH-006`, `NFR-SEC-001`, `NFR-SEC-003` |
| A chapter is shared through an unlisted link after public opening. | Eligible direct readers can open it, but it is absent from lists, search, feeds, and chapter notifications. A block or paid-access restriction still applies. | `FR-PUBLSH-002`, `FR-NOTIF-005`, `LR-004` |
| A Team Admin subscribes to webhook events and attempts to include another team's events or a private attachment. | Only allowed events for that team can be subscribed to. Payloads exclude private attachments and access-bearing links, and retry does not repeat the original action. | `FR-ADM-003`, `NFR-SEC-001`, `NFR-SEC-003` |
| An automated legal rule encounters missing evidence or conflicting decisions. | Preserve the effective decision, refer the case for human review, and record the outcome. An authorized operator can pause the rule. | `LR-004`, `LR-006`, `NFR-SEC-002` |

### Ownership and cadence

- Developers: unit/integration tests with feature work.
- QA/product review: E2E/UAT checklists per release.
- Design review: Figma parity checks for UI states/responsiveness.
- Ops/security: periodic restore drills, dependency scans, access reviews.

## Infrastructure and DevOps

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
- **Cache and search:** choose cache and search infrastructure from measured needs. A cache does not substitute for persisted grants or restrictions.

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

Compare the generated OpenAPI contract against the supported baseline and block incompatible changes without an approved version or migration plan. New HTTP routes use `/api` without a version number. The generated contract moves to `/api/openapi.json`, and Scalar reads it at `/api/docs`; the compatibility check runs on the document. Retire the existing `/v1` prefix after supported consumers have migrated and the cutover is verified. Stable reader URLs do not change. See [ENG-API-04](specs/api/engineering-tooling.md#eng-api-04--openapi-compatibility-and-scalar).

#### CD (main/release)
1. Build a traceable artifact and record the versions of the app, configuration, and migrations.
2. Apply migrations in staging, deploy that artifact, and verify the affected flows, migration recovery, and feature controls.
3. Promote compatible, low-risk changes automatically after CI and staging pass. Require explicit human approval for changes to authorization, private media, billing, or destructive migrations, backed by staging evidence for the affected workflows and a verified recovery plan. Validate compatibility with any app version that will still be running during production rollout.
4. Apply approved production migrations in the required order and progressively deploy the same artifact tested in staging. Keep risky jobs or capabilities disabled until their gate is satisfied.
5. Check public reading, scoped access, and integration health. Pause rollout on a failing gate. Recover affected data or external operations when an app rollback alone is insufficient.

### Branching and release strategy

- Trunk-based or short-lived feature branches.
- PR required for main; checks must pass.
- Authorized operators can pause new operations for an affected capability, such as publication or AI job submission, through an API-side feature flag without rolling back the deployment. A pause preserves existing access checks, content blocks, and already-available reading under the current policy. Keep pending operations identifiable for review before resuming. See [ENG-API-07](specs/api/engineering-tooling.md#eng-api-07--progressive-deployment-and-operational-pauses).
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
- Collect only what is necessary for diagnosis. Exclude credentials, signed media links, and individual reading history before recording or exporting operational telemetry.
- Keep domain audit records separate from operational telemetry, with restricted access and an independently defined retention period. Record who published, applied a block, or accessed material under an exceptional grant, including the target and outcome. See [ENG-API-01](specs/api/engineering-tooling.md#eng-api-01--logs-metrics-traces-and-alerts).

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
- Run a restore exercise before broad external access and repeat it periodically. Verify database records and their corresponding files together. Reconcile active blocks and revocations, including decisions made after the recovery point, before reopening affected access. If evidence is insufficient, the affected resources remain unavailable. See [ENG-API-06](specs/api/engineering-tooling.md#eng-api-06--safe-migrations-and-access-aware-recovery).
- Runbooks for incident response and rollback.

### Operational runbooks (minimum)

| Situation | Operator workflow and recovery evidence |
|---|---|
| Failed deploy or schema change | Stop rollout, identify the affected artifact and migrations, verify data changes, and choose compatible rollback or forward recovery. Re-run private access, publishing, and the changed flow before resuming. |
| Degraded public reading or media | Compare API and image availability and isolate whether the source is storage, delivery, or authorization. Keep access checks active during degradation. Verify successful page reads and continuing blocks before closing the incident. |
| Data or media recovery | Restore database and asset records to a compatible recovery point; check object references, paid terms, and active blocks before reopening affected access. Record measured data loss and restore duration. |
| Queue backlog or provider outage | Identify the affected work type and pause unsafe replay. Reconcile the source state before releasing retryable work. Confirm backlog age and outcomes return to normal without duplicating alerts, charges, or publish actions. |
| Payment mismatch | Confirm payment state with the provider, reconcile affected invoices and entitlements, and record any replay. Verify an already-paid user is not cut off and no unconfirmed term is activated. |
| Urgent legal enforcement or access incident | Route the case to an authorized operator, record scope and action, and verify effective access through reader and media endpoints. Keep an audit trail and use approved communications for affected parties. |

Assign a response owner and escalation path before deploying each capability. Record time of detection, affected users or workflow, mitigation, recovery evidence, and any required follow-up.

### Performance and scaling

- Establish the first staging baseline with k6 for release listing, opening the reader, loading page media, and concurrent uploads. Set per-workflow latency and error budgets after measuring representative workloads. See [ENG-API-02](specs/api/engineering-tooling.md#eng-api-02--performance-baselines-and-safe-optimization).
- Establish workload assumptions for catalog/search, page delivery, concurrent uploads, queue bursts, and authenticated workspace mutations before choosing scale limits. Media traffic and API traffic require separate measurement.
- Use public caching and background processing only where consistent with authorization and freshness requirements. Watch for stale visibility, slow restriction propagation, and one team exhausting shared work capacity.
- Evaluate load and failure recovery with realistic chapter sizes, multiple teams, and provider delays. Use the result to set alerting thresholds, latency budgets, and concurrency limits; these numbers are not yet approved.

### Cost and capacity controls

- Enforce the approved per-team concurrency limits for uploads and processing. Validate isolation under concurrent workloads and preserve accepted work when another request must wait or retry. Choose numerical limits from the measured baseline.
- Track storage, media egress, processing, queue activity, AI consumption, and observability costs separately so increases can be explained by workload.
- Alert designated owners on storage, image delivery, and observability spend. Limit admission of new variable-cost work, such as AI jobs, without automatic overage charges. Reaching a cost limit does not discard accepted files or interrupt otherwise eligible published reading. Set thresholds and limits from measured use. See [ENG-API-08](specs/api/engineering-tooling.md#eng-api-08--cost-alerts-and-admission-limits).
- Define temporary-file and orphan cleanup without removing assets still referenced by approved content, work in progress, or retained case evidence.
- Use controlled staging resources and provider test modes. Confirm spend thresholds, AI and upload quotas, and ownership of payment and infrastructure alerts before production activation.

### Success and operating measurements

| Measure | Evidence and use |
|---|---|
| Team workflow | For each validation release, record elapsed time from draft to publication, QA returns or rework, assistance requested, and whether the team operated independently. Apply the confirmed two-team/two-chapter threshold first; numeric improvement targets remain open. |
| Public reader availability | Target 99.9% monthly. Sample eligible public reads and verify the chapter response and page images. Count missing images or delivery errors as failed reads; distinguish an expected policy denial from an infrastructure or application failure. Sampling regions, cadence, and latency budgets are open. |
| Moderation operations | Measure triage elapsed time against category targets and track outcomes and backlog age. Review how restrictions propagate to reader and media access separately from notification delivery. |
| Commercial and AI readiness | Evaluate demand and payment reconciliation for each commercial offering independently. For AI, compare human-reviewed quality and unit cost on permitted samples. Treat pricing, revenue, and adoption targets as hypotheses until evaluated. |
| Recovery | Validate the approved recovery point (at most one hour of lost changes) and recovery time (within four hours for critical flows). Use the restored database, media, access restrictions, and operational evidence together. |

### DevOps security baseline

- Protected main branch and required reviews/checks.
- Dependency and container scanning in CI.
- Least-privilege CI/CD credentials.
- Production access logging and MFA.
- Regular patching of runtime/images.

## Security, privacy, and compliance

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

See [Open decisions and evidence](#open-decisions-and-evidence) for legal and privacy evidence required before each affected capability opens. Distinguish the approved product behavior (review cases, handle notice and restoration, and protect evidence) from jurisdiction-specific obligations or automated enforcement rules that still need qualified review.

### Risk controls and verification

| Risk | Required behavior and evidence |
|---|---|
| Cross-team or private media access | Check resource scope on lists, direct access, writes, and media retrieval. Verify removal of an active grant, including after previously issuing a media link. Privileged exceptions expire and remain case-linked and auditable. |
| Stale publication or cached restriction | Revalidate at scheduled execution, confirm what version is exposed, and verify media and cache behavior after overlapping blocks or a restoration. Recovery must not reopen a release still restricted. |
| Exposure of personal or case data | Separate audit, operational diagnostics, case records, exports, and public reporting. Verify redaction, correct recipients, expiration, and least-privilege access without requiring raw sensitive payloads in general logs. |
| Duplicate charge or unauthorized processing | Reconcile the provider state, deduplicate retries, and verify changes apply once to the intended account or team. For AI, verify who is permitted to send the selected material and what quota applies before acceptance. |
| Malicious or invalid content and integrations | Validate and restrict incoming files, external references, and delivery destinations before trusted use. Verify invalid, unavailable, or unapproved inputs fail without exposing private data or stopping unrelated workflows. |

### Security testing minimum

- AuthZ tests for all protected resources (including IDOR cases).
- Session/security regression tests.
- Upload abuse/malware validation tests.
- Webhook signature/idempotency tests.
- Moderation permission/audit tests.
- Periodic backup/restore and incident runbook drills.

## Delivery milestones and operating gates

The product has one scope. Delivery milestones establish implementation order and operating gates determine when a capability can be used. A capability can remain in scope while its rollout gate is open.

### Planning before specifications

Complete and review product and engineering planning across all milestones in this document before drafting implementation specs or creating delivery issues. Record each behavior, boundary, failure outcome, acceptance evidence, and unresolved decision here. An external validation that cannot yet be performed stays visible as a gate; documenting it does not imply it has passed. Endpoint schemas, storage layouts, provider selection, and implementation breakdowns follow the reviewed planning baseline.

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

### M1 planning: internal validation and regression baseline

- **Deliverables and existing evidence:** keep the local seeded workspace, identity, catalog, uploads, QA, private publication, three reader layouts, and correction flow reproducible. The [validation record](archive/operations/pilot-validation.md) records automated two-release runs and the remaining operator and screen-reader checks.
- **Operator acceptance:** complete two independent releases using authorized material, including rejection and rework, private reading, and a corrected page at the same URL. Record material provenance, release IDs, outcome, and blockers. Run the applicable accessibility check and record the result separately from automation.
- **Dependencies and boundary:** this is verification of the existing workflow. M2 planning can proceed while evidence is collected; inviting external teams still requires M1 acceptance and the M2 access controls. Keep this workflow as regression evidence when introducing team-scoped access.

### M2 first package: team access and private-content isolation

**Status:** Planning detail for the first M2 package. **Requirements:** `FR-TEAM-001` through `FR-TEAM-006`, `FR-PUBLSH-002`, `NFR-SEC-001`, `NFR-SEC-002`, and `NFR-SEC-005`.

**Starting point.** The [collaboration schema](../apps/api/src/infra/database/drizzle/schema/collaboration.ts) already models membership, invitations, and assignments to a `Serie`. Several production flows still check membership against a single seeded team; for example, the [private publication service](../apps/api/src/domains/production/application/services/pilot-publication.service.ts) checks that team before issuing media links. Reuse the current identity/session and collaboration records where they fit the approved rules. Replace fixed-team access assumptions with checks against the actual resource scope. Preserve existing identifiers, private visibility, and the working M1 flow.

| Capability | Depends on | Behavior and acceptance evidence |
|---|---|---|
| Approve scanlators and team creation | Existing identity and platform administration | A pending account cannot act as a scanlator. One approved team request creates one team and one active membership for its first administrator. Repeating the same approval cannot duplicate either record. Require an authorized Platform Admin with 2FA and record the decision and actor. |
| Admit members by invitation | Scanlator eligibility and active team administration | Accept only an unexpired, unrevoked invitation for the intended approved user. Record acceptance and activate membership together. A retry must not create another membership. |
| Enforce team and work permissions | Active memberships and approved delegation rules | Resolve the owning team and `Serie` from the stored resource. Use that scope for lists, direct reads, and mutations. A Project Leader can assign eligible participants to work on their assigned `Serie`, but cannot grant roles or perform QA or publication without separate authority. A shared `Serie` does not grant access to another team's releases. |
| Protect private reading and media | Resource-scoped authorization | Check access before returning private release data, previews, or page media. A user from another team cannot gain access by opening a direct release link or a private media reference. After revocation, deny new access through the old membership, including with a still-valid account session. Validate how previously issued media links stop working before approving the package for external access. |
| Revoke access and preserve continuity | Scoped authorization; existing tasks and audit records | Remove the effective permissions granted by the membership or assignment and preserve submitted work. Unassign open tasks when membership ends. Prevent concurrent removals from leaving an active team without an administrator, and record last-admin transfer, recovery, or team closure as applicable. |

**First verification slice.** In staging, use two teams with releases under the same `Serie`. An authorized member of team A can open its private release and pages. A member of team B cannot see that release in lists, open it directly, retrieve its pages, or change it. Remove the member from team A and repeat the checks with the existing session and a previously issued media reference. Record the results alongside the [M2 acceptance evidence](#m2-acceptance-evidence).

**Implementation references:** [M2 API access specification](specs/api/m2-team-access.md) uses the [HTTP contract boundary](adr/ADR-007-shared-http-contracts.md) and [shared CASL policy](adr/ADR-011-casl-authorization.md). Endpoint review, invitation transitions, and private-media delivery remain subject to specification approval. Issuing no new links alone is insufficient revocation evidence if an earlier link still grants access. Billing and cross-team production grants must not create implicit access in this package.

### M2 acceptance evidence

- Before invitations, record M1 operator acceptance and verify in staging that an unapproved invitee, a user from an unrelated team, and a departed member cannot access protected work or assets. Verify a scoped partner has access only to assigned work.
- Record the two teams and the four completed releases. For each release, use NYXO's activity history to identify production, QA, and publication actors; verify that the producer and reviewer were different people. Record elapsed time, rework, and requests for help.
- Guidance and reported problems are compatible with independent operation. A release does not count as independent if Rick had to perform a production, QA, or publishing action for the team. Record the blocker before retrying.
- Verify that a Project Leader cannot grant permissions or publish without the appropriate delegation, and that any exceptional administrator access is case-linked, scoped, time-limited, and audited.

### M2 remaining planning: collaboration, catalog, and restricted production

| Package | Depends on | Deliverable and proof |
|---|---|---|
| Workspace and membership operations | Team access package | Enable dashboard, team settings, membership, invitation recovery, account and team lifecycle, and scoped assignment. Exercise a pending invitee, a departed member with open tasks, and last-admin recovery or closure without loss of submitted work. |
| Canonical catalog | Authorized teams and agreed chapter identity | Register or reuse works, chapters, and ordered parts; submit shared metadata corrections; handle ambiguous duplicates and migration. Verify concurrent registration, distinct `1.1`/`1.10`, separate releases in the same language, and survival of existing reader links. |
| Configurable production and QA | Team assignments, catalog, and asset validation | Use release-specific workflows and expected page order. Exercise partial uploads, explicit replacement, a completed QA cycle with separate actors, and rejection/rework. Changing a team workflow must not silently change in-progress releases. |
| Restricted publication and correction | QA and protected media | Publish to authorized participants, verify restricted reading, and correct the same URL without exposing unreviewed pages or changing other releases' visibility. An unavailable media dependency must give a recoverable outcome. |
| Team partnerships and operational updates | Work-scoped grants and production actions | Exercise independent invitations, scope expansion, task and asset contributions, scoped partner QA where granted, publishing by the lead team, per-release credit, and departure. Send in-app operational notices to the correct team roles and verify no private information crosses unrelated team boundaries. |

Exact team selection, migration mappings, per-stage asset requirements, and private-media revocation remain open. M2 acceptance requires the [four independent invited-team releases and accompanying evidence](#m2-acceptance-evidence), not merely successful deployment.

### M3 planning: manual moderation and platform operations

- **Intake and staff workflow:** support public reporting and tracking, prioritized triage, restricted evidence review, distinguishable community and rights-enforcement permissions, notices, and case disposition. Intake and queue updates alone never restrict a chapter.
- **Action and counter-action:** test one release, all releases of a chapter, multiple chapters, and scope that explicitly covers future releases. Verify overlapping cases, corrections, standing actions, restoration, and what each recipient is allowed to see. Keep the public work page available when its chapters are blocked.
- **Operations:** include platform admin controls, privileged 2FA, exceptional access audit, incident and recovery workflows, and transparency report data. Prove restrictions survive a restore and take effect on the actual media delivery path. The qualified review of jurisdiction and policy is separate from proving the technical behavior.
- **Dependencies and exit evidence:** use M2's scoped identity, private media, and publication state. Run a complete manual case in staging, including review, action, notice, and restoration where eligible; demonstrate that an operator can intervene and that the outcome is auditable. Automatic legal disposition belongs to M8 and is not a prerequisite for the manual flow.

### M4 planning: public discovery, reading, and library

- **Discover:** open the eligible public catalog, search/filters and editorial discovery, service information and policies, and public series and chapter pages. Verify that private work stays out of indexes and that an existing public `Serie` is still discoverable when its chapter releases are blocked.
- **Read:** cover public access, availability explanations, RTL/LTR/vertical reading, continuous transitions, explicit alternatives, stable release links, and no automatic skip of a missing part. Run the language-filter scenarios across catalog lists, following, and chapter notifications, including the direct-link exception.
- **Personalize:** exercise read/resume history, following, favorites, library status, and shared thematic lists; a viewer keeps their own release-language and access rules. Public policy and support surfaces must be usable even when optional discovery features fail.
- **Dependencies and exit evidence:** complete M2 and demonstrate M3 manual readiness. Verify accessibility, observe the public-reader availability measure including images, verify recovery targets and support readiness, and record the public-access decision. Comments and reactions remain disabled until reporting and audited moderation are ready. Exact ranking rules and shared-list visibility remain open.

### M5 planning: team subscription

- **Manage plan and seats:** cover plan selection, preview of additional charges, confirmed checkout, direct active memberships, invoicing, payment methods, and seat reduction without automatic member removal. Test two eligible members competing for the last seat and ensure capacity is never granted by a client-side decision alone.
- **Handle term and failure:** validate seven-day grace, read-only workspace and authorized export, voluntary cancellation at term end, and explicit rescheduling after recovery. Verify already-public releases remain available independently of workspace payment.
- **Dependencies and exit evidence:** validate the team workflow through M2 and reconcile provider outcomes in test mode, including late and repeated confirmation. Confirm price, tax and invoicing, and demand before charging. The reader catalog and Reader Premium launch are not commercial prerequisites.

### M6 planning: Reader Premium and early access

- **Establish eligible inventory:** verify documented commercial authorization before including a release in a paid offering. Distinguish early access with a planned free-access date from Premium exclusivity permitted by the authorization. Confirm sufficient authorized catalog and price/demand before checkout is enabled. Publisher tooling may be delivered later provided the actual authorization is recorded and verified.
- **Enforce the paid term:** cover activation on confirmed payment, cancellation, unsuccessful renewal, gated chapter access, and early-access expiry rechecks. A subscription neither overrides a block nor guarantees access to a release whose commercial authorization no longer applies.
- **Dependencies and exit evidence:** use M4 reading and tested subscription infrastructure. Exercise account entitlement alongside active restriction and public-window checks. Record the reader-specific commercial decision independently of whether M5 is already charging teams.

### M7 planning: OCR and AI-assisted translation

- **Enable with known scope:** start disabled; support team-wide and work-specific controls and a per-team quota. Verify that partnership access does not by itself authorize sending pages to the provider. Explain what goes out, what is retained, and when limits apply before a team enables it.
- **Run and review:** exercise OCR from scoped pages, translation suggestions, pending and failed jobs, human approval of a draft, and usage history. Show that manual work remains possible when unavailable, and that a retry cannot bypass limits or apply generated content.
- **Dependencies and exit evidence:** use M2 production and access. Approve provider terms, regional handling, permitted sample material, quota/cost evidence, and human-reviewed quality before enabling the feature. No provider or commercial usage threshold is selected here.

### M8 planning: publisher, integration, and automation tracks

| Track | Depends on | Deliverable and proof |
|---|---|---|
| Publisher relationships and claims | Catalog ownership and M3 case handling | Verify identity and evidence before publishing a relationship. Verify a claim cannot by itself grant production access, enforcement authority, or a paid entitlement. Agreements and any revenue share remain subject to commercial review. |
| Delivery and outbound integrations | Scoped events from the domain producing the outcome | Provide notification routing and announcements, team and global webhook subscriptions, delivery history, and replay. Verify scoped administration and recipients, payload minimization, and repeat delivery without repeating the underlying action. |
| Legal automation | Proven M3 manual handling and the legal automation gate | Validate each automated action, record its scope and outcome, and let authorized staff pause the rule. Missing or conflicting evidence must preserve the effective decision and trigger human review. |

Each track can be accepted against its own dependencies; completing unrelated payment or AI launches is not required for a track that does not use them.

### Operating gates

| Gate | Evidence required | Status |
|---|---|---|
| Controlled internal validation | Rick completes two independent releases using public-domain or otherwise authorized material in a private workspace, with no charging and no technical blocker. Exercise production, QA, private publication, reading, and correction at the same URL. Record provenance, outcomes, and blockers. | Automated technical verification is [recorded](archive/operations/pilot-validation.md); it does not satisfy the operator acceptance criterion, which remains open in that record. |
| External access | After controlled internal validation, invite real scanlation teams to isolated workspaces, with publication and reading limited to authorized participants. Before opening team registration broadly, at least two independent teams must each complete two chapters, with production and QA performed by different people and without relying on Rick to operate the workflow. Before opening the public catalog, verify team isolation, report intake, and blocking, and review critical accessibility, reliability, and support readiness. | Rick approves access based on technical evidence. Team selection and metric thresholds remain open. Track time to publication, rework, and requests for help. |
| Team subscription | Validate team demand and pricing, entity and tax/invoicing treatment, payment operations, and team entitlements before charging for production tools. | Rick approves charging after technical, legal, and tax validation. Qualified reviewers and evidence owners are still to be assigned. |
| Reader Premium and paid early access | Validate reader demand, price, payment and access operations, and sufficient commercially authorized content before charging readers. | Rick approves separately from the team subscription. Qualified reviewers and evidence owners are still to be assigned. |
| Legal automation | Validate jurisdiction, notice eligibility, deadlines, counter-notices, and restoration rules; verify audit trails, manual intervention, and revocation of access to affected media. | Rick approves product rollout after qualified legal validation and technical verification. The legal reviewer and specific acceptance evidence are still to be assigned. |

Business and legal validation can run alongside planning and development. The team subscription, Reader Premium, and legal automation gates apply independently. Publisher relationship tooling does not need to ship before documenting commercial authorization for a release; a verified authorization is still required before charging for it. Record the approver, supporting evidence, and decision for each gate here.

### Open decisions and evidence

Use this register to distinguish product choices, technical choices, and validations that need outside evidence. An open decision affects only the capability or gate that depends on it. For each resolution, record the decision, approver, rationale, and affected requirements.

| Area | Open decision | Evidence or decision needed | When needed |
|---|---|---|---|
| M1 operator acceptance | Confirm the two manual releases and any remaining accessibility evidence | Record authorized source, release IDs, QA/correction outcomes, blockers, and results of the applicable accessibility check. The merged automation is supporting evidence. | Before inviting external teams |
| Invited teams | Select participating teams, authorized test material, and who can assist without operating the flow for them | Confirm eligibility and independent participants; retain the agreed two-team, two-chapter minimum and record any constraints on public access. | Before M2 invitations |
| Identity and roles | Decide privileged factor enrollment and recovery, application review/reapplication, granular production grants, and exceptional access approver eligibility | Verify QA and publishing separation, last-admin recovery, membership revocation, and case-linked access with independent approval and expiry. | Before the affected M2/M3 capabilities |
| Catalog identity and sources | Define how editions and special chapter labels are identified, which sources may be imported, and how ambiguous conflicts are handled | Use representative multilingual catalog records, special labels, numbered parts, and conflicting published releases to verify reviewed migration and stable URLs. | Before the catalog migration and import specification |
| Production and QA | Define allowed translated-text formats, defaults for task and asset prerequisites, and rules for moving an active release between workflows | Compare real scan workflows, mixed page assets, and examples with unresolved reviews; preserve mandatory QA and validate any partner review against the lead team's policy. | Before the affected production specifications |
| Publication and private media | Choose a media delivery model that can revoke access effectively | Verify the agreed private and unlisted audiences, previously issued media references, cached results, account/team revocation, legal blocks, and scheduled publication. Do not treat a predictable URL as permission for private content. | Before restricted reader rollout and public opening |
| Discovery and personalization | Decide public ranking and indexing details, shared-list visibility, and interaction rules for comments and reactions | Use language and availability examples, editorial and moderation capacity, accessibility, and privacy review. Enable engagement only with reporting and audited moderation. | Before the dependent M4 requirements are specified or enabled |
| Notifications | Decide optional channels and digests, required operational notices, and delivery retention/retry limits | Review reader, team, billing, security, and legal audiences separately; prove deduplication and target authorization on open. | Before delivery-channel rollout |
| Moderation and legal policy | Validate jurisdictions, notice and counter-notice rules, restoration deadlines, age/content restrictions, and transparency definitions | Qualified legal/policy review of scenarios and sample reports. Existing triage and correction targets are product baselines, not a substitute for legal validation. | Before the affected public or legal automation gate |
| Privacy, retention, and evidence | Define deletion, anonymization, retention and case holds by data class, including backups and provider data | Review terms/privacy and data-processing obligations; verify export boundaries, evidence restrictions, expiration, and that restoration cannot revive removed access. | Before handling real data in the affected environment |
| Commercial and publisher terms | Validate team and reader prices, proration calculations, refunds, invoicing and tax, operating entity, publisher terms, rights and proposed revenue share | Separate team demand validation from reader catalog sufficiency. Confirm seat activation and renewal-effective reduction in the provider's test mode; obtain qualified fiscal/legal review and document authorization before including content in a paid offering. | Before the affected M5/M6 commercial gate |
| AI operating limits | Choose provider and permitted inputs, residency/retention terms, quota units, usage thresholds, and cost and quality acceptance | Compare representative authorized samples and costs under a capped workload; verify contractual no-training terms, partner permission, human review, quota reconciliation, and disabled/failed behavior. | Before enabling M7 |
| Architecture and integrations | Select job delivery/replay, search, real-time updates, web/email hosting, and media/CDN approaches and external event contracts | Compare operational burden, delivery semantics, scale, cost, and recovery evidence. Preserve existing approved infrastructure choices unless explicitly superseded. | Before the affected technical specification |
| Capacity and operational ownership | Set workload and latency budgets, storage and backup retention, alert thresholds, support ownership, and incident escalation | Measure representative reads/uploads/queue bursts and rehearse recovery against confirmed availability, RPO, and RTO targets. | Before broad external access |

### Readiness for implementation

- An implementation item links to its milestone and requirement IDs, states its dependencies, and has an approved spec with acceptance cases for success, permission denial, and failure or recovery where applicable.
- Review affected Figma designs and their required states before implementing UI changes under the approved design-first workflow.
- Approve the relevant permissions, state transitions, contracts, and migration or recovery strategy before work on the affected item starts.
- A milestone is accepted when its evidence is recorded and the relevant operating gate is approved. Planning status is separate from completed implementation or operational approval.

## Improvements and evolution backlog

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

### Matrix

| Requirement group | Feature/domain | UI IDs | Primary implementation areas | Test focus |
|---|---|---|---|---|
| FR-PUB-001..010 | Public discovery, reading, engagement, and legal/help pages | `PUB-001..PUB-030`, `READ-001..READ-012`, `GLOB-002..004`, `GLOB-010..016` | catalog/search/public pages/reader | unfiltered browsing before selection, work search independent of release languages, continuous reading, reportable and moderated engagement |
| FR-AUTH-001..006 | Auth/account/security | `AUTH-001..AUTH-017`, `GLOB-009` | auth service, sessions, email, profile prefs | auth and session tests, account deletion with preserved production history, personal export isolation |
| FR-READ-001..004 | Library/following/history | `LIB-001..LIB-010`, `READ-001..READ-012` | reader/user data services | personalization E2E, stop recording versus clear history, privacy and authorization |
| FR-TEAM-001..006 | Scanlator/team workspace | `SCAN-001..SCAN-006`, `TEAM-001..TEAM-010` | teams/memberships/invites/RBAC | team creation, invitation expiry, scoped delegation, access revocation and task reassignment, last-admin recovery, closure without implicit release withdrawal |
| FR-CAT-001..005 | Catalog operations | `CAT-001..CAT-010` | catalog/media/search indexing | chapter and part registration without prior approval, concurrent registrations reusing one canonical record, numbered part identity and ordering, same-language releases across teams, reviewed merge collisions |
| FR-PROD-001..005 | Production workflow | `PROD-001..PROD-015`, `GLOB-017..018` | workflow/tasks/assets/uploads | workflow state tests, in-progress workflow changes, partial batch retry, ordered per-release page checks, upload conflicts and explicit replacement |
| FR-QA-001..004 | QA/review/correction | `QA-001..QA-010` | QA annotations/decisions/versioning | reviewer eligibility, rejection/reopen loops, partial page and sequence re-review, preservation of approved content and links |
| FR-PUBLSH-001..004 | Publishing/access | `PUBL-001..PUBL-008`, `PUB-017..PUB-018`, `READ-012` | publish scheduler/visibility/entitlements | private team reading without production access, direct unlisted access without discovery, QA/block rechecks, voluntary unpublish with stable URL |
| FR-PART-001..006 | Partnerships/claims/co-production credits | `PART-001..PART-006`, `PUB-017..PUB-018`, `PUB-029..PUB-030` | partnership records, release credits, claim linkage | independent invitation and expansion acceptance, scoped access and removal, lead-only publication, per-release credit confirmation, claim routing |
| FR-MOD-001..006 | Moderation/legal ops | `MOD-001..MOD-010`, `PUB-027..PUB-030` | case management/SLA/actions/audit | permission and scope checks, correction expiry returning to review, separate standing decisions, public report aggregation and privacy |
| FR-ADM-001..004 | Platform admin and integrations | `ADM-001..ADM-012`, `GLOB-019..020` | admin services/settings/flags/logs | admin RBAC, audit logs, ops dashboards, team-scoped webhooks and minimized payloads |
| FR-BILL-001..004 | Billing/monetization | `BILL-001..BILL-010`, `PUB-022` | Stripe integration/entitlements | scoped billing authority, confirmed prorated seat additions, reductions at renewal, read-only recovery, reader paid-term and content eligibility |
| FR-NOTIF-001..005 | Notifications | `NOTIF-001..NOTIF-005`, `GLOB-005..007` | event bus/notification service | preference filtering, deduplication by reader and chapter or part, deep-link fallback |
| FR-AI-001..004 | AI/OCR/translation | `AI-001..AI-005` | AI orchestration/quotas/logging | disabled default, per-work precedence, shared quota and warning, no automatic overages, human-review gate, failure handling |
| NFR-UX/SEC/PERF/REL/MAINT | Cross-cutting | all | platform-wide | a11y, perf, security, observability, backups |

### UI coverage status

- Inventory: 196 IDs.
- Detailed briefs: 178 IDs. `PUB-013` through `PUB-030` have inventory entries and still need individual briefs.
- Figma design and approval: pending.

### Next traceability step

After reviewing the full planning baseline, create implementation specs and issues per module and reference:
- requirement IDs (`FR/NFR/BR/LR`)
- UI IDs (`GLOB/PUB/.../AI`)
- test cases (unit/integration/E2E/a11y)

## Work tracking

- Implementation planning is split into [API](specs/api/README.md) and [Web](specs/web/README.md). The Web specs and issues may be prepared now; Web implementation follows the corresponding verified API work and approved designs.
- Track work in [NYXO GitHub Issues](https://github.com/rickneves15/nyxo/issues). The [Wayfinder map](https://github.com/rickneves15/nyxo/issues/1) records earlier decisions and evidence.
- Use the canonical triage labels as written: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, and `wontfix`. A work item is ready for implementation after its specification and acceptance criteria are approved. See [ADR-005](adr/ADR-005-sdd-workflow.md).
- Link delivery issues to the relevant requirements, dependencies, and acceptance tests. Keep scope and domain decisions here; issues track execution and evidence.
- Use a feature branch and pull request for review and CI before merging into `main`.
