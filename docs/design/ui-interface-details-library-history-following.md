# NYXO UI Interface Details — Library / History / Following (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Library / History / Following (`LIB-001` to `LIB-010`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Public/auth/reader patterns: `docs/design/ui-interface-details-public-home.md`, `docs/design/ui-interface-details-auth-account.md`, `docs/design/ui-interface-details-reader.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`LIB-001...LIB-010`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, list/table patterns, toasts, dialogs, empty/error states, session-expired flow).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (Library/History/Following area)

- **Purpose:** help readers organize and resume reading across series and chapters.
- **Core domain semantics (from glossary):**
  - **Library Entry:** user relationship to a Serie with optional reading `status` (`reading`, `on_hold`, `plan_to_read`, `dropped`, `completed`, `re_reading`) plus independent `isFavorite` flag.
  - **Reading History:** opt-in record of reading progress through a Serie, keyed by canonical Chapter. Reading one team's release of a chapter marks it read across every other team/language release of that same chapter.
  - **Follow/updates:** full-product UI includes following series and a followed-updates feed (inventory-approved).
- **Access:** primarily authenticated Reader users. Logged-out users who hit these routes should see sign-in prompt/redirect pattern (`AUTH-001` / `GLOB-010` as appropriate by product rule; recommended: auth prompt, not 403).
- **Information architecture:** Library, History, Following, and Continue Reading are related but distinct. Library manages relationship/status/lists; History tracks reading activity; Following manages update subscriptions/feed.
- **Actions/feedback:** add/remove/follow/status changes should provide immediate visual feedback (optimistic UI pattern in Figma note) with toast confirmation and undo where safe.
- **Privacy:** respect visibility/privacy preferences (`AUTH-014`). Public profile exposure is separate from private management screens.
- **Content states:** series/chapters may be unavailable, private, removed, or legally blocked; list items must handle unavailable targets gracefully.
- **Responsive:** desktop uses filters/tabs and grid/list views; mobile uses compact tabs, sheets, and stacked cards.

## LIB-001 — Library Overview

### Goal
Give users a central place to manage saved series and quickly access by reading status.

### Who can access
- Authenticated users (Reader and any authenticated role using reader features).

### Entry / exit
- **Entry:** topbar/sidebar "Library", home continue-reading/follow sections, profile menu, series page "Add to library" confirmation.
- **Exit:** series page (`PUB-017`), list detail (`LIB-005`), history/following/continue-reading tabs/pages, reader.

### Main UI blocks / sections
- Page header ("Library") + count/summary
- Primary tabs/filters: All, Reading, On hold, Plan to read, Dropped, Completed, Re-reading, Favorites, Custom lists
- Search within library
- Sort controls (recently updated, last read, title, added date)
- View toggle (grid/list) **Recommended**
- Series cards/rows with cover, title, status badge, favorite indicator, progress, last read, quick actions
- Bulk actions (optional): change status, add to list, remove

### Primary / secondary actions
- **Primary:** Open series; change status/filter.
- **Secondary:** Toggle favorite; open "Add to list"; remove from library; sort/search; switch view.

### Business data shown
- Series cover/title
- Library status
- Favorite flag
- Reading progress (last chapter read / total known)
- Last read timestamp
- Update indicator (new chapter available) **Recommended**

### States (required)
- **Loading:** page skeleton (tabs + cards/list rows).
- **Empty:** "Your library is empty" with CTA to explore series.
- **Error:** failed to load library; retry.
- **No permission:** logged-out users prompted to sign in.
- **Success:** library items render; status/favorite updates confirmed.
- **Partial:** some items fail to update; list still visible.

### Responsive / behavioral variants
- **Desktop:** sidebar filters/tabs + grid/list content.
- **Mobile:** horizontal scroll tabs/chips + stacked list/cards; filters in sheet.
- **Dark/light:** supported.

### UX / accessibility notes
- Status and favorite must be visible as text/icon + label, not color only.
- Quick actions need keyboard access and clear labels.
- Preserve filters/sort/view when returning.

## LIB-002 — Library Status Filter View

### Goal
Let users view library entries by reading status.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** LIB-001 tabs, deep link with status filter.
- **Exit:** series page, other status tabs.

### Main UI blocks / sections
- Status tab/header (selected status)
- Result list/grid
- Per-item status control
- Empty state specific to status

### Primary / secondary actions
- **Primary:** Open series.
- **Secondary:** Change status; favorite; move to another list.

### Business data shown
- Series metadata
- Current status
- Counts per status (optional)

### States (required)
- **Loading:** filtered list skeleton.
- **Empty:** "No series in 'On hold'" with CTA.
- **Error:** filter load failure.
- **No permission:** sign-in required.
- **Success:** filtered results.
- **Partial:** status change fails for one item.

### Responsive / behavioral variants
- **Desktop/mobile:** same as LIB-001 with active filter.

