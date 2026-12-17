# NYXO UI Interface Details — Global / System (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Global / System (`GLOB-001` to `GLOB-020`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a reusable Figma pattern/screen/component with a stable ID (`GLOB-001...GLOB-020`).
- These interfaces are cross-cutting and must be referenced by feature-area screens (Public, Auth, Reader, Team, QA, Admin, etc.).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Values marked **Recommended** are design proposals; approved visual decisions remain in `ui-design-foundations.md` / C2.

## Global notes (cross-cutting)

- **Design tokens:** Use `ui-design-foundations.md` (dark-first, iris accent, semantic colors, spacing/radius/type scale).
- **Feedback hierarchy:** Prefer inline/section feedback for local problems; use toasts for action outcomes; use dialogs for confirmations/destructive actions; use full-page states for fatal/route-level failures.
- **Roles/permissions:** UI must support role-based visibility (Visitor, Reader, Scanlator, Team Member, Project Leader, Team Admin, Community Moderator, Platform Admin). Do not expose restricted actions without proper permission state.
- **Loading:** Use skeletons for known layouts; use spinners/progress only for short indeterminate actions or file uploads.
- **Errors:** Error messages must be clear, human-readable, and actionable (retry, go back, contact/support, sign in).
- **Accessibility:** WCAG 2.1 AA target, visible focus, keyboard operability, 44px touch targets, non-color status indicators, reduced motion support.

## GLOB-001 — App Shell (Authenticated Layout)

### Goal
Provide the base structure for authenticated product areas (reader account, team workspace, moderation, admin) with consistent navigation, context, and feedback placement.

### Who can access
- Authenticated users (all roles). Visible modules/items vary by role and permissions.

### Entry / exit
- **Entry:** any authenticated route (library, team workspace, admin, settings, etc.); post-login redirect.
- **Exit:** all authenticated destinations; logout returns to public/auth surfaces.

### Main UI blocks / sections
- Left sidebar (primary navigation, collapsible)
- Topbar (`GLOB-003`) with context/search/actions
- Optional secondary sidebar/panel (contextual, area-specific)
- Main content area (page header + content + footer/actions)
- Global overlays region (toasts, dialogs, drawers, command palette)
- Optional system banner slot (`GLOB-007`)

### Primary / secondary actions
- **Primary:** Navigate to area/module; perform page-level primary action (defined by child page).
- **Secondary:** Collapse/expand sidebar; switch team/context (`AUTH-017` pattern); open notifications/search/profile; dismiss banners.

### Business data shown
- Current user identity (name/avatar/role context)
- Active team/context (when applicable)
- Navigation items available to role
- Notification badge count
- Environment/system status banners (optional)

### States (required)
- **Loading:** shell skeleton (sidebar + topbar + content placeholders) on initial app/session load.
- **Empty:** no team/context available (show context setup CTA in content/sidebar area).
- **Error:** shell loads but module navigation/data fails partially; show inline retry in affected area.
- **No permission:** restricted nav items hidden or disabled with explanation (prefer hidden unless discoverability is needed).
- **Success:** normal navigation/content rendering.
- **Partial:** session loaded but notifications/team list/context fails; rest of shell usable.

### Responsive / behavioral variants
- **Desktop (1280+):** persistent sidebar expanded by default; collapsible to icon rail.
- **Tablet:** sidebar collapsed by default; overlay drawer on open.
- **Mobile:** no persistent sidebar; topbar menu opens drawer/sheet; content full width.
- **Dark/light:** both supported; active nav item uses iris accent + shape/background indicator.

### UX / accessibility notes
- Sidebar/nav keyboard navigable; current route announced with `aria-current` equivalent in implementation later.
- Focus trap in mobile drawer; Esc closes.
- Preserve scroll position in content when opening overlays where possible.
- Keep page title and breadcrumb area visible for orientation.

## GLOB-002 — Public Shell

### Goal
Provide the base structure for public pages (home, explore, series, legal, pricing, support) with clear discovery navigation and auth CTAs.

### Who can access
- Visitors and authenticated users (public context).

### Entry / exit
- **Entry:** any public route.
- **Exit:** public pages, login/signup, authenticated areas via user menu/CTAs.

