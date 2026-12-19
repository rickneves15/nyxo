# NYXO UI Interface Details — Reader (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Reader (`READ-001` to `READ-012`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Public home/context patterns: `docs/design/ui-interface-details-public-home.md`
- Auth patterns: `docs/design/ui-interface-details-auth-account.md`
- Product/domain context: [Product requirements and domain model](../prd.md)
- Reader evidence/context: [Reader implementation evidence](../archive/specs/s7-private-reader-web.md) and [prototype validation](../archive/discovery/reader-j6-validation.md)
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`READ-001...READ-012`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, session expiry, toasts, dialogs, media states, error pages/patterns).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (Reader area)

- **Reader purpose:** provide a focused, low-friction reading experience for chapter releases in the correct layout (manga paged RTL, vertical long strip, western paged LTR).
- **Full-product scope:** reader supports public and private release access flows, release/team/language switching, progress/resume, reader settings, issue reporting, and optional engagement (comments/reactions) when enabled. Pilot constraints (e.g., private-only, single-team) must not limit the final UI inventory.
- **Layouts:** `READ-001` paged RTL, `READ-002` vertical long strip, `READ-003` paged LTR. Use the series/release default plus the user preference (design assumption; the existing reader stores that preference locally).
- **Navigation model:**
  - Paged modes: one page/image visible at a time (main viewport). Prev/next by controls, keyboard, swipe, and side tap zones.
  - RTL paged: left = next, right = previous (with clear UI labels/icons; do not rely on gesture only).
  - LTR paged: right = next, left = previous.
  - Long strip: continuous vertical scroll; page indicator follows visible page; jump-to-page supported.
- **Controls placement:** navigation/settings/progress controls sit outside the image content area (topbar/bottom bar/side panels/overlay). Image area remains primary.
- **Progress/resume:** show current page and total pages. Restore last position per release/layout when available (local or synced depending on product capability; UI must support both). When switching layouts, restore last position for target layout or map to current page.
- **Settings:** mode/layout, fit (width/height/contain/original), reading direction context, zoom behavior, image preload, long-strip gap, background/theme, auto-hide controls, and accessibility-friendly defaults. Use `GLOB-016`/theme tokens.
- **Visual direction:** dark-first reading surface, neutral UI chrome, iris accent for active controls/progress/focus. Covers/pages are content; UI should minimize distraction.
- **Performance/feedback:** show image skeleton/loading; preserve space to reduce layout shift; provide per-image retry. Do not expose raw signed URLs or technical storage details in UI.
- **Accessibility:** keyboard navigation, visible focus, screen-reader labels for page/progress/controls, Escape closes panels/dialogs, focus return on close, reduced motion support.

## READ-001 — Chapter Reader (Paged RTL / Manga)

### Goal
Let users read manga-style paged chapters in RTL direction with clear page navigation and progress.

### Who can access
- Visitors or authenticated users with access to the chapter/release.
- Private releases require authorized access.

### Entry / exit
- **Entry:** chapter/release page (`PUB-018`), continue reading (`PUB-008`/`LIB-009`), series chapter list (`PUB-017`), direct chapter URL (and page URL variant).
- **Exit:** back to series/chapter page, previous/next chapter, settings, report issue, home/search.

### Main UI blocks / sections
- Reader top overlay/bar (`READ-004`) with series/chapter title, back, actions
- Main page viewport (single page image)
- Side/tap navigation zones (left/right) with subtle affordance
- Bottom progress/navigation bar (prev/next, page indicator, slider/jump)
- Page error/retry overlay (per image)
- Optional thumbnails/pages drawer (recommended for desktop)

### Primary / secondary actions
- **Primary:** Next page / previous page.
- **Secondary:** Open settings; jump to page; go to chapter list; switch release/language; toggle fullscreen; report issue.

### Business data shown
- Series title
- Chapter number/title
- Release/team/language (when relevant)
- Current page number / total pages
- Page image/content
- Reading direction/layout mode

