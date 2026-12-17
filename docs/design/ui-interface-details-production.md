# NYXO UI Interface Details — Production / Releases / Tasks / Assets (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Production / Releases / Tasks / Assets (`PROD-001` to `PROD-015`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Team/catalog patterns: `docs/design/ui-interface-details-team-workspace.md`, `docs/design/ui-interface-details-catalog-operations.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`PROD-001...PROD-015`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, table, filters, uploader, dialogs, toasts, media viewer).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (Production area)

- **Purpose:** run scanlation production from release creation to QA-ready assets.
- **Domain terms:** ChapterRelease (team work on one canonical Chapter in one language), WorkflowStage, Task, Asset. One ChapterRelease per `(team, chapter, language)`. Asset types: `raw`, `cleaned`, `redraw`, `translated_text`, `typeset`, `final`.
- **Workflow (domain baseline):** Draft -> Translation -> Cleaning -> Typesetting -> QA -> Approved -> Published. QA is mandatory. Full product may include configurable workflows/templates, but the UI must clearly preserve QA gate and stage/status distinction.
- **Task states (pilot-approved baseline):** `todo`, `in_progress`, `done`, `reopened` (reopened driven by QA rejection). Full product UI can support additional metadata (priority/due/assignees/page ranges) while keeping these statuses.
- **Access:** team members with production permissions; series-scoped Project Leader restrictions apply.
- **Traceability:** show who changed stage/task/asset and when (timeline/activity).
- **Responsive:** desktop kanban/table; mobile list/column views with drawers/sheets.

## PROD-001 — Releases List (Team/Series)

### Goal
Track all chapter releases in production.

### Who can access
- Team members with production view permissions.

### Entry / exit
- **Entry:** team dashboard, series detail, sidebar "Releases".
- **Exit:** create release (`PROD-002`), release detail (`PROD-004`), board (`PROD-003`).

### Main UI blocks / sections
- Header + "Create release" CTA
- Filters (series, chapter, language, status, stage, assignee)
- Releases table/list (series, chapter, language, stage, status, assignees, updated, blockers)
- Quick actions (open, assign, move stage where allowed)

### Primary / secondary actions
- **Primary:** Open release; create release.
- **Secondary:** Filter/sort; quick actions.

### Business data shown
- ChapterRelease identity
- Series/chapter/language
- Current workflow stage
- Lifecycle/release status
- Assignees and update time

### States (required)
- **Loading:** table skeleton.
- **Empty:** no releases yet.
- **Error:** load failure.
- **No permission:** restricted actions hidden.
- **Success:** list rendered.
- **Partial:** some quick actions fail.

### Responsive / behavioral variants
- **Desktop:** table.
- **Mobile:** cards.

### UX / accessibility notes
- Stage and release status shown as separate labels.

## PROD-002 — Create Release

### Goal
Start a new ChapterRelease for a team/chapter/language.

### Who can access
- Team members with release creation permission (typically Team Admin / Project Leader).

### Entry / exit
- **Entry:** PROD-001 CTA, series/chapter context.
- **Exit:** PROD-004 release detail on success.

### Main UI blocks / sections
- Series selector/search
- Chapter selector
- Language selector
- Team/context confirmation
- Optional initial assignees/template settings
- Duplicate/conflict warning area
- Create/cancel actions

### Primary / secondary actions
- **Primary:** Create release.
- **Secondary:** Cancel; change series/chapter.

### Business data shown
- Series/chapter metadata
- Language
- Existing release conflict check (`team+chapter+language` uniqueness)

### States (required)
- **Loading:** loading options; submitting.
- **Empty:** no chapter selected.
- **Error:** duplicate release; missing fields; permission denied.
- **No permission:** blocked action.
- **Success:** release created.
- **Partial:** created but initial setup step fails.

### Responsive / behavioral variants
- **Desktop:** modal/page form.
- **Mobile:** full-screen form.

### UX / accessibility notes
- Show clear conflict message linking existing release.

## PROD-003 — Workflow Board / Kanban

### Goal
Visualize and manage release flow across workflow stages.

### Who can access
- Team members with production access.

### Entry / exit
- **Entry:** releases list/dashboard.
- **Exit:** release detail (`PROD-004`).

### Main UI blocks / sections
- Board header (filters, team/series context)
- Columns by workflow stage
- Release/task cards (title, chapter, assignee, due, blockers)
- Drag-and-drop (if allowed) / move action menu
- Column counts and WIP indicators (optional)

### Primary / secondary actions
- **Primary:** Open card; move stage.
- **Secondary:** Filter; assign; quick actions.