### Main UI blocks / sections
- Public header/nav (`PUB-002` / global topbar behavior)
- Optional announcement banner slot (`GLOB-007`)
- Main content area
- Public footer (`PUB-012`)
- Global overlays (search, toasts, auth/session modals)

### Primary / secondary actions
- **Primary:** Explore content; search; sign up/log in.
- **Secondary:** Change language/theme; open support/legal links.

### Business data shown
- Brand/logo
- Public nav items
- Auth state (logged out CTAs or user avatar)
- Footer/legal links

### States (required)
- **Loading:** public shell skeleton for route transitions.
- **Empty:** N/A (shell always renders).
- **Error:** header/footer unaffected by page content errors when possible.
- **No permission:** N/A (public shell); protected actions route to auth.
- **Success:** normal render.
- **Partial:** user session unknown/loading -> show neutral auth placeholder then resolved state.

### Responsive / behavioral variants
- **Desktop:** full top nav + optional left sidebar (home/discovery pattern decision in Figma).
- **Tablet/mobile:** collapsed nav drawer.
- **Dark/light:** supported.

### UX / accessibility notes
- Skip-to-content link (design pattern) for keyboard users.
- Logo always links to home.
- Auth CTAs remain visible without hover-only interactions.

## GLOB-003 — Global Topbar

### Goal
Provide quick access to search, context, notifications, and account actions.

### Who can access
- All users; actions vary by auth/role.

### Entry / exit
- **Entry:** present in `GLOB-001` and public pages where applicable.
- **Exit:** opens search, notifications, menus, profile/settings, auth flows.

### Main UI blocks / sections
- Left: menu toggle (mobile/collapsed) + logo/context title/breadcrumb trigger
- Center: search field or search trigger (`GLOB-004`)
- Right: language/theme (optional), notifications, help (optional), user menu/auth CTAs

### Primary / secondary actions
- **Primary:** Search; open account menu; sign in.
- **Secondary:** Open notifications; switch theme/language; toggle sidebar.

### Business data shown
- Current page/context title (optional)
- Search placeholder/shortcut hint
- Notification unread count
- User avatar/name/role context
- Active team (optional compact indicator)

### States (required)
- **Loading:** user/notification placeholders.
- **Empty:** no unread notifications; no active team selected.
- **Error:** notification count fetch fails (hide badge or show neutral state without blocking).
- **No permission:** hide admin/moderation quick actions.
- **Success:** menu opens, action executed.
- **Partial:** search available while notification count unavailable.

### Responsive / behavioral variants
- **Desktop:** full search input visible.
- **Mobile:** search icon opens overlay/modal; actions collapse into priority icons/menu.

### UX / accessibility notes
- Icon-only buttons must have labels/tooltips.
- Menus are keyboard accessible (arrow keys, Esc, Enter/Space).
- Notification badge should include accessible text (e.g., "3 unread notifications").

## GLOB-004 — Global Search / Command Palette

### Goal
Enable fast navigation and discovery across content and actions.

### Who can access
- All users; results/actions filtered by permissions and context.

### Entry / exit
- **Entry:** topbar search click, `/` or `Ctrl/Cmd+K` shortcut (desktop), mobile search icon.
- **Exit:** result selection, close button, Esc, outside click.

### Main UI blocks / sections
- Search input (autofocus)
- Scope/context indicator (Public / Team / Admin, optional)
- Results groups (Recent, Series, Chapters, Teams, Users, Actions/Pages)
- Empty/help state (tips/shortcuts)
- Footer hints (Enter to open, arrows to navigate, Esc to close)

### Primary / secondary actions
- **Primary:** Submit search; open selected result.
- **Secondary:** Clear query; change scope/filter; remove recent item.

### Business data shown
- Query text
- Recent searches
- Result title, type, metadata (series/chapter/team/role/status)
- Optional action shortcuts (e.g., "Create release", "Go to library")

### States (required)
- **Loading:** result skeleton/spinner while typing/fetching.
- **Empty:** initial empty state with suggestions; no-results state with query echo.
- **Error:** "Search unavailable" with retry.
- **No permission:** restricted results/actions not shown.
- **Success:** navigation to selected result.
- **Partial:** some result groups fail; others render.