### States (required)
- **Loading:** reader shell skeleton + page image skeleton; progressive image load.
- **Empty:** no pages available in publication (actionable empty state).
- **Error:** page image failed (retry), chapter load failed (page-level error), signed/resource fetch failed (retry reload data).
- **No permission:** unauthenticated/private unavailable state with sign-in CTA; unauthorized shows unavailable/not-found-safe state (no leak).
- **Success:** page displayed; navigation updates progress.
- **Partial:** some pages loaded, current page failed; adjacent pages preloaded/unavailable.

### Responsive / behavioral variants
- **Desktop:** wide reading viewport with controls outside image; optional thumbnails panel.
- **Mobile:** full-bleed image area with overlay controls; tap zones and swipe.
- **Dark/light:** dark default reading background; light option.
- **Fit modes:** fit width, fit height, contain, original (zoom/scroll as needed).

### UX / accessibility notes
- Left arrow advances to next page in RTL mode; on-screen labels still say "Next/Previous".
- Provide visible focus for controls; image tap zones must not block controls.
- Preserve page aspect ratio; avoid layout jump.
- Announce "Page X of Y" for screen readers.

## READ-002 — Chapter Reader (Vertical Long Strip)

### Goal
Let users read long-strip/webtoon chapters in continuous vertical scroll.

### Who can access
- Same access rules as `READ-001`.

### Entry / exit
- **Entry:** same as `READ-001`.
- **Exit:** same as `READ-001`, plus jump to top/bottom.

### Main UI blocks / sections
- Reader top overlay/bar (`READ-004`)
- Vertical image stack (continuous)
- Sticky/overlay progress indicator (current page / % / chapter progress)
- Jump-to-page control
- Per-image error placeholder with retry
- End-of-chapter block (`READ-008`) at bottom

### Primary / secondary actions
- **Primary:** Scroll/read; jump to page.
- **Secondary:** Open settings; go to next/previous chapter; toggle overlay; report issue.

### Business data shown
- Series/chapter/release context
- Current visible page / total
- Scroll progress (optional)
- Image stack content

### States (required)
- **Loading:** initial skeleton stack; lazy loading placeholders below fold.
- **Empty:** no pages available.
- **Error:** one or more images fail (inline per-image retry); full chapter load failure.
- **No permission:** unavailable/sign-in state.
- **Success:** continuous reading with progress updates.
- **Partial:** some images failed while others render.

### Responsive / behavioral variants
- **Desktop:** centered column with configurable max width; optional side progress.
- **Mobile:** full-width vertical flow; thumb-friendly jump controls.
- **Gap setting:** adjustable spacing between images.
- **Dark/light:** background affects margins around images.

### UX / accessibility notes
- Page indicator updates based on visible page (not only click actions).
- Keep jump-to-page and next-chapter controls reachable after long scroll.
- Preserve scroll position on reload/return when available.
- Do not auto-animate scroll when reduced motion is enabled.

## READ-003 — Chapter Reader (Paged LTR / Western)

### Goal
Let users read western-style paged chapters in LTR direction.

### Who can access
- Same access rules as `READ-001`.

### Entry / exit
- **Entry/exit:** same as `READ-001`.

### Main UI blocks / sections
- Same structure as `READ-001`
- Direction-aware navigation controls (right = next, left = previous)
- Page indicator and progress bar

### Primary / secondary actions
- **Primary:** Next/previous page.
- **Secondary:** same as `READ-001`.

### Business data shown
- Same as `READ-001`, with LTR layout mode.

### States (required)
- Same as `READ-001`.

### Responsive / behavioral variants
- Same as `READ-001`, mirrored navigation semantics.

### UX / accessibility notes
- Direction must be explicit in UI labels/help text when relevant.
- Keep control placement consistent with RTL mode to reduce learning cost.

## READ-004 — Reader Overlay / Topbar

### Goal
Provide quick navigation and actions without distracting from reading.

### Who can access
- All reader users.