### Business data shown
- Stage names/order
- Release cards by stage
- Assignees/status/blockers

### States (required)
- **Loading:** board skeleton columns.
- **Empty:** no items in stages.
- **Error:** move failed/reload failed.
- **No permission:** drag disabled; read-only.
- **Success:** card moved.
- **Partial:** stage loads but some cards fail.

### Responsive / behavioral variants
- **Desktop:** horizontal kanban.
- **Mobile:** stage picker + vertical list / swipe columns.

### UX / accessibility notes
- Drag/drop must have keyboard/menu alternative.
- Stage move rules/blocked reasons visible.

## PROD-004 — Release Detail (Workspace)

### Goal
Centralize all work for a specific ChapterRelease.

### Who can access
- Team members with release access.

### Entry / exit
- **Entry:** PROD-001/003, links from QA/publishing.
- **Exit:** tasks, assets, QA, publish, timeline.

### Main UI blocks / sections
- Header (series/chapter/language, status, stage)
- Summary panel (assignees, due dates, blockers, progress)
- Tabs: Tasks, Assets, QA, Publication, Activity
- Stage actions (advance/move back where allowed)
- Key metrics (pages done/assets uploaded)

### Primary / secondary actions
- **Primary:** Open task/asset/QA action.
- **Secondary:** Edit assignees; add task; upload asset.

### Business data shown
- Release metadata
- Stage/status
- Tasks summary
- Assets summary
- QA/publication summary

### States (required)
- **Loading:** skeleton.
- **Empty:** no tasks/assets yet.
- **Error:** load/action failure.
- **No permission:** actions restricted.
- **Success:** normal detail.
- **Partial:** tab-level errors.

### Responsive / behavioral variants
- **Desktop:** tabs + side summary.
- **Mobile:** stacked sections.

### UX / accessibility notes
- Status and stage clearly separated visually/textually.

## PROD-005 — Release Timeline / Activity

### Goal
Audit release events and collaboration history.

### Who can access
- Team members with release access.

### Entry / exit
- **Entry:** PROD-004 Activity tab.
- **Exit:** linked entities.

### Main UI blocks / sections
- Filters (event type, actor, date)
- Timeline list (stage changes, task updates, asset uploads, QA decisions, publish actions)
- Event details

### Primary / secondary actions
- **Primary:** Filter/review.
- **Secondary:** Open related item.

### Business data shown
- Actor
- Action/event type
- Timestamp
- Target metadata

### States (required)
- **Loading:** skeleton.
- **Empty:** no activity.
- **Error:** load failure.
- **No permission:** restricted.
- **Success:** timeline rendered.
- **Partial:** detail missing.

### Responsive / behavioral variants
- **Desktop/mobile:** timeline list.

### UX / accessibility notes
- Human-readable event labels.

## PROD-006 — Task Management

### Goal
Create, assign, and track tasks in a release.

### Who can access
- Team members with task management permissions.

### Entry / exit
- **Entry:** PROD-004 Tasks tab.
- **Exit:** task detail (`PROD-007`).

### Main UI blocks / sections
- Task list/table/board by status
- Create task button/modal
- Filters (status, assignee, stage, page range)
- Bulk actions (assign/status) optional

### Primary / secondary actions
- **Primary:** Create/edit task.
- **Secondary:** Change status; assign; filter.

### Business data shown
- Task title/type
- Status (`todo/in_progress/done/reopened`)
- Assignee(s)
- Stage
- Page range (optional)
- Due date (optional)

### States (required)
- **Loading:** skeleton.
- **Empty:** no tasks.
- **Error:** save/load failure.
- **No permission:** read-only.
- **Success:** task created/updated.
- **Partial:** bulk action partial failure.

### Responsive / behavioral variants
- **Desktop:** table or mini-kanban.
- **Mobile:** list.

### UX / accessibility notes
- Status transitions visible and reversible where allowed.

## PROD-007 — Task Detail

### Goal
Provide a focused workspace for a single task.

### Who can access
- Assigned members and managers with access.

### Entry / exit
- **Entry:** PROD-006, board card.
- **Exit:** back to task list/release.

### Main UI blocks / sections
- Task header (title, status, assignee)
- Description/instructions
- Checklist/subtasks (optional)
- Comments/activity
- Attachments/assets links
- Status/action controls

### Primary / secondary actions
- **Primary:** Update status.
- **Secondary:** Comment; attach; edit task.

### Business data shown
- Task metadata
- Status
- Assignees
- Linked assets/pages
- Comments/activity