### Responsive / behavioral variants
- **Desktop:** centered command palette modal.
- **Mobile:** full-screen search overlay/sheet with large touch targets.

### UX / accessibility notes
- Combobox/listbox keyboard pattern (Up/Down/Enter/Esc).
- Announce result counts/changes for screen readers.
- Preserve query on temporary error.
- Highlight matching text in results.

## GLOB-005 — Notification Center (Drawer/Page)

### Goal
Show in-app notifications and let users act on them.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** topbar bell icon, notifications page route (`NOTIF-001` can reuse this pattern).
- **Exit:** click notification target, mark read, close drawer.

### Main UI blocks / sections
- Header (title + unread count)
- Tabs/filters (All, Unread, Mentions/System/Team optional)
- Notification list (icon/type, message, context, timestamp, read state)
- Bulk actions (mark all read)
- Footer/link to full notifications page/preferences

### Primary / secondary actions
- **Primary:** Open notification target.
- **Secondary:** Mark as read/unread; mark all read; open preferences.

### Business data shown
- Notification type/event
- Actor/system source
- Target entity (release, chapter, team, case, billing, etc.)
- Timestamp and read/unread status

### States (required)
- **Loading:** list skeleton.
- **Empty:** "No notifications yet" / "You're all caught up".
- **Error:** list load error with retry.
- **No permission:** target link may open 403 state; notification itself still visible.
- **Success:** marked read / navigated.
- **Partial:** list loaded but mark-all action fails (toast error).

### Responsive / behavioral variants
- **Desktop:** right-side drawer or popover panel.
- **Mobile:** full-page or full-height sheet.

### UX / accessibility notes
- Unread state indicated by dot/background + text label for assistive tech.
- Bulk actions require clear feedback.
- Time stamps should be relative but include absolute on hover/detail where useful.

## GLOB-006 — Toasts / Snackbars

### Goal
Provide immediate feedback for actions and system events without blocking flow.

### Who can access
- All users.

### Entry / exit
- **Entry:** triggered by user action or system event.
- **Exit:** auto-dismiss timer, manual dismiss, action click.

### Main UI blocks / sections
- Icon/severity indicator
- Message title/text
- Optional action button (Undo, Retry, View)
- Close button
- Stack container (positioned)

### Primary / secondary actions
- **Primary:** Optional action (Undo/Retry/View).
- **Secondary:** Dismiss toast.

### Business data shown
- Outcome/event message
- Optional entity reference (e.g., "Release published", "Invite sent")

### States (required)
- **Loading:** optional progress toast for long action ("Uploading...", "Publishing...").
- **Empty:** N/A.
- **Error:** error toast with retry action when possible.
- **No permission:** error toast for denied action.
- **Success:** success confirmation toast.
- **Partial:** warning toast for partial completion.

### Responsive / behavioral variants
- **Desktop:** top-right or bottom-right stack (choose one consistently).
- **Mobile:** bottom-center above safe area; avoid covering primary CTA.
- **Dark/light:** semantic backgrounds/borders maintain contrast.

### UX / accessibility notes
- Do not rely on color only; include icon and text.
- `aria-live` polite/assertive behavior depends on severity (design note).
- Auto-dismiss paused on hover/focus for important messages.
- Undo window should be explicit ("Undo (5s)").

## GLOB-007 — System Banners

### Goal
Communicate persistent/global conditions affecting usage.

### Who can access
- All users (banner content may vary by role).

### Entry / exit
- **Entry:** system condition active (maintenance window, unverified email, billing issue, degraded mode).
- **Exit:** dismissed (if dismissible), condition resolved.

### Main UI blocks / sections
- Severity icon/color bar
- Message title/description
- Primary action link/button
- Dismiss control (optional)

### Primary / secondary actions
- **Primary:** Resolve/learn more action (e.g., Verify email, Update payment).
- **Secondary:** Dismiss (when allowed).

### Business data shown
- Condition type/severity
- Impact summary
- CTA and deadline/time window (if applicable)