### Entry / exit
- **Entry:** visible on reader load; appears on tap/mouse move/keyboard focus when hidden.
- **Exit:** auto-hide after inactivity (optional) or manual hide/show toggle.

### Main UI blocks / sections
- Top bar: back link, series/chapter title, release context, settings button, more actions
- Bottom bar (paged): previous, page indicator/slider, next
- Bottom/side compact progress (long strip): current page/progress, jump
- Optional fullscreen toggle

### Primary / secondary actions
- **Primary:** Navigate pages/chapters; open settings.
- **Secondary:** Toggle overlay; fullscreen; share; report issue; open chapter list.

### Business data shown
- Series/chapter title
- Page progress
- Layout mode
- Availability/actions based on permissions

### States (required)
- **Loading:** minimal shell while chapter metadata loads.
- **Empty:** N/A.
- **Error:** actions that fail show toast/inline feedback.
- **No permission:** restricted actions hidden.
- **Success:** action feedback (settings saved, link copied).
- **Partial:** metadata loaded but release selector unavailable.

### Responsive / behavioral variants
- **Desktop:** top bar + bottom bar; hover/focus reveals.
- **Mobile:** compact top bar + bottom controls; tap to show/hide.
- **Dark/light:** translucent/solid surface variants with contrast.

### UX / accessibility notes
- Auto-hide must not trap keyboard focus; focusing controls reveals overlay.
- Touch targets >= 44px.
- Provide clear icon labels/tooltips.

## READ-005 — Chapter / Page Selector

### Goal
Allow fast navigation within a chapter and across chapters.

### Who can access
- All reader users.

### Entry / exit
- **Entry:** page indicator click, chapter list button, keyboard shortcut (recommended).
- **Exit:** select page/chapter, close panel.

### Main UI blocks / sections
- Chapter dropdown/list
- Page number input/slider (paged)
- Page thumbnail/list (optional)
- Jump button / immediate selection
- Current position indicator

### Primary / secondary actions
- **Primary:** Jump to selected page/chapter.
- **Secondary:** Search/filter chapters; close selector.

### Business data shown
- Chapter list (number/title)
- Current chapter/page
- Total pages
- Availability/locked status

### States (required)
- **Loading:** chapter list/pages loading.
- **Empty:** no other chapters available.
- **Error:** failed to load chapter list; invalid page input.
- **No permission:** unavailable chapters shown as disabled with reason.
- **Success:** navigation to selected target.
- **Partial:** chapter metadata loaded without thumbnails.

### Responsive / behavioral variants
- **Desktop:** side drawer/popover panel.
- **Mobile:** bottom sheet.

### UX / accessibility notes
- Page input validates range and gives inline error.
- Current chapter/page clearly highlighted.
- Keyboard support for list navigation.

## READ-006 — Release / Team / Language Selector

### Goal
Let users switch between available releases of the same chapter (team/language/version context).

### Who can access
- All users when alternatives exist.

### Entry / exit
- **Entry:** selector in reader top bar or chapter page.
- **Exit:** select release, close selector.

### Main UI blocks / sections
- Release list grouped by language/team
- Release metadata (team, language, version/status, publish date)
- Current selection indicator
- Unavailable/blocked release states

### Primary / secondary actions
- **Primary:** Switch release.
- **Secondary:** Open team profile; compare availability; cancel.

### Business data shown
- Available releases for chapter
- Team/group name
- Language
- Release status (published/private/unavailable/blocked)
- Published/updated time

### States (required)
- **Loading:** loading releases.
- **Empty:** no alternative releases.
- **Error:** failed to switch/load releases.
- **No permission:** private release not accessible (hidden or disabled per security rule).
- **Success:** release switched; preserve reading position when possible.
- **Partial:** some release metadata missing.

### Responsive / behavioral variants
- **Desktop:** dropdown/popover.
- **Mobile:** bottom sheet.

### UX / accessibility notes
- Clearly indicate current release.
- Explain when position cannot be preserved.
- Do not leak private release existence if policy requires neutral handling.

## READ-007 — Reader Settings Panel

