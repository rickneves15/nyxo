# NYXO UI Interface Details — Publishing (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Publishing (`PUBL-001` to `PUBL-008`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- QA/production patterns: `docs/design/ui-interface-details-qa-review-correction.md`, `docs/design/ui-interface-details-production.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`PUBL-001...PUBL-008`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, dialogs, toasts, banners, permission/empty/error states).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (Publishing area)

- **Purpose:** control when and how a ChapterRelease becomes available to readers, and manage publication lifecycle changes.
- **Domain terms:** `Publication` records when a ChapterRelease is published and tracks visibility/live status. `Visibility` is `private` (team-only) or `public` (everyone). Reader URL is `/chapter/{chapterReleaseId}` (and optional `/{pageNumber}` in paged mode); never includes a version number.
- **Business rules (PRD/domain baseline):** a release must pass QA before publication. Corrections go through review again. Corrections keep the same release ID and reader URL. Pilot supports immediate publication with `visibility=private` and `status=live`; full product includes public publishing and broader lifecycle management.
- **Preconditions:** publish actions should show prechecks (QA approved, required assets present, no blocking QA/correction state, permissions satisfied). If blocked, route to `QA-010` or relevant blocker UI.
- **Access control:** only authorized team roles can publish/manage publication (e.g., Team Admin / Project Leader series-scoped / permitted release manager). Private publications are visible only to authorized team members; public to everyone (subject to moderation/legal blocks).
- **Feedback/audit:** publish/schedule/unpublish/restore actions require explicit confirmation and produce visible timeline/audit entries.
- **Sensitive actions:** unpublish/remove/restore require destructive/impact confirmation (`GLOB-008`) and clear communication of reader impact.

## PUBL-001 — Release Publishing Panel

### Goal
Provide a single place to review publication readiness and manage publication actions for a release.

### Who can access
- Authorized team members (Team Admin / Project Leader scoped / publish-capable role).

### Entry / exit
- **Entry:** release detail (`PROD-004`) "Publishing" tab/action, QA approved success state.
- **Exit:** publish now (`PUBL-002`), schedule (`PUBL-003`), history (`PUBL-004`), unpublish (`PUBL-005`), restore (`PUBL-006`), availability settings (`PUBL-007`).

### Main UI blocks / sections
- Release context header (series, chapter, language, release ID/status)
- Current publication status card (not published / scheduled / private live / public live / unpublished / blocked)
- Precheck checklist (QA approved, assets complete, no unresolved blockers, permissions, policy checks)
- Visibility and availability summary
- Primary actions (Publish now, Schedule)
- Secondary actions (Unpublish, Restore, View history, Open reader)
- Recent publication events summary

### Primary / secondary actions
- **Primary:** Publish now / Schedule publication.
- **Secondary:** Open history; unpublish/remove; restore; copy reader URL (if published).

### Business data shown
- ChapterRelease identity
- QA/review status
- Publication status, visibility, live state
- Scheduled time (if any)
- Reader URL (if available)
- Precheck results

### States (required)
- **Loading:** loading publication status and prechecks.
- **Empty:** never published (clear CTA to publish).
- **Error:** failed to load status/prechecks; action unavailable with retry.
- **No permission:** read-only status view or hidden actions.
- **Success:** status/actions rendered.
- **Partial:** status loaded but some prechecks unavailable.

### Responsive / behavioral variants
- **Desktop:** two-column panel (status/prechecks + actions/history).
- **Mobile:** stacked cards with sticky primary action area.

### UX / accessibility notes
- Show QA/precheck blockers as actionable links.
- Keep release ID/URL copy action labeled and confirmed by toast.

## PUBL-002 — Publish Now (Private/Public)

### Goal
Publish an approved release immediately.

### Who can access
- Authorized publish-capable team members.

### Entry / exit
- **Entry:** PUBL-001 "Publish now".
- **Exit:** success state (`PUBL-008`) or back to panel with error.

### Main UI blocks / sections
- Publish confirmation modal/page
- Visibility selector (`private` / `public`)
- Availability options summary (standard now; link to advanced availability if needed)
- Precheck summary (pass/warn/block)
- Reader URL preview (post-publish destination)
- Impact notes (who can access, public discoverability when public)
- Confirm/cancel actions

### Primary / secondary actions
- **Primary:** Confirm publish.
- **Secondary:** Cancel; change visibility.

### Business data shown
- Release context
- Visibility choice
- Precheck results
- Expected reader URL
- Access impact