### States (required)
- **Loading:** banner placeholder (rare) or hidden until known.
- **Empty:** no active banners.
- **Error:** banner can represent error/degraded system condition.
- **No permission:** admin-only details hidden; user sees safe message.
- **Success:** resolved banner disappears.
- **Partial:** multiple banners stack by priority (max visible recommended).

### Responsive / behavioral variants
- **Desktop/mobile:** full-width banner above page content; stacks vertically when multiple.

### UX / accessibility notes
- Persistent banners should not trap focus.
- Dismissible state must persist appropriately (product behavior later) but visually support both.
- Critical banners (maintenance/legal/billing lock) should not be dismissible.

## GLOB-008 — Destructive Confirmation Dialog

### Goal
Prevent accidental destructive or irreversible actions.

### Who can access
- Any role performing destructive/sensitive actions.

### Entry / exit
- **Entry:** user clicks destructive action (delete, remove, revoke, unpublish, ban, cancel schedule, etc.).
- **Exit:** cancel/close, confirm action success, confirm action error.

### Main UI blocks / sections
- Title (explicit action)
- Impact description (what will happen)
- Optional confirmation input (type name) for high-risk actions
- Optional reason field (moderation/admin contexts)
- Actions: Cancel + Destructive confirm

### Primary / secondary actions
- **Primary:** Confirm destructive action.
- **Secondary:** Cancel/close.

### Business data shown
- Entity name/type affected
- Irreversibility/risk warning
- Optional consequences (access loss, data removal, publication impact)

### States (required)
- **Loading:** confirm button loading; inputs disabled during submission.
- **Empty:** N/A.
- **Error:** inline error on failure; dialog remains open with retry.
- **No permission:** action blocked before dialog or error shown on confirm.
- **Success:** dialog closes + success toast/updated UI.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** centered modal.
- **Mobile:** modal or bottom sheet (modal preferred for critical confirmations).

### UX / accessibility notes
- Focus lands on dialog title/first safe element; destructive button not default-focused.
- Esc closes unless submission in progress.
- Use explicit labels ("Delete team", "Unpublish release"), never "OK".
- High-risk actions may require typed confirmation (recommended pattern).

## GLOB-009 — Session Expired / Re-authentication Modal

### Goal
Recover authentication without losing the user's current context.

### Who can access
- Authenticated users whose session expired.

### Entry / exit
- **Entry:** protected action/request fails due to expired session.
- **Exit:** successful re-auth, logout, cancel (to public/safe page).

### Main UI blocks / sections
- Title/message ("Session expired")
- Re-auth form (password/email magic link depending on auth method; design should support password baseline)
- Error area
- Actions: Sign in again / Log out / Cancel

### Primary / secondary actions
- **Primary:** Re-authenticate.
- **Secondary:** Log out; cancel.

### Business data shown
- Current account identity (masked email/avatar) when safe
- Return context message ("You'll return to your previous page")

### States (required)
- **Loading:** submitting credentials.
- **Empty:** N/A.
- **Error:** invalid credentials, network error, expired token.
- **No permission:** N/A.
- **Success:** session restored; modal closes; previous action/page continues.
- **Partial:** re-auth success but original action needs manual retry (show toast).

### Responsive / behavioral variants
- **Desktop/mobile:** centered modal; mobile-friendly inputs and buttons.

### UX / accessibility notes
- Preserve unsaved form context when possible (design assumption; indicate in Figma).
- Do not redirect silently to login without explanation.
- Password field supports show/hide toggle.

## GLOB-010 — 403 Forbidden Page

### Goal
Explain access denial and offer safe next steps.

### Who can access
- Any user hitting a restricted route/action.

### Entry / exit
- **Entry:** direct URL, unauthorized action redirect, permission change.
- **Exit:** home, back, login, request access/contact support.

### Main UI blocks / sections
- Status code/icon/illustration (simple)
- Title and safe explanation (no sensitive leak)
- Contextual actions (Go home, Go back, Sign in, Request access/Contact)
- Optional support/reference code

### Primary / secondary actions
- **Primary:** Go back / Go home.
- **Secondary:** Sign in; contact support/request access.

### Business data shown
- 403 status
- Generic reason (not authorized / permission required)