### States (required)
- **Loading:** skeleton.
- **Empty:** no comments/attachments.
- **Error:** save/load failure.
- **No permission:** limited actions.
- **Success:** updated.
- **Partial:** comment save fails.

### Responsive / behavioral variants
- **Desktop:** detail + side metadata.
- **Mobile:** stacked.

### UX / accessibility notes
- Comment editor accessible and labeled.

## PROD-008 — Asset Upload (Modal/Page)

### Goal
Upload production assets to a release.

### Who can access
- Team members with asset upload permission.

### Entry / exit
- **Entry:** PROD-004/PROD-009 upload action.
- **Exit:** back to asset grid/detail.

### Main UI blocks / sections
- Asset type selector (`raw/cleaned/redraw/translated_text/typeset/final`)
- File dropzone/picker (`GLOB-017`)
- Page number/range assignment (where applicable)
- Validation rules summary (format/size/dimensions)
- Upload queue/progress

### Primary / secondary actions
- **Primary:** Upload files.
- **Secondary:** Remove/retry/cancel.

### Business data shown
- File metadata
- Asset type
- Validation constraints
- Upload progress/status

### States (required)
- **Loading:** uploading.
- **Empty:** no files selected.
- **Error:** invalid file type/size/dimensions; upload fail.
- **No permission:** disabled.
- **Success:** uploaded.
- **Partial:** some files fail.

### Responsive / behavioral variants
- **Desktop:** modal.
- **Mobile:** full-screen.

### UX / accessibility notes
- Show per-file validation errors clearly.

## PROD-009 — Asset / Page Grid

### Goal
View and manage release pages/assets visually.

### Who can access
- Team members with release access.

### Entry / exit
- **Entry:** PROD-004 Assets tab.
- **Exit:** preview (`PROD-010`), compare (`PROD-011`), upload (`PROD-008`).

### Main UI blocks / sections
- Filters (asset type, stage, status, missing pages)
- Grid of page thumbnails/cards
- Selection and bulk actions
- Missing/duplicate page indicators
- Upload CTA

### Primary / secondary actions
- **Primary:** Open preview.
- **Secondary:** Select; reorder; replace; download.

### Business data shown
- Page number
- Asset type/version
- Thumbnail
- Status (ok/missing/error)

### States (required)
- **Loading:** thumbnail skeleton grid.
- **Empty:** no assets.
- **Error:** load/thumbnail failure.
- **No permission:** actions limited.
- **Success:** grid rendered.
- **Partial:** some thumbnails fail.

### Responsive / behavioral variants
- **Desktop:** dense grid.
- **Mobile:** 2-column grid/list.

### UX / accessibility notes
- Thumbnails need page labels.
- Reorder actions keyboard-accessible.

## PROD-010 — Asset / Page Preview

### Goal
Inspect an asset/page in detail.

### Who can access
- Team members with asset access.

### Entry / exit
- **Entry:** PROD-009 thumbnail.
- **Exit:** back to grid, compare, replace.

### Main UI blocks / sections
- Large preview (image/text/file as applicable)
- Metadata panel (type, page, version, uploader, timestamp, dimensions/size)
- Actions (replace, download, compare, delete if allowed)
- Navigation to prev/next page

### Primary / secondary actions
- **Primary:** Inspect/zoom/navigate.
- **Secondary:** Replace/download/compare.

### Business data shown
- Asset file preview
- Version metadata
- Page/asset type
- Uploader/time

### States (required)
- **Loading:** preview loading.
- **Empty:** preview unavailable.
- **Error:** preview load failed.
- **No permission:** download/replace hidden.
- **Success:** preview displayed.
- **Partial:** metadata missing.

### Responsive / behavioral variants
- **Desktop:** split preview + metadata.
- **Mobile:** full-screen preview with details sheet.

### UX / accessibility notes
- Zoom controls accessible; keyboard nav for next/prev.

## PROD-011 — Asset Version Comparison

### Goal
Compare asset versions before/after changes.

### Who can access
- Team members with asset access.

### Entry / exit
- **Entry:** PROD-010 compare action.
- **Exit:** back to preview/grid.

### Main UI blocks / sections
- Version selectors (A/B)
- Comparison view (side-by-side / slider)
- Metadata diff (size/dimensions/uploader/time)
- Select current/approved version action (if permitted)

### Primary / secondary actions
- **Primary:** Compare versions.
- **Secondary:** Switch mode; select version.

### Business data shown
- Two asset versions
- Metadata differences
- Current active version