### Goal
Allow users to customize reading experience.

### Who can access
- All reader users.

### Entry / exit
- **Entry:** settings button in `READ-004`.
- **Exit:** close button, Esc, outside click.

### Main UI blocks / sections
- Layout mode (Paged RTL, Long strip, Paged LTR)
- Fit mode (width/height/contain/original)
- Theme (system/dark/light)
- Image preload (off/low/medium/high or numeric)
- Long strip gap (slider/value)
- Zoom options (if custom controls enabled) / zoom help text
- Background option (recommended neutral presets)
- Reset to defaults

### Primary / secondary actions
- **Primary:** Apply/change setting.
- **Secondary:** Reset defaults; close.

### Business data shown
- Current settings values
- Preview/impact hints (e.g., "Applies to long strip")

### States (required)
- **Loading:** loading saved settings.
- **Empty:** defaults applied.
- **Error:** failed to save setting (toast); UI keeps local value.
- **No permission:** N/A.
- **Success:** setting applied immediately.
- **Partial:** some settings saved locally but not synced.

### Responsive / behavioral variants
- **Desktop:** side panel/modal.
- **Mobile:** bottom sheet/full-height sheet.
- **Dark/light:** panel follows theme.

### UX / accessibility notes
- Opening moves focus into panel; closing returns focus to settings trigger.
- Controls are labeled and keyboard operable.
- Changes should be reversible (reset/defaults).

## READ-008 — End-of-Chapter Screen

### Goal
Guide users to the next action after finishing a chapter.

### Who can access
- All users.

### Entry / exit
- **Entry:** last page completed (paged) or bottom of long strip.
- **Exit:** next/previous chapter, series page, recommendations, follow/library actions.

### Main UI blocks / sections
- Completion message
- Next chapter CTA (primary)
- Previous chapter / back to series
- Follow series / add to library actions
- Recommended next reads (optional)

### Primary / secondary actions
- **Primary:** Go to next chapter.
- **Secondary:** Back to series; follow; add to library; share/report.

### Business data shown
- Current chapter completed
- Next/previous chapter availability
- Series context
- Recommendation items (optional)

### States (required)
- **Loading:** next chapter/recommendations loading.
- **Empty:** no next chapter (show back to series/follow).
- **Error:** failed to load next chapter metadata.
- **No permission:** next chapter exists but unavailable.
- **Success:** navigation to next action.
- **Partial:** recommendations fail but next chapter CTA works.

### Responsive / behavioral variants
- **Desktop/mobile:** end block below content or overlay card.

### UX / accessibility notes
- Clear end-of-content announcement.
- Next chapter CTA should be prominent but not accidental.

## READ-009 — Chapter Unavailable / Blocked State

### Goal
Explain why a chapter cannot be read and offer safe next steps.

### Who can access
- Users without access or when content is unavailable.

### Entry / exit
- **Entry:** direct URL, release switch, removed/blocked/private content.
- **Exit:** login, series page, home, report/support.

### Main UI blocks / sections
- Status icon/illustration
- Title/message (private, unavailable, removed, legal blocked - neutral wording)
- Context actions
- Optional report/support link

### Primary / secondary actions
- **Primary:** Sign in (if unauthenticated) / Back to series.
- **Secondary:** Go home; contact support; view policy.

### Business data shown
- Generic availability reason
- Series/chapter context (only when safe to show)

### States (required)
- **Loading:** checking access/session.
- **Empty:** N/A.
- **Error:** combined with access check failure fallback.
- **No permission:** core state.
- **Success:** N/A.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop/mobile:** centered state page/panel.

### UX / accessibility notes
- Use neutral copy to avoid leaking private resource existence.
- Provide actionable next step.

## READ-010 — Reader Error State

### Goal
Recover from chapter/image loading failures without losing reading context.

### Who can access
- All reader users.

### Entry / exit
- **Entry:** image/page load failure, chapter data fetch failure.
- **Exit:** retry success, back to series/chapter.