### UX / accessibility notes
- Tab/listbox semantics for status filters.
- Status counts announced clearly if shown.

## LIB-003 — Favorites

### Goal
Provide quick access to favorited series.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** LIB-001 favorites tab/filter, series page favorite action.
- **Exit:** series page.

### Main UI blocks / sections
- Favorites header + count
- Series grid/list
- Favorite toggle on each item
- Sort/filter controls

### Primary / secondary actions
- **Primary:** Open series.
- **Secondary:** Remove from favorites; add to list; change status.

### Business data shown
- Series cover/title
- Favorite indicator
- Status (if any)
- Last read/update metadata

### States (required)
- **Loading:** skeleton.
- **Empty:** "No favorites yet" with explore CTA.
- **Error:** load/update failure.
- **No permission:** sign-in required.
- **Success:** favorite removed/added feedback.
- **Partial:** one item update fails.

### Responsive / behavioral variants
- **Desktop/mobile:** grid or list.

### UX / accessibility notes
- Favorite toggle uses clear "Add to favorites"/"Remove from favorites" label.
- Undo toast recommended when removing.

## LIB-004 — Custom Lists

### Goal
Allow users to organize series into custom lists.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** LIB-001 custom lists tab, "Add to list" modal.
- **Exit:** list detail (`LIB-005`), create/edit modal.

### Main UI blocks / sections
- Lists header + "Create list" CTA
- List cards/rows (name, count, cover collage/preview, visibility/private note)
- List actions menu (rename, edit, delete)
- Create list modal/form

### Primary / secondary actions
- **Primary:** Create list; open list.
- **Secondary:** Rename; delete; reorder lists (optional).

### Business data shown
- List name
- Item count
- Preview covers
- Updated date (optional)
- Visibility (private by default recommended)

### States (required)
- **Loading:** lists skeleton.
- **Empty:** "No custom lists yet" + create CTA.
- **Error:** create/rename/delete/load failure.
- **No permission:** sign-in required.
- **Success:** list created/updated/deleted.
- **Partial:** deletion fails.

### Responsive / behavioral variants
- **Desktop:** cards/grid or table.
- **Mobile:** stacked list.

### UX / accessibility notes
- Delete requires confirmation (`GLOB-008`).
- Name field validation (required, max length).

## LIB-005 — Custom List Detail

### Goal
Manage items inside a custom list.

### Who can access
- Authenticated owner (and viewers if public lists are supported in future; management only owner).

### Entry / exit
- **Entry:** LIB-004 list selection.
- **Exit:** series page, back to lists.

### Main UI blocks / sections
- List header (name, description optional, count)
- Actions: add series, edit list, delete list
- Series items list/grid
- Item actions (remove, reorder, open)
- Optional sort (manual/custom, title, recently added)

### Primary / secondary actions
- **Primary:** Open series.
- **Secondary:** Add/remove/reorder items; edit list details.

### Business data shown
- List metadata
- Series in list
- Order position

### States (required)
- **Loading:** list detail skeleton.
- **Empty:** "This list is empty" + add series CTA.
- **Error:** load/update failure.
- **No permission:** no access to private list.
- **Success:** item added/removed/reordered.
- **Partial:** reorder save fails.

### Responsive / behavioral variants
- **Desktop:** table/grid with drag handles.
- **Mobile:** stacked rows with move actions (drag optional).

### UX / accessibility notes
- Reorder must have keyboard-accessible alternative to drag/drop.
- Removal can use undo toast.

## LIB-006 — Reading History

### Goal
Show reading activity and allow users to resume or manage history.

### Who can access
- Authenticated users (opt-in/available per privacy settings).

### Entry / exit
- **Entry:** topbar/sidebar "History", reader end screen, settings.
- **Exit:** reader, series page.

### Main UI blocks / sections
- Header ("Reading history")
- Filters (date range, series) **Recommended**
- History groups by date (Today, Yesterday, Earlier)
- Items: series cover/title, chapter read, release/language context, time, progress
- Actions: resume, remove item, clear history

### Primary / secondary actions
- **Primary:** Resume reading.
- **Secondary:** Remove item; clear history; open series.

### Business data shown
- Series/chapter identity (canonical chapter context)
- Last read timestamp
- Progress/page position
- Release/language used (contextual)

### States (required)
- **Loading:** skeleton list.
- **Empty:** "No reading history yet" (or "History is off" with settings CTA).
- **Error:** load/remove/clear failure.
- **No permission:** sign-in required.
- **Success:** item removed/history cleared.
- **Partial:** clear action partially fails.

### Responsive / behavioral variants
- **Desktop/mobile:** stacked grouped list.

### UX / accessibility notes
- Clear history requires destructive confirmation (`GLOB-008`).
- Reflect domain rule: canonical chapter read state applies across releases (UI copy should be clear when shown).
- If history is disabled by privacy setting, show explanatory empty state + link to `AUTH-014`.