### States (required)
- **Loading:** loading versions.
- **Empty:** only one version exists.
- **Error:** comparison load failure.
- **No permission:** cannot set current version.
- **Success:** comparison shown.
- **Partial:** one version preview fails.

### Responsive / behavioral variants
- **Desktop:** side-by-side.
- **Mobile:** slider/toggle.

### UX / accessibility notes
- Slider control keyboard operable.

## PROD-012 — Release Assignees Management

### Goal
Assign responsible members to release/stages/tasks.

### Who can access
- Team Admin / Project Leader (series-scoped).

### Entry / exit
- **Entry:** PROD-004 assignees panel.
- **Exit:** back to release detail.

### Main UI blocks / sections
- Assignees by stage/role
- Member picker/search
- Current assignments list
- Save/cancel

### Primary / secondary actions
- **Primary:** Save assignments.
- **Secondary:** Remove assignee; auto-assign (optional).

### Business data shown
- Team members
- Roles/stage responsibilities
- Current assignments

### States (required)
- **Loading:** loading/saving.
- **Empty:** no assignees.
- **Error:** permission/conflict/save failure.
- **No permission:** read-only.
- **Success:** assignments saved.
- **Partial:** partial save.

### Responsive / behavioral variants
- **Desktop:** panel/table.
- **Mobile:** sheet.

### UX / accessibility notes
- Show series-scope restrictions clearly.

## PROD-013 — Workflow Configuration (Template/Team)

### Goal
Configure workflow stages for team/production templates.

### Who can access
- Team Admin (team scope) / Platform Admin (global templates) depending on model.

### Entry / exit
- **Entry:** team settings/production settings.
- **Exit:** save/back.

### Main UI blocks / sections
- Stage list (name, order, required role, required/optional)
- Add/remove/reorder stage controls
- QA stage locked indicator (mandatory)
- Validation rules and preview
- Save actions

### Primary / secondary actions
- **Primary:** Save workflow.
- **Secondary:** Reorder/add/remove stages.

### Business data shown
- Workflow stages
- Stage order
- Required role mapping
- QA mandatory rule

### States (required)
- **Loading:** loading/saving.
- **Empty:** no custom workflow (default shown).
- **Error:** invalid config (missing QA, duplicate order).
- **No permission:** read-only.
- **Success:** saved.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** ordered list/editor.
- **Mobile:** stacked editable cards.

### UX / accessibility notes
- QA stage cannot be removed (locked UI + explanation).

## PROD-014 — Release Blockers / Impediments

### Goal
Signal and track issues blocking release progress.

### Who can access
- Team members with release edit permissions.

### Entry / exit
- **Entry:** PROD-004, board card.
- **Exit:** back to release.

### Main UI blocks / sections
- Blocker list (type, description, status, owner)
- Create blocker form
- Resolve/reopen actions
- Impact indicator on release/stage

### Primary / secondary actions
- **Primary:** Create/resolve blocker.
- **Secondary:** Edit; assign owner.

### Business data shown
- Blocker status
- Description
- Owner
- Created/resolved timestamps

### States (required)
- **Loading:** loading/saving.
- **Empty:** no blockers.
- **Error:** save failure.
- **No permission:** read-only.
- **Success:** blocker created/resolved.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** list + modal.

### UX / accessibility notes
- Blocker state visible in board/release header.

## PROD-015 — Empty / No Release State

### Goal
Guide users when there is no production release yet.

### Who can access
- Team members.

### Entry / exit
- **Entry:** releases list/board/series with no releases.
- **Exit:** create release (`PROD-002`), create chapter (`CAT-006`).

### Main UI blocks / sections
- Empty illustration/message
- Explanation of prerequisites (series/chapter exists)
- CTAs: Create release, Go to catalog

### Primary / secondary actions
- **Primary:** Create release.
- **Secondary:** Open catalog.

### Business data shown
- Context (team/series/chapter)
- Missing prerequisite hints

### States (required)
- **Loading:** N/A.
- **Empty:** core state.
- **Error:** N/A.
- **No permission:** CTA hidden if cannot create.
- **Success:** N/A.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** centered empty state.

### UX / accessibility notes
- CTA hierarchy clear.

## Cross-interface behavior checklist (PROD)

- ChapterRelease uniqueness (`team, chapter, language`) surfaced clearly.
- Workflow stage vs release status are distinct.
- QA stage is mandatory in workflow configuration UI.
- Task status model includes `reopened` and reflects QA rejection.
- Asset validation/type rules visible at upload.
- Activity/timeline captures key production actions.
- Desktop/mobile and dark/light variants are required in Figma.
