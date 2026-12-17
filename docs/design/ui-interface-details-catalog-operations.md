# NYXO UI Interface Details — Catalog Operations (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Catalog Operations (`CAT-001` to `CAT-010`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Team workspace patterns: `docs/design/ui-interface-details-team-workspace.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`CAT-001...CAT-010`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, table/list, filters, uploader, dialogs, toasts, permission states).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (Catalog Operations area)

- **Purpose:** manage canonical catalog entities and editorial metadata (Series/Chapters/relationships/assets) used by discovery and production.
- **Domain terms:** `Serie` is the canonical series record. `Chapter` is the canonical numbered unit within a Serie. `SerieRelationship` connects series (continuation, sequel, prequel, spin_off, related). `Reading Layout` (`pages` RTL, `long_strip`, `western` LTR) and `isFullColor` are Series-level metadata in the domain.
- **Permissions (product-level):** platform/catalog admin roles manage global/public catalog visibility; team/operational roles may have limited editorial access depending on permissions. The glossary states only `platform_admin` can make a Serie public (`isPublic = true`) — UI must reflect this restriction clearly.
- **Catalog vs production:** canonical Chapter exists independently of team-specific ChapterRelease. Catalog screens should show links to releases/production but keep canonical metadata editing distinct.
- **Data quality:** prevent duplicate/conflicting chapter numbers/titles where possible; show validation and conflict feedback.
- **Public impact:** metadata/visibility changes may affect public discovery/reader; use confirmations for high-impact actions.
- **Responsive:** desktop table/detail layouts; mobile stacked cards and sectioned forms.

## CAT-001 — Series List (Workspace/Admin)

### Goal
Browse and manage catalog series.

### Who can access
- Platform Admin / catalog operators (full management).
- Team roles may get scoped/read-only views depending on product permissions.

### Entry / exit
- **Entry:** admin/catalog sidebar, team workspace catalog link.
- **Exit:** create series (`CAT-002`), series detail (`CAT-004`), edit series (`CAT-003`).

### Main UI blocks / sections
- Page header ("Series") + primary CTA "Create series"
- Search and filters (status public/private, language, genre/tag, has chapters, updated date)
- Series table/grid (cover, title, author, status, chapters count, updated, visibility)
- Row actions (view, edit, publish/unpublish when permitted)
- Bulk actions (optional)

### Primary / secondary actions
- **Primary:** Open series detail; create series.
- **Secondary:** Search/filter/sort; edit; change visibility (if permitted).

### Business data shown
- Series cover/title/alt titles
- Author/artist
- Public/private status
- Chapters count
- Last updated

### States (required)
- **Loading:** table skeleton.
- **Empty:** no series yet (CTA create/import).
- **Error:** load failure/retry.
- **No permission:** restricted actions hidden; read-only.
- **Success:** list rendered.
- **Partial:** filters/options fail partially.

### Responsive / behavioral variants
- **Desktop:** table.
- **Mobile:** cards with key metadata.

### UX / accessibility notes
- Visibility status uses badge + text.
- Keep search/filter state on return.

## CAT-002 — Create Series

### Goal
Register a new canonical series with editorial metadata.

### Who can access
- Authorized catalog/admin users.

### Entry / exit
- **Entry:** CAT-001 "Create series".
- **Exit:** CAT-004 detail on success; cancel back to list.

### Main UI blocks / sections
- Basic info (title, alternative titles, description/synopsis)
- Credits (author, artist, publisher)
- Classification (type/origin, genres/tags, language(s), release status)
- Reading defaults (reading layout, full color flag)
- Cover upload (`GLOB-017`/media patterns)
- Visibility (private by default; public only if platform admin)
- Save/create actions

### Primary / secondary actions
- **Primary:** Create series.
- **Secondary:** Upload cover; save draft/cancel.

### Business data shown
- Series metadata fields
- Validation rules
- Visibility permission hint

### States (required)
- **Loading:** submitting/uploading.
- **Empty:** new form.
- **Error:** required fields missing; duplicate/conflict; upload failure.
- **No permission:** public visibility control disabled for non-platform-admin.
- **Success:** series created.
- **Partial:** series created but cover upload fails.

### Responsive / behavioral variants
- **Desktop:** sectioned form (2-column where useful).
- **Mobile:** stacked sections.

### UX / accessibility notes
- Separate "canonical metadata" from visibility/publishing controls.
- Show why public toggle is disabled when not allowed.

## CAT-003 — Edit Series

### Goal
Update existing series metadata.

### Who can access
- Authorized catalog/admin users.

### Entry / exit
- **Entry:** CAT-001/CAT-004 edit action.
- **Exit:** save back to detail.

