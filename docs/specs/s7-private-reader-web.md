# S7 — Open and read a private pilot release

Related issues: [S7 #54](https://github.com/rickneves15/nyxo/issues/54), [reader #48](https://github.com/rickneves15/nyxo/issues/48), and the [approved J6 prototype](../discovery/reader-j6-validation.md).

## Web entry points

- `/login` signs in the seeded operator through S1. `/releases` lists published releases and provides links to `/chapter/:chapterReleaseId`.
- A direct chapter link restores the session using the API's refresh cookie. If the session is unavailable, sign in and return to that chapter on success. Authenticated operators without access see the same unavailable state as a missing release.
- The browser calls the API at `NEXT_PUBLIC_API_URL` (default `http://localhost:8888`). Keep the access token in memory. Login, refresh, and logout use credentials for the S1 cookie; the Nest API remains the authority for private access. Use the same host name for the web app and API in local development and configure `APP_URL` in the API to match the web origin.

## Reader

Use the [S6 private reader data](s6-private-publication.md). Start with the effective release layout unless a local preference exists. Manga pages render one image at a time and advance with the left arrow; western pages advance with the right arrow. Both support swipe, side taps, accessible page controls, and direct `/chapter/:chapterReleaseId/:pageNumber` links. Long strip renders a continuous column and uses native scrolling, with the page indicator following the visible page. When changing layouts, restore that layout's previous position or start at the current page if it has no history.

Store the chosen layout and the last page per layout in local storage for that release. Long strip also stores the relative position within the page. Do not store assets or signed URLs in browser storage. The browser uses the image dimensions from the reader payload to reserve space; older assets with unknown dimensions may use a placeholder aspect ratio.

Use the approved iris palette, Space Grotesk display type, system body type, and a dark-first reading surface with light and system options. Settings also control page fitting, preloading, and the gap between long-strip pages. Keep layout and page controls outside the image area. Show actionable states for unauthenticated access, missing releases, empty publications, API errors, and image failures. Image retry reloads fresh signed links without closing the reader.

The Next.js route serves the reader shell. The browser fetches the private chapter payload after restoring its session, so the initial HTML never carries signed page URLs. Long strip uses browser image lazy loading; the pilot API returns the complete page index. Pinch-to-zoom uses the browser's native zoom. Custom double-tap zoom, input toggles, and multi-team release switching are not implemented in this slice.

### Accessibility

All reader controls expose accessible names and roles:

- Layout switcher, fit, preload, gap, and theme selects have `aria-label` and are associated with `<label>` elements via `htmlFor`/`id`.
- Settings dialog uses `aria-labelledby` referencing the dialog heading; close button has `aria-label`.
- Page navigation buttons (chevrons) have dynamic `aria-label` reflecting reading direction ("Next page"/"Previous page").
- Page select has `aria-label="Jump to page"`.
- Progress bar has `aria-label="Reading progress"`.
- Reading viewport has `aria-label="Chapter pages"` and visible focus styles via `:focus-visible`.
- Keyboard navigation (arrows, Home, End, PageUp, PageDown, Space) and side-tap gestures move focus and update the visible page; focus is visible via the global `:focus-visible` outline.
- `prefers-reduced-motion: reduce` media query disables all transitions, animations, and scroll-behavior.

Verify sign-in, direct links and refresh after reload, the three layouts, keyboard and touch navigation, resumption, access denial, and accessibility conformance in Chromium with the real API. Production workflow screens, synchronized reading history, and the correction flow remain separate.
