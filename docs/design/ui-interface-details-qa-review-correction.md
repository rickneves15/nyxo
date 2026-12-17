# NYXO UI Interface Details — QA / Review / Correction (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** QA / Review / Correction (`QA-001` to `QA-010`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Production patterns: `docs/design/ui-interface-details-production.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`QA-001...QA-010`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, dialogs, toasts, media viewer, uploader, permission/empty/error states).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (QA/Correction area)

- **Purpose:** ensure chapter releases meet quality standards before publishing and support corrections after publication without losing release identity.
- **Domain terms:** QA Stage (mandatory final review stage), Review Cycle (`in_review -> approved/rejected`), Correction (updates assets/metadata of an already-published ChapterRelease; does not create a new release; triggers re-review).
- **Business rules (PRD):** QA is required. Rejection reopens work. Correction submits replacement for review; ChapterRelease ID and reader URL stay the same. What readers see during correction review must be explicitly communicated in UI (current approved published version remains visible until replacement is approved/re-published as defined by product spec).
- **Access:** QA/reviewer roles, Project Leaders (series-scoped), Team Admins; permissions may vary.
- **Feedback:** approve/reject/correction actions require clear confirmation, reason capture (reject/correction), and visible timeline entries.
- **Accessibility:** annotation tools must be keyboard accessible; image review supports zoom/pan and clear focus; status never color-only.

## QA-001 — QA Queue

### Goal
Show releases waiting for QA review and prioritize work.

### Who can access
- QA reviewers, Project Leaders (scoped), Team Admins.

### Entry / exit
- **Entry:** team dashboard, sidebar "QA", release detail QA tab.
- **Exit:** review screen (`QA-002`), release detail (`PROD-004`).

### Main UI blocks / sections
- Header + counts (pending, in review, rejected/reopened)
- Filters (series, assignee/reviewer, priority, SLA/age, status)
- Queue table/list (release, series/chapter, language, submitted by, waiting time, blockers)
- Row action "Review"

### Primary / secondary actions
- **Primary:** Open review.
- **Secondary:** Filter/sort; assign reviewer.

### Business data shown
- ChapterRelease identity
- Current QA status
- Submission time / wait age
- Series/chapter/language
- Blockers/priority

### States (required)
- **Loading:** skeleton list.
- **Empty:** "No releases waiting for QA".
- **Error:** load failure.
- **No permission:** scoped view only.
- **Success:** queue rendered.
- **Partial:** assignment action fails.

### Responsive / behavioral variants
- **Desktop:** table.
- **Mobile:** cards.

### UX / accessibility notes
- Aging/SLA indicators use text + icon/color.

## QA-002 — Release Review Screen (QA)

### Goal
Review release pages/assets and make an approval or rejection decision.

### Who can access
- Authorized QA reviewers.

### Entry / exit
- **Entry:** QA-001, release detail QA tab.
- **Exit:** approve (`QA-006`), reject (`QA-005`), back to queue/release.

### Main UI blocks / sections
- Header (release context, status, reviewer)
- Page/asset navigator (thumbnails/page list)
- Main viewer (`QA-003` integration)
- Checklist panel (`QA-004`)
- Annotations/comments panel
- Decision actions (Approve / Reject / Request changes if modeled)

### Primary / secondary actions
- **Primary:** Approve or reject release.
- **Secondary:** Add annotation; navigate pages; mark checklist items.

### Business data shown
- Release/chapter/series
- Pages/assets under review
- Checklist status
- Existing annotations
- Prior QA decisions

### States (required)
- **Loading:** review data/assets loading.
- **Empty:** no assets/pages to review (blocking).
- **Error:** asset load failure; decision action failure.
- **No permission:** read-only view.
- **Success:** decision saved.
- **Partial:** some pages fail to load.

### Responsive / behavioral variants
- **Desktop:** 3-pane layout (pages, viewer, checklist/annotations).
- **Mobile:** stacked with drawers/tabs.

### UX / accessibility notes
- Keep decision actions visible but protected from accidental clicks.

## QA-003 — Page Viewer with Annotations

### Goal
Inspect pages and leave precise visual feedback.

### Who can access
- QA reviewers and authorized collaborators.

### Entry / exit
- **Entry:** QA-002 viewer.
- **Exit:** return to review.