### States (required)
- **Loading:** precheck loading; publish submission in progress.
- **Empty:** N/A.
- **Error:** precheck failed; publish failed; permission denied; already published conflict.
- **No permission:** cannot publish (disabled + explanation).
- **Success:** publication created/live; transition to `PUBL-008`.
- **Partial:** published but follow-up UI refresh fails (show success + refresh action).

### Responsive / behavioral variants
- **Desktop:** modal/dialog.
- **Mobile:** full-screen confirmation sheet/page.

### UX / accessibility notes
- Default visibility should be safest option (recommended: private) unless user explicitly chooses public.
- Public publish requires explicit confirmation copy about audience visibility.
- Double-submit protection on confirm.

## PUBL-003 — Schedule Publication

### Goal
Schedule a release to publish at a future date/time.

### Who can access
- Authorized publish-capable team members.

### Entry / exit
- **Entry:** PUBL-001 "Schedule".
- **Exit:** panel with scheduled status; cancel schedule action.

### Main UI blocks / sections
- Schedule form (date, time, timezone)
- Visibility selection (`private` / `public`)
- Precheck summary
- Schedule preview ("Will publish on...")
- Conflict/warning area (past time, missing prechecks, existing schedule)
- Confirm/cancel actions

### Primary / secondary actions
- **Primary:** Confirm schedule.
- **Secondary:** Cancel; edit time; remove existing schedule.

### Business data shown
- Selected datetime/timezone
- Visibility
- Precheck status
- Current schedule (if editing)

### States (required)
- **Loading:** loading/saving/canceling schedule.
- **Empty:** no schedule set.
- **Error:** invalid/past time; timezone missing; conflict; save failure.
- **No permission:** cannot schedule.
- **Success:** scheduled confirmation and status updated.
- **Partial:** schedule saved but notification/reminder setup fails (if applicable).

### Responsive / behavioral variants
- **Desktop:** modal.
- **Mobile:** full-screen form.

### UX / accessibility notes
- Show timezone explicitly and clearly.
- Provide "Cancel schedule" with confirmation.

## PUBL-004 — Publication / Version History

### Goal
Show publication lifecycle events for a release.

### Who can access
- Team members with release access; admins/moderators may have extended view.

### Entry / exit
- **Entry:** PUBL-001 "View history", release activity.
- **Exit:** publication panel, moderation case (if linked), reader URL.

### Main UI blocks / sections
- History timeline/table
- Event filters (published, scheduled, unpublished, restored, blocked, visibility changed)
- Event details (actor, time, visibility, status, reason)
- Links to related correction/moderation actions

### Primary / secondary actions
- **Primary:** Review history.
- **Secondary:** Filter; open related event/context.

### Business data shown
- Publication events
- Actor and timestamp
- Visibility/live status changes
- Reasons/notes (for unpublish/remove/restore)

### States (required)
- **Loading:** skeleton timeline.
- **Empty:** no publication events.
- **Error:** load failure.
- **No permission:** restricted details hidden.
- **Success:** history rendered.
- **Partial:** some event details unavailable.

### Responsive / behavioral variants
- **Desktop:** table/timeline split view.
- **Mobile:** stacked timeline.

### UX / accessibility notes
- Use clear event labels ("Published (Private)", "Unpublished", "Restored").
- Timestamps should be readable and locale-aware.

## PUBL-005 — Unpublish / Remove Release

### Goal
Withdraw a published release from reader access.

### Who can access
- Authorized team admins/managers; platform/moderation roles for policy actions.

### Entry / exit
- **Entry:** PUBL-001 action, moderation action context.
- **Exit:** panel with unpublished/removed status.

### Main UI blocks / sections
- Destructive confirmation dialog/page (`GLOB-008` pattern)
- Action type selection (Unpublish / Remove) with product-rule explanations
- Reason selector/input (required for moderation/policy contexts; recommended generally)
- Impact summary (reader access removed, URL behavior, team visibility)
- Confirm/cancel actions

### Primary / secondary actions
- **Primary:** Confirm unpublish/remove.
- **Secondary:** Cancel.

### Business data shown
- Release/publication context
- Current visibility/status
- Reason
- Impact on readers/URL

### States (required)
- **Loading:** submitting.
- **Empty:** reason missing when required.
- **Error:** action failed; permission denied.
- **No permission:** action hidden/blocked.
- **Success:** release unpublished/removed; status updated.
- **Partial:** status changed but downstream invalidation/notification feedback delayed.