### Main UI blocks / sections
- Inline image error placeholder (per image/page)
- Full-page reader error (fatal)
- Retry buttons (retry image / reload chapter)
- Help text

### Primary / secondary actions
- **Primary:** Retry.
- **Secondary:** Reload chapter; back to series; report issue.

### Business data shown
- Error scope (image/page/chapter)
- Page number affected

### States (required)
- **Loading:** retry in progress.
- **Empty:** N/A.
- **Error:** core state.
- **No permission:** may appear as auth error; route to sign-in/unavailable as appropriate.
- **Success:** content loads after retry.
- **Partial:** some images recovered, others still failing.

### Responsive / behavioral variants
- **Desktop/mobile:** inline placeholders keep layout stable.

### UX / accessibility notes
- Retry controls must be keyboard/touch accessible.
- Keep user at same page/scroll position after retry.

## READ-011 — Chapter Comments / Reactions (Optional)

### Goal
Enable engagement around a chapter when feature is enabled.

### Who can access
- Visitors can view if public and enabled; posting requires auth and permission.

### Entry / exit
- **Entry:** reader panel/tab/button, end-of-chapter section.
- **Exit:** close panel, navigate to profile/report/login.

### Main UI blocks / sections
- Reactions summary/buttons (optional)
- Comments list
- Comment composer
- Sort/filter (new/top)
- Moderation/report actions

### Primary / secondary actions
- **Primary:** Post comment / react.
- **Secondary:** Reply; edit/delete own comment; report; load more.

### Business data shown
- Comment author, time, text
- Reaction counts
- Moderation state (removed/hidden)

### States (required)
- **Loading:** loading comments; posting.
- **Empty:** no comments yet.
- **Error:** load/post failed.
- **No permission:** login required to post; feature disabled hidden.
- **Success:** comment posted.
- **Partial:** list loaded but post/reaction fails.

### Responsive / behavioral variants
- **Desktop:** side panel or below reader.
- **Mobile:** bottom sheet or below content.

### UX / accessibility notes
- Feature is optional; reader must work fully without it.
- Moderated content placeholders must be safe.

## READ-012 — Report Chapter Issue

### Goal
Let users report reading/content problems from the reader context.

### Who can access
- Authenticated users (recommended); visitors may be allowed for legal/content reports depending policy.

### Entry / exit
- **Entry:** reader menu/action, error state, unavailable state.
- **Exit:** submit success, cancel.

### Main UI blocks / sections
- Issue type selector (broken image, wrong order, translation issue, missing pages, inappropriate content, legal/copyright)
- Context summary (series/chapter/release/page auto-filled)
- Description field
- Optional attachment/screenshot
- Submit/cancel actions

### Primary / secondary actions
- **Primary:** Submit report.
- **Secondary:** Cancel; add attachment.

### Business data shown
- Chapter/release/page context
- Issue type
- User description

### States (required)
- **Loading:** submitting.
- **Empty:** required fields missing.
- **Error:** validation/submission failure.
- **No permission:** login required for some report types.
- **Success:** report submitted confirmation with reference (if available).
- **Partial:** report submitted without attachment.

### Responsive / behavioral variants
- **Desktop:** modal.
- **Mobile:** full-screen sheet/modal.

### UX / accessibility notes
- Auto-capture context reduces user effort.
- For legal/copyright issues, route/link to formal DMCA/TIDA flow (`PUB-027`/`PUB-029`) when appropriate.

## Cross-interface behavior checklist (READ)

- Paged RTL/LTR modes show one active page at a time; long strip shows continuous stack.
- Direction-aware navigation is explicit and consistent (RTL left=next, LTR right=next).
- Controls remain outside image area and are keyboard/touch accessible.
- Progress indicator updates for page changes and long-strip scroll.
- Position restore works per release/layout when data exists.
- Image failures provide retry without leaving reader.
- Unauthenticated/unauthorized/private-unavailable states are actionable and non-leaky.
- Settings changes provide immediate visual feedback.
- Desktop/mobile and dark/light variants are required in Figma.