### Main UI blocks / sections
- Image viewer with zoom/pan
- Page navigation (prev/next/jump)
- Annotation tools (point/pin, area/rectangle optional)
- Annotation thread list (by page)
- Comment input and resolve toggle

### Primary / secondary actions
- **Primary:** Create annotation.
- **Secondary:** Edit/delete/resolve annotation; zoom; navigate.

### Business data shown
- Page image
- Annotation coordinates/area
- Comment text/author/time
- Resolved/unresolved status

### States (required)
- **Loading:** image loading.
- **Empty:** no annotations yet.
- **Error:** annotation save/load failure.
- **No permission:** can view but not comment (or no access).
- **Success:** annotation created/resolved.
- **Partial:** image loads but annotations fail.

### Responsive / behavioral variants
- **Desktop:** viewer + side annotation panel.
- **Mobile:** full-screen viewer + bottom sheet comments.

### UX / accessibility notes
- Annotation markers need list equivalent (not pointer-only).
- Resolve state visible by text/icon.

## QA-004 — QA Checklist Panel

### Goal
Standardize review criteria.

### Who can access
- QA reviewers.

### Entry / exit
- **Entry:** QA-002 panel.
- **Exit:** stays within review.

### Main UI blocks / sections
- Checklist groups (text, cleaning, typesetting, layout, assets)
- Item status (pass/fail/na/pending)
- Notes per item (optional)
- Completion summary

### Primary / secondary actions
- **Primary:** Mark checklist item.
- **Secondary:** Add note; expand/collapse group.

### Business data shown
- Checklist items
- Item outcomes
- Reviewer notes
- Completion percentage

### States (required)
- **Loading:** checklist loading.
- **Empty:** no checklist configured (show default/template prompt).
- **Error:** save failure.
- **No permission:** read-only.
- **Success:** saved.
- **Partial:** some items fail to save.

### Responsive / behavioral variants
- **Desktop:** side panel.
- **Mobile:** collapsible accordion.

### UX / accessibility notes
- Use clear pass/fail labels.

## QA-005 — Rejection Modal

### Goal
Capture rejection reason and route work back for fixes.

### Who can access
- Authorized QA reviewers.

### Entry / exit
- **Entry:** QA-002 "Reject" action.
- **Exit:** close/cancel or confirm rejection.

### Main UI blocks / sections
- Rejection reason (required)
- Affected pages/tasks/stages selector (optional but recommended)
- Severity/priority (optional)
- Reopen tasks option summary
- Confirm/cancel actions

### Primary / secondary actions
- **Primary:** Confirm rejection.
- **Secondary:** Cancel.

### Business data shown
- Release context
- Rejection reason
- Affected items
- Reopen impact summary

### States (required)
- **Loading:** submitting.
- **Empty:** reason missing (validation).
- **Error:** submit failure.
- **No permission:** action blocked.
- **Success:** rejection recorded.
- **Partial:** rejection saved but task reopen feedback delayed.

### Responsive / behavioral variants
- **Desktop:** modal.
- **Mobile:** full-screen modal/sheet.

### UX / accessibility notes
- Require reason.
- Explain consequence: release returns for fixes; tasks may reopen.

## QA-006 — Approval Modal

### Goal
Confirm release is ready to move forward to publication.

### Who can access
- Authorized QA reviewers.

### Entry / exit
- **Entry:** QA-002 "Approve".
- **Exit:** close/cancel or confirm approval.

### Main UI blocks / sections
- Approval summary
- Checklist completion/pending warnings
- Unresolved annotations warning (if any)
- Confirm/cancel actions

### Primary / secondary actions
- **Primary:** Confirm approval.
- **Secondary:** Cancel.

### Business data shown
- Release context
- Checklist completion
- Unresolved annotations count

### States (required)
- **Loading:** submitting.
- **Empty:** N/A.
- **Error:** submit failure.
- **No permission:** blocked.
- **Success:** approved.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** modal.

### UX / accessibility notes
- Warn when approving with unresolved items (if allowed).

## QA-007 — QA / Review History

### Goal
Trace QA decisions and correction cycles.

### Who can access
- Team members with release access.

### Entry / exit
- **Entry:** release detail QA tab, review screen.
- **Exit:** open specific review/correction.