### Responsive / behavioral variants
- **Desktop:** modal.
- **Mobile:** full-screen confirmation.

### UX / accessibility notes
- Destructive action labels must be explicit.
- Explain difference between unpublish/remove in plain language.

## PUBL-006 — Restore Release / Publication

### Goal
Restore a previously unpublished/removed release when eligible.

### Who can access
- Authorized team/admin/moderation roles depending on cause.

### Entry / exit
- **Entry:** PUBL-001 action, moderation case resolution.
- **Exit:** panel with restored/published status.

### Main UI blocks / sections
- Restore confirmation dialog
- Eligibility/precheck summary
- Visibility/status to restore
- Reason/note (optional/recommended)
- Confirm/cancel

### Primary / secondary actions
- **Primary:** Confirm restore.
- **Secondary:** Cancel.

### Business data shown
- Previous publication state
- Restore target state
- Eligibility constraints
- Reason

### States (required)
- **Loading:** checking eligibility; restoring.
- **Empty:** N/A.
- **Error:** not eligible; restore failed.
- **No permission:** blocked.
- **Success:** restored.
- **Partial:** restored but history refresh delayed.

### Responsive / behavioral variants
- **Desktop:** modal.
- **Mobile:** full-screen confirmation.

### UX / accessibility notes
- Show why restore is disabled when ineligible.

## PUBL-007 — Availability Settings (Early Access / Premium)

### Goal
Configure access window/eligibility rules for a published or scheduled release.

### Who can access
- Authorized publish-capable team/admin roles.

### Entry / exit
- **Entry:** PUBL-001/PUBL-002/PUBL-003 advanced options.
- **Exit:** back to publishing panel.

### Main UI blocks / sections
- Availability mode selector (Public now, Scheduled, Premium-only, Early access window, Team/private)
- Date/time window controls (start/end)
- Eligibility summary (who can access now/later)
- Conflict warnings (overlapping rules, past dates)
- Save/cancel

### Primary / secondary actions
- **Primary:** Save availability settings.
- **Secondary:** Reset/remove early access rule.

### Business data shown
- Availability mode
- Start/end times
- Audience eligibility
- Current publication status

### States (required)
- **Loading:** loading/saving.
- **Empty:** default availability (standard).
- **Error:** invalid window/conflicting rules/save failure.
- **No permission:** read-only.
- **Success:** settings saved.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** panel/modal.
- **Mobile:** full-screen form.

### UX / accessibility notes
- Use plain-language summary of resulting access ("Public after X", "Premium only until Y").
- Timezone must be explicit.

## PUBL-008 — Post-Publish Success State

### Goal
Confirm publication outcome and guide next actions.

### Who can access
- Authorized users who completed publish action.

### Entry / exit
- **Entry:** successful publish now (`PUBL-002`) or schedule confirmation (`PUBL-003`).
- **Exit:** open reader, copy URL, go to release detail, go to publication history.

### Main UI blocks / sections
- Success icon/message
- Publication summary (visibility, live/scheduled status, timestamp)
- Reader URL/link card + copy button
- Next actions (Open reader, View release, View history, Share/manage availability)
- Warnings/notes (private visibility reminder, scheduled time)

### Primary / secondary actions
- **Primary:** Open reader / View release.
- **Secondary:** Copy URL; view history; manage availability.

### Business data shown
- Publication status
- Visibility
- Publish/schedule timestamp
- Reader URL

### States (required)
- **Loading:** finalizing confirmation (short).
- **Empty:** N/A.
- **Error:** publish succeeded but URL/status fetch fails (show partial success warning).
- **No permission:** N/A.
- **Success:** core state.
- **Partial:** published but copy/share link unavailable.

### Responsive / behavioral variants
- **Desktop:** modal or success panel.
- **Mobile:** full-screen success state.

### UX / accessibility notes
- Copy action confirms via toast ("Link copied").
- If private, clearly state who can access.

## Cross-interface behavior checklist (PUBL)

- QA-approved precheck is visible before publishing.
- Visibility (`private/public`) and status (`live/scheduled/unpublished/removed/blocked`) are clearly separated.
- Publish/schedule/unpublish/restore actions require confirmation and show feedback.
- Reader URL remains release-based (no version in URL).
- Corrections do not create new release identity; publication UI must reflect this.
- Desktop/mobile and dark/light variants are required in Figma.