### States (required)
- **Loading:** N/A.
- **Empty:** N/A.
- **Error:** this is an access error state.
- **No permission:** core state.
- **Success:** N/A.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** centered content; same message hierarchy.

### UX / accessibility notes
- Do not reveal whether a private resource exists when secrecy matters (use neutral copy).
- Provide clear next action for logged-out vs logged-in users.

## GLOB-011 — 404 Not Found Page

### Goal
Help users recover when a page/resource doesn't exist.

### Who can access
- All users.

### Entry / exit
- **Entry:** invalid URL, removed resource link.
- **Exit:** home, search, explore, back.

### Main UI blocks / sections
- 404 visual/title
- Explanation text
- Search field or search CTA
- Suggested links (Home, Explore, Latest updates)

### Primary / secondary actions
- **Primary:** Go home / Search.
- **Secondary:** Explore; go back.

### Business data shown
- 404 status
- Optional context variant (page not found / chapter unavailable)

### States (required)
- **Loading:** N/A.
- **Empty:** N/A.
- **Error:** not-found state.
- **No permission:** use 403 or neutral not-found depending product/security rule (note for future specs).
- **Success:** N/A.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** centered; mobile keeps CTAs stacked.

### UX / accessibility notes
- Offer recovery actions, not just error text.
- Keep copy neutral for removed/private content.

## GLOB-012 — 500 / Unexpected Error Page

### Goal
Communicate an unexpected failure and provide recovery options.

### Who can access
- All users.

### Entry / exit
- **Entry:** unhandled error boundary / fatal page failure.
- **Exit:** retry, home, support.

### Main UI blocks / sections
- Error visual/title
- Human-readable message
- Retry button
- Home/support links
- Optional error reference code

### Primary / secondary actions
- **Primary:** Try again.
- **Secondary:** Go home; contact support.

### Business data shown
- Generic error status
- Optional support reference ID

### States (required)
- **Loading:** retry in progress.
- **Empty:** N/A.
- **Error:** core state.
- **No permission:** N/A.
- **Success:** page reloads/re-renders.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** centered layout.

### UX / accessibility notes
- No technical stack traces.
- Reference code helps support without exposing internals.

## GLOB-013 — Offline / Network Failure Page

### Goal
Explain connectivity issues and allow recovery.

### Who can access
- All users.

### Entry / exit
- **Entry:** network loss / request failure at page level.
- **Exit:** retry, home (cached if available).

### Main UI blocks / sections
- Offline icon/illustration
- Title/message
- Retry button
- Tips (check connection) / cached content note (optional)

### Primary / secondary actions
- **Primary:** Retry.
- **Secondary:** Go home; open cached page (if available).

### Business data shown
- Connectivity state
- Last attempt timestamp (optional)

### States (required)
- **Loading:** retrying connection.
- **Empty:** N/A.
- **Error:** offline/network state.
- **No permission:** N/A.
- **Success:** reconnect and reload.
- **Partial:** some cached content available.

### Responsive / behavioral variants
- **Desktop/mobile:** same; mobile may show compact tips.

### UX / accessibility notes
- Use clear plain language.
- Preserve user input/context where possible (design note).

## GLOB-014 — Maintenance / Unavailable Page

### Goal
Inform users about planned/unplanned unavailability.

### Who can access
- All users.

### Entry / exit
- **Entry:** maintenance mode or platform unavailable.
- **Exit:** retry/status page/home when restored.

### Main UI blocks / sections
- Maintenance icon/illustration
- Title and message
- Estimated window/status (if known)
- Links: status page, support/contact, social updates (optional)

### Primary / secondary actions
- **Primary:** Check status / Retry.
- **Secondary:** Contact support.

### Business data shown
- Maintenance state
- Optional ETA/start-end window
- Status updates link

### States (required)
- **Loading:** status refresh.
- **Empty:** no ETA available (show generic message).
- **Error:** status fetch failed but maintenance message still shown.
- **No permission:** N/A.
- **Success:** service restored -> return CTA.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** centered.

### UX / accessibility notes
- Avoid countdown-only communication; provide text ETA.
- If critical, pair with system banner pattern in partial-degradation scenarios.

## GLOB-015 — Language Selector

