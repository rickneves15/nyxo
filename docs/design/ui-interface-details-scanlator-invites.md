# NYXO UI Interface Details — Scanlator Application / Invites (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Scanlator Application / Invites (`SCAN-001` to `SCAN-006`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Auth/account patterns: `docs/design/ui-interface-details-auth-account.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`SCAN-001...SCAN-006`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shells, forms, toasts, banners, dialogs, upload, empty/error states).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (Scanlator/Invites area)

- **Purpose:** support the transition from reader/account to scanlation participant (application) and into team collaboration (invites/onboarding).
- **Domain terms (glossary):** Scanlator = approved user who can join teams and perform production work. ScanlatorApplication statuses: `pending | approved | rejected` (domain model). Team invite acceptance is part of collaboration onboarding.
- **Access:** authenticated users for application/invite flows. Public landing (`SCAN-001`) may be visible to visitors but CTA requires login.
- **Permissions/eligibility:** users with an existing pending application see status instead of a new form; rejected users may see cooldown/reapply date (`canReapplyAt` concept from domain model). Already-approved scanlators see "Go to workspace / Teams" state.
- **Feedback:** form submissions use inline validation + submit loading + success confirmation. Invite actions use toasts and clear status badges.
- **Trust/safety:** collect only necessary application info; show clear review status and reason when rejected. Avoid exposing internal moderation notes beyond user-facing review reason.
- **Responsive:** desktop centered form/workflow layouts; mobile stacked single-column.

## SCAN-001 — "Become a Scanlator" Landing

### Goal
Explain what a scanlator is, requirements, and how to apply.

### Who can access
- Visitors and authenticated users.
- CTA/state adapts to current user status.

### Entry / exit
- **Entry:** home CTA (`PUB-010`), public nav/footer link, account menu, onboarding intent selection (`AUTH-007`).
- **Exit:** login/signup (`AUTH-001/002`), application form (`SCAN-002`), application status (`SCAN-003`), team workspace (`TEAM-001`).

### Main UI blocks / sections
- Hero/title ("Become a scanlator")
- Value proposition (contribute to production, join teams, publish with quality)
- Requirements/expectations list (languages, roles, portfolio/examples, conduct)
- Process steps (Apply -> Review -> Join/create team -> Start producing)
- Role examples chips (translator, cleaner, typesetter, QA, redrawer)
- Primary CTA area (state-aware)
- FAQ/help links

### Primary / secondary actions
- **Primary:** Apply as scanlator / View application status / Go to workspace.
- **Secondary:** Sign in; learn more; contact/support.

### Business data shown
- Application eligibility/status (for logged-in user)
- Requirements and process steps
- Supported role types/languages (informational)

### States (required)
- **Loading:** user eligibility/status loading (CTA placeholder).
- **Empty:** N/A (static content).
- **Error:** failed to load user application status (fallback to generic CTA with safe handling).
- **No permission:** logged-out users can view page but must sign in to apply.
- **Success:** navigation to correct next step.
- **Partial:** static page loads but status widget fails.

### Responsive / behavioral variants
- **Desktop:** two-column/hero + content sections.
- **Mobile:** stacked sections with sticky/visible CTA.
- **Dark/light:** supported.

### UX / accessibility notes
- CTA label must reflect state: "Apply now", "Sign in to apply", "View application status", "You're approved".
- Keep requirements concise and scannable.

## SCAN-002 — Scanlator Application Form

### Goal
Collect application information for scanlator review.

### Who can access
- Authenticated users eligible to apply.

### Entry / exit
- **Entry:** SCAN-001 CTA.
- **Exit:** application status (`SCAN-003`) on success, cancel/back.

### Main UI blocks / sections
- Form header and instructions
- Personal/experience fields (display name confirmation, experience summary)
- Languages selection (multi-select)
- Roles selection (translator, cleaner, typesetter, QA, redrawer, other)
- Portfolio/proof links (URL inputs)
- Optional notes/message to reviewers
- Agreement/terms acknowledgment (community/conduct rules) **Recommended**
- Submit/cancel actions

### Primary / secondary actions
- **Primary:** Submit application.
- **Secondary:** Save draft (recommended if supported), cancel, add/remove links.

### Business data shown
- Applicant account info (prefilled where available)
- Experience text
- Languages
- Requested roles
- Portfolio links
- Submission status

### States (required)
- **Loading:** loading form/prefill; submitting.
- **Empty:** new application form.
- **Error:** required field missing; invalid URL; duplicate pending application; network/server error.
- **No permission:** not eligible (already pending/approved/cooldown) -> redirect to `SCAN-003`.
- **Success:** application submitted confirmation.
- **Partial:** draft save fails / submission retries.

### Responsive / behavioral variants
- **Desktop:** centered form card or two-column layout.
- **Mobile:** single-column stacked form.

### UX / accessibility notes
- Multi-select fields keyboard accessible.
- URL validation with clear examples.
- Show "What happens next" after submit.

## SCAN-003 — Application Status

### Goal
Show current scanlator application review status and next steps.

### Who can access
- Authenticated applicants.

### Entry / exit
- **Entry:** post-submit, SCAN-001, account menu/settings.
- **Exit:** reapply (`SCAN-004`) if eligible, team workspace/create team (`TEAM-001/002`), home.