## LIB-007 — Following Series

### Goal
Manage followed series and related update preferences.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** LIB-001/Favorites area, series page follow button, home following section.
- **Exit:** series page, followed updates feed (`LIB-008`).

### Main UI blocks / sections
- Header ("Following") + count
- Search/sort
- Followed series list/grid
- Per-item controls: unfollow, notification toggle (optional), open feed/series

### Primary / secondary actions
- **Primary:** Open series.
- **Secondary:** Unfollow; toggle notifications; go to feed.

### Business data shown
- Series cover/title
- Followed date (optional)
- New update indicator
- Notification preference (optional)

### States (required)
- **Loading:** skeleton.
- **Empty:** "You're not following any series yet".
- **Error:** load/unfollow failure.
- **No permission:** sign-in required.
- **Success:** unfollowed/followed feedback.
- **Partial:** update preference save fails.

### Responsive / behavioral variants
- **Desktop/mobile:** list/grid.

### UX / accessibility notes
- Unfollow has undo toast.
- Follow state consistent with series page and home sections.

## LIB-008 — Followed Updates Feed

### Goal
Show new chapter updates from followed series.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** home "Following/Your feed", LIB-007, sidebar.
- **Exit:** chapter reader, series page.

### Main UI blocks / sections
- Header ("Updates from followed series")
- Filters (language, unread/seen, date) **Recommended**
- Update list (reuse PUB-004 row/card pattern)
- Mark as seen/read actions (optional)

### Primary / secondary actions
- **Primary:** Open chapter.
- **Secondary:** Open series; filter; mark seen.

### Business data shown
- Series/chapter/release metadata
- Team/language
- Publish time
- Seen/unseen indicator (optional)

### States (required)
- **Loading:** skeleton list.
- **Empty:** "No updates from followed series yet".
- **Error:** load failure.
- **No permission:** sign-in required.
- **Success:** items render/open.
- **Partial:** some items unavailable.

### Responsive / behavioral variants
- **Desktop:** dense list/2-column.
- **Mobile:** single column.

### UX / accessibility notes
- Differentiate from global latest updates by context label.
- Unavailable items remain visible with reason or are removed safely.

## LIB-009 — Continue Reading (Full List)

### Goal
Let users resume in-progress reading across series.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** home continue-reading section "View all", sidebar.
- **Exit:** reader, series page.

### Main UI blocks / sections
- Header ("Continue reading")
- List/cards with progress
- Actions: resume, remove from continue reading, open series

### Primary / secondary actions
- **Primary:** Resume.
- **Secondary:** Remove item; sort/filter.

### Business data shown
- Series/chapter
- Progress (page/percent)
- Last read time
- Release/language context

### States (required)
- **Loading:** skeleton.
- **Empty:** "Nothing to continue yet" + explore CTA.
- **Error:** load/remove failure.
- **No permission:** sign-in required.
- **Success:** resumes reading.
- **Partial:** item unavailable.

### Responsive / behavioral variants
- **Desktop:** grid/list.
- **Mobile:** stacked cards.

### UX / accessibility notes
- Resume button explicit.
- Unavailable progress item explains reason and offers series page.

## LIB-010 — "Add to Library / List" Modal

### Goal
Provide a quick action to manage a series' library relationship.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** series page, cards/lists quick action.
- **Exit:** close modal; save.

### Main UI blocks / sections
- Modal header (series title)
- Reading status selector (`reading`, `on_hold`, `plan_to_read`, `dropped`, `completed`, `re_reading`, none)
- Favorite toggle
- Custom lists checklist
- Create new list inline action
- Save/cancel actions

### Primary / secondary actions
- **Primary:** Save.
- **Secondary:** Toggle favorite; create list; cancel.

### Business data shown
- Series title/cover small preview
- Current library status
- Favorite state
- Available custom lists

### States (required)
- **Loading:** loading current state/lists; saving.
- **Empty:** no custom lists yet.
- **Error:** save/load failure.
- **No permission:** sign-in required.
- **Success:** saved toast; series card state updates.
- **Partial:** status saved but list assignment failed.

### Responsive / behavioral variants
- **Desktop:** modal/dialog.
- **Mobile:** bottom sheet.

### UX / accessibility notes
- Focus trap; Esc closes.
- Favorite independent from status (domain rule) must be visually clear.
- "None"/remove-from-library option available.

## Cross-interface behavior checklist (LIB)

- Library status values match domain model exactly.
- Favorite is independent from reading status.
- History behavior respects canonical-chapter rule in copy/UX.
- Unavailable/blocked/removed series are handled gracefully.
- Quick actions provide toast feedback and undo where safe.
- Filters/sort/view preferences persist when returning (recommended).
- Desktop/mobile and dark/light variants are required in Figma.