### Goal
Allow users to switch UI language.

### Who can access
- All users.

### Entry / exit
- **Entry:** header/footer/settings control.
- **Exit:** selection applied, menu closed.

### Main UI blocks / sections
- Trigger (current language label/icon)
- Language list/dropdown/modal
- Current selection indicator
- Optional search (if many languages)

### Primary / secondary actions
- **Primary:** Select language.
- **Secondary:** Close/cancel.

### Business data shown
- Available languages (EN/PT-BR etc.)
- Current selected language
- Optional language native names

### States (required)
- **Loading:** switching/applying language.
- **Empty:** no additional languages (hide selector).
- **Error:** failed to persist/apply preference (toast).
- **No permission:** N/A.
- **Success:** UI language updated; feedback optional.
- **Partial:** some content remains untranslated (fallback language indicator only if needed later).

### Responsive / behavioral variants
- **Desktop:** dropdown/popover.
- **Mobile:** bottom sheet or modal list.

### UX / accessibility notes
- Use language names users recognize (native name + localized name optional).
- Do not use flags alone.
- Persist preference for logged-in users; local preference for visitors (design assumption).

## GLOB-016 — Theme Selector (Dark/Light/System)

### Goal
Allow users to switch visual theme.

### Who can access
- All users.

### Entry / exit
- **Entry:** header/footer/settings control.
- **Exit:** theme applied.

### Main UI blocks / sections
- Trigger (icon/button/segmented control)
- Options: Dark, Light, System
- Current selection indicator

### Primary / secondary actions
- **Primary:** Select theme.
- **Secondary:** Reset to system (if separate).

### Business data shown
- Current theme mode
- System default option

### States (required)
- **Loading:** N/A (instant).
- **Empty:** N/A.
- **Error:** persistence failure (toast), theme still applied locally.
- **No permission:** N/A.
- **Success:** theme changes immediately.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** icon menu or segmented control.
- **Mobile:** settings row or sheet.

### UX / accessibility notes
- Icons must have labels (sun/moon/system).
- Maintain contrast in both themes.
- Respect system preference as default.

## GLOB-017 — Global Uploader (Component/Modal)

### Goal
Support file uploads with clear progress, validation, and recovery.

### Who can access
- Authenticated users with upload permission in the relevant context.

### Entry / exit
- **Entry:** upload action in assets/covers/avatars/attachments.
- **Exit:** complete, cancel, close.

### Main UI blocks / sections
- Dropzone/select files button
- Accepted file rules (type/size/count)
- Upload queue/list (file name, size, preview/thumb, status)
- Per-file progress bar and actions (retry/remove/cancel)
- Overall actions (Upload, Done, Cancel)

### Primary / secondary actions
- **Primary:** Select/upload files.
- **Secondary:** Remove file; retry failed; cancel upload; replace file.

### Business data shown
- File name/type/size
- Validation rules
- Upload progress %
- Status (pending, uploading, success, failed, canceled)
- Error reason per file

### States (required)
- **Loading:** uploading/progress.
- **Empty:** no files selected (dropzone state).
- **Error:** invalid file type/size/count; upload failed; network interrupted.
- **No permission:** upload disabled with explanation.
- **Success:** files uploaded and attached.
- **Partial:** some files succeeded, others failed.

### Responsive / behavioral variants
- **Desktop:** modal or inline panel with drag-and-drop.
- **Mobile:** file picker primary; drag-drop optional/hidden.

### UX / accessibility notes
- Keyboard-accessible file picker.
- Do not rely on drag-drop only.
- Show per-file errors next to file item.
- Confirm before closing when uploads are in progress.

## GLOB-018 — Media / Image Viewer

### Goal
Preview images/assets with zoom and navigation.

### Who can access
- Users with access to the media context.

### Entry / exit
- **Entry:** click thumbnail/preview (assets, pages, covers).
- **Exit:** close, next/previous, back.

### Main UI blocks / sections
- Main image viewport
- Top controls (close, zoom, download if allowed, metadata toggle)
- Prev/next navigation
- Thumbnail strip (optional)
- Metadata panel (optional)

