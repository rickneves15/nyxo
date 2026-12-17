# NYXO UI Interface Details — Public Home (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Public / Discovery / Home (`PUB-001` to `PUB-012`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Structural home reference (approved by user): MangaDex home description (structure/density reference only; no visual/branding/implementation copy)

## How to use this document

- Each interface below is a Figma design target (page, section, component, or state composition).
- Use IDs as stable frame/component names: `PUB-001...PUB-012`.
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` to every interface where applicable.
- Approved visual decisions come from C2 and `ui-design-foundations.md`. Any value marked **Recommended** is a design baseline proposal, not a locked product decision.

## Global design notes for PUB area

- **Layout:** public shell + content area. Desktop can use a compact left sidebar (MangaDex structural reference) or top-nav variant; mobile uses collapsible drawer/menu. Choose one primary pattern in Figma and keep a documented variant if both are explored.
- **Visual hierarchy:** covers/artwork are primary visual elements; UI surfaces remain neutral and dark-first.
- **Density:** high information density in updates/lists; editorial spacing in hero/featured sections.
- **Feedback:** section-level loading/error states should not block the whole page when other sections can render.
- **Personalization:** `Continue reading` and `Following/Your feed` appear only for logged-in users (or show logged-out CTA variants where specified).
- **Language/content:** default UI copy in English; test long PT-BR strings. Content examples are placeholders.

## PUB-001 — Public Home (Page)

### Goal
Allow visitors and logged-in users to discover series/chapters quickly, resume reading, and access key NYXO product areas (explore, auth, scanlation/team, legal).

### Who can access
- Visitor (logged out)
- Reader (logged in)
- Scanlator/team member (logged in, same public home with personalized blocks/actions)
- All roles can access; content/actions vary by auth state and permissions.

### Entry / exit
- **Entry:** root URL/home (`/`), logo click, "Home" nav item, 404/home CTA, post-logout landing.
- **Exit:** Explore/Search/Updates/Rankings pages, Series page, Chapter/Reader, Login/Signup, Team/Scanlator CTA, Library/History/Following, Legal/Support pages.

### Main UI blocks / sections
1. Public shell/header (`PUB-002`)
2. Hero / featured titles (`PUB-003`)
3. Latest updates (`PUB-004`)
4. Popular / trending (`PUB-005`)
5. Recommended / editorial picks (`PUB-006`)
6. Recently added series (`PUB-007`)
7. Continue reading (`PUB-008`, logged-in)
8. Following / your feed summary (`PUB-009`, logged-in)
9. Scanlation/team CTA (`PUB-010`)
10. Recent activity/comments (`PUB-011`, optional/feature-flagged)
11. Public footer (`PUB-012`)

### Primary / secondary actions
- **Primary (varies by user):** Search; Open series/chapter; Continue reading; Sign up / Log in.
- **Secondary:** View more (section); Follow series; Switch language/theme; Open team/scanlator info; Open legal/support links.

### Business data shown
- Featured series/chapter metadata (title, cover, genres/tags, short description, author/team/language where available)
- Recent chapter updates (series, chapter number/title, language, group/team, publish time, comment count if enabled)
- Popular/recommended/recently added series (cover, title, language/type badges)
- Personalized resume items (series, chapter, progress)
- Followed-series update summary
- Platform CTA and legal/support navigation

### States (required)
- **Loading:** full-page skeleton (shell + hero + section placeholders); section-level skeletons on refresh.
- **Empty:** no featured content (hide hero or show neutral fallback); each section may have independent empty state.
- **Error:** global page error (rare) or per-section error blocks with retry; page remains usable.
- **No permission:** not applicable for public home; private personalized blocks simply hidden.
- **Success:** normal content render; action feedback via toast (e.g., followed series).
- **Partial:** some sections loaded, others failed/empty (show per-section retry/fallback).

### Responsive / behavioral variants
- **Desktop (1280/1440):** sidebar + topbar + multi-section content; Latest Updates can use 2-3 columns (MangaDex reference uses dense columns); carousels show multiple covers.
- **Tablet (768/1024):** collapsed sidebar or top nav; 1-2 columns for updates; fewer visible carousel items.
- **Mobile (360):** drawer nav; hero stacked (cover above text or compact card); updates as single-column list; carousels horizontal swipe.
- **Dark/light:** both supported; artwork remains vibrant, UI surfaces follow tokens.
- **Logged out / logged in:** logged-in shows Continue reading + Following summary + avatar menu; logged-out shows login/signup CTAs and no personal sections.

### UX / accessibility notes
- Preserve clear heading hierarchy (`H1`/page title strategy can be visual + semantic in implementation later; design should include visible section titles).
- Carousels must have visible prev/next controls and pagination indicators; swipe is supplemental.
- Ensure text over hero artwork has sufficient contrast (overlay treatment).
- All interactive cover cards need visible focus, title text, and not image-only meaning.
- Avoid layout shift by reserving cover aspect ratios and skeleton sizes.

## PUB-002 — Public Header / Navigation

### Goal
Provide persistent navigation and primary utilities across public pages.

### Who can access
- All public users (logged out and logged in).

### Entry / exit
- **Entry:** present on all public pages (`PUB-001`, `PUB-013`...`PUB-030`).
- **Exit:** Home, Explore, Latest Updates, Rankings, Library/Followed (if logged in), Login/Signup, Account menu, Search results.

### Main UI blocks / sections
- Brand/logo area ("NYXO")
- Primary nav links (Home, Explore/Series, Updates, Rankings/Popular; optional Groups/Teams)
- Search input / search trigger
- Utility actions: language, theme, notifications (logged in), user avatar/menu or Login/Signup
- Mobile menu trigger (hamburger) and drawer

### Primary / secondary actions
- **Primary:** Navigate to key destinations; open search.
- **Secondary:** Switch language/theme; open user menu; open notifications; open mobile drawer.

### Business data shown
- Brand identity
- Navigation labels
- Current location/active item
- User avatar/name (logged in)
- Notification unread count (logged in)
- Optional quick links (Reading history, Library, My groups/teams)

### States (required)
- **Loading:** shell skeleton; avatar/notification placeholders when session loading.
- **Empty:** no notifications (badge hidden); no user (show auth CTAs).
- **Error:** session fetch failure falls back to logged-out appearance with retry path; search unavailable shows inline error.
- **No permission:** restricted links hidden by role.
- **Success:** route change, menu open/close, theme/language changed feedback.
- **Partial:** nav loaded but notifications count unavailable.

### Responsive / behavioral variants
- **Desktop:** full horizontal nav or sidebar+topbar combo (MangaDex structural reference supports sidebar). Keep search visible.
- **Tablet/mobile:** collapsed menu into drawer; search becomes icon/button opening search field/modal.
- **Dark/light:** logo and icons must remain legible in both.

### UX / accessibility notes
- Keyboard-accessible menu, drawer, and search trigger.
- Active page has non-color indicator (underline/shape + color).
- Search field should expose shortcut hint (`Ctrl/Cmd+K`) only on desktop where relevant.
- Mobile drawer traps focus when open and restores focus on close.

## PUB-003 — Hero / Featured Titles Section

### Goal
Highlight selected/popular series with enough context to encourage click-through.

### Who can access
- All users on home.

### Entry / exit
- **Entry:** visible in top area of `PUB-001`.
- **Exit:** Featured series page (`PUB-017`) or chapter/release page (`PUB-018`).

### Main UI blocks / sections
- Section title (e.g., "Popular New Titles" / "Featured")
- Background artwork/cover blur/overlay area (visual treatment)
- Featured cover image
- Featured metadata: title, genres/tags, description, author/artist, status/type badges
- Carousel controls (prev/next), position indicator ("No. X"), pagination dots

### Primary / secondary actions
- **Primary:** Open featured series.
- **Secondary:** Next/previous featured item; select pagination dot; read description (expand/collapse if long).

### Business data shown
- Series title
- Cover image
- Genres/tags/category badges
- Synopsis/description excerpt
- Author/artist/team (depending on featured entity)
- Optional language/content type badges

### States (required)
- **Loading:** hero skeleton (cover block + title lines + metadata chips).
- **Empty:** hide section or show fallback featured block with editorial message.
- **Error:** "Couldn't load featured titles" with retry.
- **No permission:** N/A (public).
- **Success:** featured item opens target page.
- **Partial:** image missing but metadata renders (cover fallback).

### Responsive / behavioral variants
- **Desktop:** horizontal composition (cover left, details right) with background art.
- **Tablet/mobile:** stacked composition; shorter description excerpt; controls remain reachable.
- **Dark/light:** overlay strength adjusted for text contrast.

### UX / accessibility notes
- Do not autoplay rapidly; if autoplay exists, provide pause and respect reduced motion.
- Carousel controls labeled (`Previous featured`, `Next featured`).
- Description text should be clamped with "Show more" to avoid overwhelming mobile.
- Ensure badges are readable and not color-only.

## PUB-004 — Latest Updates Section

### Goal
Show recently updated chapters so users can quickly access fresh content.

### Who can access
- All users on home; personalized filters may vary when logged in.

### Entry / exit
- **Entry:** `PUB-001` section.
- **Exit:** "View all updates" (`PUB-015`), series page (`PUB-017`), chapter/release/reader (`PUB-018`/reader flow).

### Main UI blocks / sections
- Section header ("Latest Updates" + view-all action)
- Update list/grid (dense cards/rows)
- Update item: cover thumbnail, series title, chapter number/title, language, team/group, time ago, comment count (optional), status/tag badges

### Primary / secondary actions
- **Primary:** Open chapter/release.
- **Secondary:** Open series; view all updates; filter by language (if included in section).

### Business data shown
- Series title and cover thumbnail
- Chapter number/title
- Language
- Scanlation team/group name
- Publish/update time (relative)
- Comment count (optional)
- Tags (e.g., new, end, adult flag if policy allows visual marker)

### States (required)
- **Loading:** list skeleton rows/cards in 1-3 columns.
- **Empty:** "No recent updates yet" with explore CTA.
- **Error:** section error + retry.
- **No permission:** N/A.
- **Success:** item opens correct chapter.
- **Partial:** some thumbnails fail; metadata still visible.

### Responsive / behavioral variants
- **Desktop:** 2-3 column dense grid (MangaDex structural reference).
- **Tablet:** 2 columns.
- **Mobile:** 1 column compact list.
- **Dark/light:** row separators/borders maintain contrast.

### UX / accessibility notes
- Entire row/card can be clickable, but keep nested links (team/series) semantically distinct in final implementation; in Figma, show hit areas.
- Time and metadata must remain readable at small sizes.
- Truncate long titles with ellipsis; keep chapter number visible.
- Use icon+text for comments/time where possible.

## PUB-005 — Popular / Trending Section

### Goal
Help users discover high-interest series.

### Who can access
- All users.

### Entry / exit
- **Entry:** `PUB-001` section.
- **Exit:** `PUB-016` rankings page or `PUB-017` series page.

### Main UI blocks / sections
- Section header ("Popular" / "Trending") + view-all
- Horizontal cover carousel
- Series card (cover, title, optional rank/type/language badge)
- Optional period selector (today/week/month) if shown on home

### Primary / secondary actions
- **Primary:** Open series.
- **Secondary:** View all rankings; move carousel; change period (optional).

### Business data shown
- Series cover and title
- Popularity/rank indicator (optional)
- Language/type badge (optional)
- Time window label (if filtered)

### States (required)
- **Loading:** carousel skeleton covers.
- **Empty:** "No trending titles right now" fallback.
- **Error:** retry block.
- **No permission:** N/A.
- **Success:** navigates to series/rankings.
- **Partial:** missing cover fallback.

### Responsive / behavioral variants
- **Desktop:** 5-6 covers visible.
- **Tablet:** 3-4 covers.
- **Mobile:** 2-2.5 covers with swipe affordance.
- **Dark/light:** same layout.

### UX / accessibility notes
- Keep carousel controls visible on desktop; dots optional.
- Avoid tiny rank badges with poor contrast.
- Preserve 2:3 cover ratio to prevent layout jumps.

## PUB-006 — Recommended / Editorial Picks Section

### Goal
Provide curated discovery and editorial variety.

### Who can access
- All users.

### Entry / exit
- **Entry:** `PUB-001`.
- **Exit:** `PUB-017` series page; optional editorial collection page (future, not required).

### Main UI blocks / sections
- Section header ("Recommended" / "Staff Picks")
- Horizontal carousel or curated grid
- Series cards with cover/title and optional "Editor's pick" badge

### Primary / secondary actions
- **Primary:** Open series.
- **Secondary:** Scroll/carousel navigation; view more (if available).

### Business data shown
- Series cover/title
- Optional editorial label
- Optional genre/language badge

### States (required)
- **Loading:** skeleton cards.
- **Empty:** hide section or show neutral "Recommendations coming soon".
- **Error:** section retry.
- **No permission:** N/A.
- **Success:** open series.
- **Partial:** some items missing.

### Responsive / behavioral variants
- **Desktop:** 5 covers visible.
- **Mobile:** horizontal swipe.
- **Dark/light:** same.

### UX / accessibility notes
- If section is hidden when empty, keep page spacing consistent.
- "Recommended" label should be honest (editorial/algorithmic source can be clarified in copy later).

## PUB-007 — Recently Added Series Section

### Goal
Show newly added series for catalog discovery.

### Who can access
- All users.

### Entry / exit
- **Entry:** `PUB-001`.
- **Exit:** `PUB-013` explore (sorted by recently added) or `PUB-017`.

### Main UI blocks / sections
- Section header ("Recently Added") + view-all
- Horizontal carousel/grid of series cards
- Cover, title, optional language/type badge

### Primary / secondary actions
- **Primary:** Open series.
- **Secondary:** View all recent additions; carousel navigation.

### Business data shown
- Series title/cover
- Added recency (optional)
- Language/type badges (optional)

### States (required)
- **Loading:** skeleton covers.
- **Empty:** "No recently added series".
- **Error:** retry.
- **No permission:** N/A.
- **Success:** navigate to series.
- **Partial:** missing covers.

### Responsive / behavioral variants
- **Desktop:** 6-9 covers visible (denser row possible, MangaDex-style).
- **Mobile:** 2-3 covers visible with swipe.
- **Dark/light:** same.

### UX / accessibility notes
- Denser rows must keep title legibility and tap targets.
- Don't reduce cover size below readable title threshold.

## PUB-008 — Continue Reading Section (Personalized)

### Goal
Let logged-in users resume reading quickly.

### Who can access
- Logged-in users with reading history/progress.
- Logged-out users see no section or a sign-in CTA variant (design choice; default: hidden when logged out).

### Entry / exit
- **Entry:** `PUB-001` (personalized block).
- **Exit:** Reader (`READ-001/002/003`), series page, full continue-reading list (`LIB-009`).

### Main UI blocks / sections
- Section header ("Continue Reading") + "View all"
- Progress cards/list: cover, series title, chapter, progress indicator (page/percent), last read time
- Optional "Resume" CTA on card

### Primary / secondary actions
- **Primary:** Resume chapter.
- **Secondary:** Open series; remove from continue reading; view all.

### Business data shown
- Series/chapter identity
- Last reading position/progress
- Last read timestamp
- Release/language indicator (if relevant)

### States (required)
- **Loading:** skeleton progress cards.
- **Empty:** "Start reading to see your progress here" + Explore CTA.
- **Error:** "Couldn't load your reading progress" + retry.
- **No permission:** hidden when logged out; if session expired, use global re-auth pattern.
- **Success:** resume opens reader at expected position.
- **Partial:** some items unavailable (removed/private) show disabled state with explanation.

### Responsive / behavioral variants
- **Desktop:** horizontal cards/carousel.
- **Mobile:** stacked cards or compact list.
- **Dark/light:** progress bar uses brand accent with accessible contrast.

### UX / accessibility notes
- Progress must be understandable (e.g., "Page 12 of 34" / "45%").
- Unavailable items should explain why (removed/private/unavailable).
- Keep "Resume" as explicit action; card click also allowed.

## PUB-009 — Following / Your Feed Section (Summary)

### Goal
Show recent updates from series the user follows.

### Who can access
- Logged-in users.

### Entry / exit
- **Entry:** `PUB-001`.
- **Exit:** `LIB-008` followed updates feed, series/chapter pages.

### Main UI blocks / sections
- Section header ("Following" / "Your feed") + view all
- Recent followed updates list/cards
- Follow CTA when empty

### Primary / secondary actions
- **Primary:** Open update/chapter.
- **Secondary:** View all followed updates; follow series (from empty state).

### Business data shown
- Followed series updates (series, chapter, time, team/language)
- Follow state/count (optional)

### States (required)
- **Loading:** skeleton list.
- **Empty:** "Follow series to build your feed" + Explore CTA.
- **Error:** retry block.
- **No permission:** hidden/logged-out CTA variant.
- **Success:** opens target.
- **Partial:** some followed series unavailable.

### Responsive / behavioral variants
- **Desktop/mobile:** compact list; can reuse `PUB-004` row pattern with "followed" context label.
- **Dark/light:** same.

### UX / accessibility notes
- Differentiate from global "Latest Updates" with clear heading/context.
- Avoid duplicating too many items already shown in Continue Reading.

## PUB-010 — Scanlation / Team CTA Section

### Goal
Convert creators into applicants/team owners and explain NYXO's production side.

### Who can access
- All users; CTA changes by role/status.

### Entry / exit
- **Entry:** `PUB-001` (and possibly footer/about/pricing cross-links).
- **Exit:** `SCAN-001` become a scanlator, `TEAM-002` create team, login/signup, learn more/about.

### Main UI blocks / sections
- Headline/value proposition (for scanlation teams)
- Supporting copy (workflow, QA, publishing, collaboration)
- Primary CTA + secondary CTA
- Optional illustration/icon panel (simple)

### Primary / secondary actions
- **Primary:** Apply as scanlator / Create team.
- **Secondary:** Learn more; Sign in.

### Business data shown
- Value proposition text
- CTA labels by eligibility
- Optional proof points (e.g., "workflow + QA + publishing" — conceptual, no fake metrics)

### States (required)
- **Loading:** simple skeleton block.
- **Empty:** should not be empty; fallback static content.
- **Error:** static fallback content (no hard failure).
- **No permission:** if already team member, show "Go to workspace" instead of create/apply.
- **Success:** CTA navigation.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** split layout (copy + visual).
- **Mobile:** stacked.
- **Dark/light:** ensure CTA contrast.

### UX / accessibility notes
- CTA labels must reflect user state (e.g., "Open team workspace", "Apply as scanlator", "Sign in to continue").
- Do not promise unavailable features as active.

## PUB-011 — Recent Activity / Comments Section (Optional)

### Goal
Show platform/community activity when this feature is enabled.

### Who can access
- All users when enabled; moderated visibility rules apply.

### Entry / exit
- **Entry:** `PUB-001`.
- **Exit:** chapter/series/comment context pages (if enabled).

### Main UI blocks / sections
- Section header ("Recent activity" / "Recent comments")
- Activity/comment items: user/team avatar, series/chapter reference, excerpt, timestamp
- Moderation-safe placeholders

### Primary / secondary actions
- **Primary:** Open related chapter/series.
- **Secondary:** View more activity.

### Business data shown
- Comment/activity excerpt
- Actor display name/avatar
- Target series/chapter
- Timestamp

### States (required)
- **Loading:** skeleton list.
- **Empty:** hidden or "No recent activity".
- **Error:** retry or hide section silently with log placeholder (design note).
- **No permission:** hidden if feature disabled.
- **Success:** navigation to target.
- **Partial:** some items removed/moderated (show safe placeholder or omit).

### Responsive / behavioral variants
- **Desktop:** side column or lower section list.
- **Mobile:** compact stacked list.
- **Dark/light:** same.

### UX / accessibility notes
- Moderated/removed content must not leak sensitive details.
- Keep excerpts short and sanitized in UI.
- This section is optional; home layout must work without it.

## PUB-012 — Public Footer

### Goal
Provide trust, legal, support, and secondary navigation.

### Who can access
- All users.

### Entry / exit
- **Entry:** bottom of public pages.
- **Exit:** About, Pricing, Contact/Support, Terms, Privacy, DMCA/TIDA/Content Policy, Transparency, Status, social links.

### Main UI blocks / sections
- NYXO brand/logo + short description
- Link groups (Product, Company, Legal, Support)
- Language/theme selectors (optional if also in header)
- Copyright / version note
- Optional social/status links

### Primary / secondary actions
- **Primary:** Open legal/support links.
- **Secondary:** Change language/theme; open social links.

### Business data shown
- Brand name
- Legal/policy links
- Contact/support channels
- Copyright year

### States (required)
- **Loading:** not required (static/footer shell).
- **Empty:** N/A; always render minimum legal links.
- **Error:** N/A.
- **No permission:** N/A.
- **Success:** link navigation.
- **Partial:** N/A.

### Responsive / behavioral variants
- **Desktop:** multi-column footer.
- **Mobile:** stacked accordion/stacked link groups.
- **Dark/light:** muted contrast but readable.

### UX / accessibility notes
- Legal links must be easy to find (especially DMCA/TIDA/Content Policy).
- Footer link groups should use semantic lists/headings.
- Keep touch targets adequate on mobile.

## Cross-interface behaviors (PUB-001 to PUB-012)

### Search behavior
- Search input supports direct query submit and suggestion preview (when available).
- Keyboard shortcut hint (`Ctrl/Cmd+K`) on desktop; no dependency on shortcut on mobile.
- No-result state provides query echo and suggestions.

### Carousel behavior
- Prev/next buttons, pagination dots/position indicator, touch swipe.
- No essential content hidden only behind autoplay.
- Respect reduced motion (no auto-slide or reduced animation).

### Content cards (series/chapter)
- Minimum data: title + cover + type/context.
- Optional metadata: chapter, language, team, time, badges.
- Cover fallback: neutral placeholder with title initial/icon.

### Feedback patterns
- Follow/unfollow, copy link, or similar quick actions use toast feedback.
- Section failures use inline retry, not blocking modal.

### Figma handoff checklist (per ID)
- Include frame IDs/names with `PUB-xxx`.
- Provide Desktop/Mobile and Dark/Light variants.
- Include Loading, Empty, Error, Partial variants for data-driven sections.
- Include Logged-out and Logged-in variants where personalized.
- Annotate hit areas for carousel controls, cards, and nested actions.