### Main UI blocks / sections
- Status badge (Pending / Approved / Rejected)
- Status explanation
- Application summary (submitted date, languages, roles)
- Review reason/message (especially for rejection)
- Reapply eligibility/date (if rejected/cooldown)
- Next-step CTAs

### Primary / secondary actions
- **Primary:** Continue to workspace (approved) / Reapply (eligible) / Back home.
- **Secondary:** View submitted application details.

### Business data shown
- Application status
- Submitted/reviewed timestamps
- Reviewer reason (user-facing)
- Reapply availability (`canReapplyAt` concept)

### States (required)
- **Loading:** status loading.
- **Empty:** no application found (CTA to apply).
- **Error:** failed to load status.
- **No permission:** account mismatch; sign-in required.
- **Success:** status displayed.
- **Partial:** status loaded but details incomplete.

### Responsive / behavioral variants
- **Desktop/mobile:** status card + details panel.

### UX / accessibility notes
- Status uses badge + text + icon.
- Rejection reason should be respectful and clear.
- Cooldown countdown/date shown plainly.

## SCAN-004 — Reapply Application

### Goal
Allow eligible rejected applicants to submit a new application.

### Who can access
- Authenticated users whose prior application was rejected and reapply is allowed.

### Entry / exit
- **Entry:** SCAN-003 CTA.
- **Exit:** SCAN-003 pending status on success.

### Main UI blocks / sections
- Reapply notice (what changed / guidance)
- Prefilled application form (from previous submission)
- Updated fields and resubmit action

### Primary / secondary actions
- **Primary:** Resubmit application.
- **Secondary:** Edit fields; cancel.

### Business data shown
- Previous application summary
- Cooldown/eligibility
- Editable application fields

### States (required)
- **Loading:** loading previous data; submitting.
- **Empty:** rare (no prior data) fallback to new form.
- **Error:** cooldown active; validation/network errors.
- **No permission:** not eligible.
- **Success:** resubmitted.
- **Partial:** prefill partially unavailable.

### Responsive / behavioral variants
- **Desktop/mobile:** same as SCAN-002.

### UX / accessibility notes
- Clearly show why reapply is available now.
- Preserve edits on failed submit.

## SCAN-005 — Team Invite Acceptance

### Goal
Allow a user to accept or decline a team invitation.

### Who can access
- Authenticated invited user.

### Entry / exit
- **Entry:** invite email/deep link, notification, `AUTH-016` received invites.
- **Exit:** team workspace (`TEAM-001`) on accept, invites list/home on decline.

### Main UI blocks / sections
- Invite card (team name/avatar, role, invited by, message)
- Scope/permissions summary (role and optional series scope)
- Expiration/status
- Accept/Decline actions

### Primary / secondary actions
- **Primary:** Accept invite.
- **Secondary:** Decline; view team public profile (if available).

### Business data shown
- Team identity
- Role/scope
- Inviter
- Expiration timestamp
- Invite status

### States (required)
- **Loading:** loading invite; accepting/declining.
- **Empty:** invite not found.
- **Error:** expired invite; already used; action failed.
- **No permission:** invite belongs to another account.
- **Success:** accepted/declined confirmation.
- **Partial:** accepted but team context load fails.

### Responsive / behavioral variants
- **Desktop:** centered card.
- **Mobile:** full-width card.

### UX / accessibility notes
- Show role/scope before accepting.
- Decline can be lightweight; accept should confirm resulting access.

## SCAN-006 — Team Member Onboarding

### Goal
Help a newly joined scanlator/member understand workspace basics.

### Who can access
- Authenticated users who just joined a team (or first-time team access).

### Entry / exit
- **Entry:** after invite acceptance, first team workspace access.
- **Exit:** team dashboard (`TEAM-001`), assigned release/task, settings.

### Main UI blocks / sections
- Welcome message with team name
- Checklist (complete profile, review role, view releases/tasks, notification preferences)
- Role/permissions summary
- Suggested next actions CTA
- Skip/dismiss option

### Primary / secondary actions
- **Primary:** Go to team dashboard / first task.
- **Secondary:** Skip onboarding; open settings.

### Business data shown
- Team name
- User role in team
- Assigned series/tasks (if any)
- Onboarding progress

### States (required)
- **Loading:** loading onboarding checklist.
- **Empty:** no assigned tasks yet (show alternative actions).
- **Error:** failed to load/save progress.
- **No permission:** N/A (user already member).
- **Success:** onboarding completed/dismissed.
- **Partial:** some checklist items unavailable.

### Responsive / behavioral variants
- **Desktop:** modal or dedicated page with checklist.
- **Mobile:** stacked steps/cards.

### UX / accessibility notes
- Skippable and non-blocking.
- Checklist progress visible and keyboard accessible.

## Cross-interface behavior checklist (SCAN)

- Application statuses are explicit (`pending`, `approved`, `rejected`) with clear next steps.
- Cooldown/reapply eligibility is visible when applicable.
- Invite actions show role/scope and expiration before acceptance.
- All forms provide inline validation and error recovery.
- Desktop/mobile and dark/light variants are required in Figma.