### Main UI blocks / sections
- Same as CAT-002 with current values
- Change summary/audit hint (optional)
- Save/cancel actions

### Primary / secondary actions
- **Primary:** Save changes.
- **Secondary:** Cancel; revert field (optional).

### Business data shown
- Existing series metadata
- Visibility state

### States (required)
- **Loading:** loading/saving.
- **Empty:** missing optional metadata.
- **Error:** validation/conflict/save failure.
- **No permission:** read-only or restricted fields.
- **Success:** changes saved.
- **Partial:** some assets/fields fail.

### Responsive / behavioral variants
- **Desktop/mobile:** sectioned form.

### UX / accessibility notes
- Warn on unsaved changes when leaving.

## CAT-004 — Series Detail (Management)

### Goal
Provide a complete operational view of one series.

### Who can access
- Authorized catalog/admin users; scoped team roles may view.

### Entry / exit
- **Entry:** CAT-001 row.
- **Exit:** edit series, chapters, relationships, covers, releases/production, public page preview.

### Main UI blocks / sections
- Series header (cover, title, IDs/meta, public/private badge)
- Tabs/sections: Overview, Chapters, Relationships, Assets/Covers, Releases/Production links, Activity
- Metadata summary panel
- Quick actions (edit, add chapter, manage relationships, change visibility)

### Primary / secondary actions
- **Primary:** Edit series / manage chapters.
- **Secondary:** Open related screens; preview public page.

### Business data shown
- Series metadata
- Chapter count and recent chapters
- Relationships
- Visibility/publication status
- Linked production/releases summary

### States (required)
- **Loading:** skeleton.
- **Empty:** no chapters/relationships/assets yet.
- **Error:** load failure.
- **No permission:** restricted actions hidden.
- **Success:** detail rendered.
- **Partial:** one tab/section fails.

### Responsive / behavioral variants
- **Desktop:** header + tabs + side summary.
- **Mobile:** stacked sections.

### UX / accessibility notes
- Keep canonical IDs/codes secondary but copyable for ops.

## CAT-005 — Chapter Management

### Goal
Create, organize, and edit canonical chapters for a series.

### Who can access
- Authorized catalog/admin users.

### Entry / exit
- **Entry:** CAT-004 Chapters tab.
- **Exit:** chapter create/edit (`CAT-006`), series detail.

### Main UI blocks / sections
- Chapters header + "Add chapter" CTA
- Filters/sort (number range, volume, status)
- Chapters table/list (number, volume, title, language/metadata, updated, releases count)
- Bulk actions (reorder/renumber only if explicitly supported; default cautious)
- Row actions (edit, open releases)

### Primary / secondary actions
- **Primary:** Add chapter; edit chapter.
- **Secondary:** Search/filter; open releases.

### Business data shown
- Chapter number/title/volume
- Canonical chapter identifiers
- Release count
- Updated date

### States (required)
- **Loading:** list skeleton.
- **Empty:** no chapters (CTA add).
- **Error:** load/save failure.
- **No permission:** read-only.
- **Success:** chapters listed.
- **Partial:** action fails for one row.

### Responsive / behavioral variants
- **Desktop:** table.
- **Mobile:** compact cards.

### UX / accessibility notes
- Numeric ordering must be clear (chapter/volume).
- Avoid destructive bulk renumbering without strong confirmation.

## CAT-006 — Create/Edit Chapter

### Goal
Maintain canonical chapter metadata.

### Who can access
- Authorized catalog/admin users.

### Entry / exit
- **Entry:** CAT-005 add/edit.
- **Exit:** back to chapter list/detail.

### Main UI blocks / sections
- Chapter number (required)
- Volume (optional)
- Chapter title (optional)
- Additional metadata (release date/reference notes) **Recommended**
- Save/cancel

### Primary / secondary actions
- **Primary:** Save chapter.
- **Secondary:** Cancel.

### Business data shown
- Chapter number/volume/title
- Parent series context
- Validation/conflict warnings

### States (required)
- **Loading:** loading/saving.
- **Empty:** new chapter form.
- **Error:** duplicate chapter number; invalid number; save failure.
- **No permission:** read-only.
- **Success:** saved.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** modal or side panel.
- **Mobile:** full-screen form.

### UX / accessibility notes
- Prevent accidental duplicate chapter numbers with inline warning.

## CAT-007 — Series Relationships

### Goal
Manage typed relationships between series.

### Who can access
- Authorized catalog/admin users.

### Entry / exit
- **Entry:** CAT-004 Relationships tab.
- **Exit:** related series detail.