### Primary / secondary actions
- **Primary:** View/zoom/navigate image.
- **Secondary:** Download; open metadata; reset zoom.

### Business data shown
- Image/page
- File name/type/size/dimensions (when relevant)
- Page number/index

### States (required)
- **Loading:** image skeleton/spinner.
- **Empty:** no preview available.
- **Error:** image load failed with retry.
- **No permission:** download/action hidden.
- **Success:** image rendered.
- **Partial:** some thumbnails/images fail in a set.

### Responsive / behavioral variants
- **Desktop:** modal/lightbox with side/top controls.
- **Mobile:** full-screen viewer with pinch-zoom gestures (design behavior) and tap controls.

### UX / accessibility notes
- Esc closes; arrow keys navigate.
- Zoom controls available without gesture-only interaction.
- Provide visible close button and image counter.

## GLOB-019 — Standard List/Table Pattern

### Goal
Provide a consistent pattern for listing, filtering, sorting, and bulk-managing records.

### Who can access
- Varies by module; pattern used in admin/team/ops screens.

### Entry / exit
- **Entry:** list pages (releases, users, teams, reports, invoices, etc.).
- **Exit:** detail page, create/edit modal, bulk action result.

### Main UI blocks / sections
- Page header (title, count, primary action)
- Search and quick filters
- Advanced filters trigger (`GLOB-020`)
- Data table/list/cards
- Row actions menu
- Bulk selection/action bar
- Pagination / load more

### Primary / secondary actions
- **Primary:** Open item; create new.
- **Secondary:** Search/filter/sort; select rows; bulk action; export (if allowed).

### Business data shown
- Record identifiers and key metadata
- Status badges
- Dates/owners/counts
- Pagination totals

### States (required)
- **Loading:** table skeleton rows.
- **Empty:** no records yet (with CTA) / no results for filters (with clear filters).
- **Error:** data load failure with retry.
- **No permission:** actions hidden/disabled per row.
- **Success:** records rendered; action feedback.
- **Partial:** bulk action partial success/failure summary.

### Responsive / behavioral variants
- **Desktop:** table layout.
- **Tablet/mobile:** card/list layout or horizontally scrollable table with priority columns.

### UX / accessibility notes
- Column headers indicate sort state.
- Sticky bulk action bar when rows selected.
- Preserve filters/sort in URL/state (design expectation).
- Checkboxes have clear labels and select-all scope messaging.

## GLOB-020 — Advanced Filters Drawer/Modal

### Goal
Allow users to refine complex lists without cluttering the main page.

### Who can access
- Users of list/filterable screens.

### Entry / exit
- **Entry:** "Filters" button on list pages.
- **Exit:** Apply, clear, cancel/close.

### Main UI blocks / sections
- Drawer/modal header (title + active count)
- Filter groups/fields (status, role, date range, language, team, etc.)
- Active filter chips/summary
- Footer actions: Clear all / Apply filters

### Primary / secondary actions
- **Primary:** Apply filters.
- **Secondary:** Clear all; cancel; remove one filter chip.

### Business data shown
- Filter categories and values
- Active filter count
- Result count preview (optional)

### States (required)
- **Loading:** filter options loading.
- **Empty:** no options available for a filter.
- **Error:** failed to load options; allow manual retry.
- **No permission:** restricted filter options hidden.
- **Success:** filters applied and visible as chips.
- **Partial:** some option lists unavailable.

### Responsive / behavioral variants
- **Desktop:** right-side drawer.
- **Mobile:** full-height bottom sheet or full-screen modal.

### UX / accessibility notes
- Focus trap while open.
- Apply/Clear actions always visible (sticky footer).
- Show active filter count on trigger button.
- Preserve unapplied changes warning when closing with edits (recommended).

## Cross-interface behavior checklist (GLOB)

- All overlays (modal/drawer/palette) support Esc, focus trap, and restore focus on close.
- Toasts do not block critical controls and stack predictably.
- Session-expired flow preserves route context.
- Destructive dialogs use explicit labels and safe defaults.
- List patterns support "no data" vs "no results after filters" as different empty states.
- Upload/viewer patterns support retry and per-item errors.
- All interfaces include dark/light and desktop/mobile variants in Figma.