### Main UI blocks / sections
- Timeline/list of review cycles
- Decision entries (approved/rejected)
- Reviewer, timestamp, reason/notes
- Links to annotations/corrections

### Primary / secondary actions
- **Primary:** View cycle details.
- **Secondary:** Filter by cycle/actor.

### Business data shown
- Review cycles
- Decisions
- Reasons
- Actors/timestamps

### States (required)
- **Loading:** skeleton.
- **Empty:** no QA history.
- **Error:** load failure.
- **No permission:** restricted.
- **Success:** history shown.
- **Partial:** detail missing.

### Responsive / behavioral variants
- **Desktop/mobile:** timeline.

### UX / accessibility notes
- Distinguish initial review vs correction re-review.

## QA-008 — Published Release Correction Flow

### Goal
Submit a correction for an already-published release.

### Who can access
- Authorized team members (Team Admin / Project Leader / permitted production role).

### Entry / exit
- **Entry:** published release detail, publication panel.
- **Exit:** correction submitted to QA (`QA-001/002`) or cancel.

### Main UI blocks / sections
- Correction context (published release, current live version info)
- Asset/page selector for replacement
- Upload replacement assets (`GLOB-017`)
- Correction reason/notes (required recommended)
- Impact notice (same release ID/URL; re-review required)
- Submit/cancel actions

### Primary / secondary actions
- **Primary:** Submit correction for re-QA.
- **Secondary:** Upload/replace files; cancel.

### Business data shown
- ChapterRelease ID/context
- Current published assets/pages
- Replacement files
- Correction reason

### States (required)
- **Loading:** uploading/submitting.
- **Empty:** no replacement selected.
- **Error:** invalid file/upload/submit failure.
- **No permission:** blocked.
- **Success:** correction submitted.
- **Partial:** upload partial failure.

### Responsive / behavioral variants
- **Desktop:** page or large modal.
- **Mobile:** full-screen flow.

### UX / accessibility notes
- Explicitly communicate "same release, same URL" and "re-review required".
- Show what stays live until approval (product-rule copy).

## QA-009 — Correction Before/After Comparison

### Goal
Compare current and corrected assets before approving correction.

### Who can access
- QA reviewers.

### Entry / exit
- **Entry:** QA-002 during correction review, QA-008 follow-up.
- **Exit:** back to review.

### Main UI blocks / sections
- Before/after viewer (side-by-side or slider)
- Page/asset selector
- Metadata differences (version, uploader, timestamp)
- Decision context

### Primary / secondary actions
- **Primary:** Compare and proceed to decision.
- **Secondary:** Switch compare mode; change page.

### Business data shown
- Current published asset
- Proposed correction asset
- Metadata/version differences

### States (required)
- **Loading:** loading assets.
- **Empty:** no correction assets.
- **Error:** compare load failure.
- **No permission:** read-only.
- **Success:** comparison shown.
- **Partial:** one side fails to load.

### Responsive / behavioral variants
- **Desktop:** side-by-side.
- **Mobile:** slider/toggle.

### UX / accessibility notes
- Slider keyboard accessible; labels "Before/After".

## QA-010 — QA-Blocked State

### Goal
Prevent publication when QA requirements are not met.

### Who can access
- Team members attempting to publish.

### Entry / exit
- **Entry:** publish flow when release not approved or QA pending.
- **Exit:** open QA queue/review, fix issues.

### Main UI blocks / sections
- Blocking message
- Reasons (not approved, unresolved annotations, checklist incomplete, etc.)
- Affected items links
- CTA to QA/review

### Primary / secondary actions
- **Primary:** Go to QA review.
- **Secondary:** Back to release.

### Business data shown
- Blocking reasons
- Release QA status
- Pending item counts

### States (required)
- **Loading:** checking prerequisites.
- **Empty:** N/A.
- **Error:** prerequisite check failed.
- **No permission:** N/A.
- **Success:** becomes unblocked when resolved.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** inline panel/banner or page state.

### UX / accessibility notes
- Use clear blocking language and actionable links.

## Cross-interface behavior checklist (QA)

- QA stage is mandatory and visually distinct.
- Approve/reject require clear decision feedback and history entries.
- Rejection reason is required; reopened work is visible.
- Corrections keep ChapterRelease ID/URL and trigger re-review.
- Annotations are page-specific and resolvable.
- Desktop/mobile and dark/light variants are required in Figma.