### Main UI blocks / sections
- Existing relationships list (type, target series, direction/context)
- Add relationship form (target series search/select + relationship type)
- Remove action

### Primary / secondary actions
- **Primary:** Add relationship.
- **Secondary:** Remove; open related series.

### Business data shown
- Relation type (`continuation`, `sequel`, `prequel`, `spin_off`, `related`)
- Related series title/cover/id
- Relationship metadata

### States (required)
- **Loading:** loading/saving.
- **Empty:** no relationships.
- **Error:** duplicate/invalid relation; save failure.
- **No permission:** read-only.
- **Success:** added/removed.
- **Partial:** search works but save fails.

### Responsive / behavioral variants
- **Desktop:** list + add form.
- **Mobile:** stacked.

### UX / accessibility notes
- Relationship type labels must be plain language.
- Confirm removal.

## CAT-008 — Cover / Editorial Assets Management

### Goal
Manage series editorial images (cover/banner/variants if used).

### Who can access
- Authorized catalog/admin users.

### Entry / exit
- **Entry:** CAT-004 assets tab, CAT-002/003 cover section.
- **Exit:** back to series detail.

### Main UI blocks / sections
- Current cover preview
- Upload area (`GLOB-017`)
- Asset list/gallery (type, dimensions, active state)
- Crop/preview modal (recommended)
- Set active/remove actions

### Primary / secondary actions
- **Primary:** Upload/set active cover.
- **Secondary:** Preview; remove; replace.

### Business data shown
- Image preview
- Asset type
- Dimensions/size
- Active/inactive status

### States (required)
- **Loading:** uploading/loading assets.
- **Empty:** no cover/assets.
- **Error:** invalid file/size; upload failure.
- **No permission:** read-only.
- **Success:** asset uploaded/activated.
- **Partial:** upload ok but activation fails.

### Responsive / behavioral variants
- **Desktop:** preview + asset list.
- **Mobile:** stacked.

### UX / accessibility notes
- Show image crop/ratio guidance (2:3 cover).
- Preview before confirming replacement.

## CAT-009 — Series Publication / Visibility (Admin/Platform)

### Goal
Control whether a series is public or private.

### Who can access
- Platform Admin (per glossary: only platform_admin can make Serie public).

### Entry / exit
- **Entry:** CAT-004 action, CAT-001 row action.
- **Exit:** back to series detail/list.

### Main UI blocks / sections
- Current visibility status
- Public/private toggle or action
- Impact explanation (public discovery/reader visibility)
- Confirmation dialog
- Audit note/reason (optional)

### Primary / secondary actions
- **Primary:** Make public / Make private.
- **Secondary:** Cancel.

### Business data shown
- Series title
- Current `isPublic`/visibility status
- Impact summary

### States (required)
- **Loading:** saving.
- **Empty:** N/A.
- **Error:** permission denied/save failure.
- **No permission:** control disabled with explanation.
- **Success:** visibility changed.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** modal/panel.
- **Mobile:** sheet/modal.

### UX / accessibility notes
- Explicit confirmation for public visibility changes.
- Show who can perform this action.

## CAT-010 — Metadata Import / Migration (Future/Operational)

### Goal
Speed up catalog setup by importing metadata in bulk.

### Who can access
- Authorized catalog/admin operators.

### Entry / exit
- **Entry:** CAT-001 advanced action.
- **Exit:** import summary; go to created/updated series.

### Main UI blocks / sections
- Import source selector (file/format) and template download
- Upload step
- Dry-run/preview table (rows valid/invalid)
- Row-level errors/warnings
- Confirm import action
- Result summary

### Primary / secondary actions
- **Primary:** Run dry-run; confirm import.
- **Secondary:** Download template; fix/reupload; cancel.

### Business data shown
- Row counts (total/valid/invalid)
- Field-level errors
- Created/updated/skipped results

### States (required)
- **Loading:** parsing/importing.
- **Empty:** no file uploaded.
- **Error:** invalid file/format; row errors.
- **No permission:** hidden/403.
- **Success:** import completed summary.
- **Partial:** some rows imported, others failed.

### Responsive / behavioral variants
- **Desktop:** wizard/table.
- **Mobile:** simplified stepper and issue list.

### UX / accessibility notes
- Dry-run before commit.
- Provide downloadable error report (recommended).

## Cross-interface behavior checklist (CAT)

- Canonical Series/Chapter concepts remain distinct from ChapterRelease.
- Visibility/publication controls reflect platform-admin restriction.
- Forms use clear validation for numbering/duplicates/required metadata.
- High-impact actions (visibility/publication/import commit) require confirmation.
- Desktop/mobile and dark/light variants are required in Figma.
