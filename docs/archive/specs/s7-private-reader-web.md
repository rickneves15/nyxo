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

Verify sign-in, direct links and refresh after reload, the three layouts, keyboard and touch navigation, resumption, and access denial in Chromium with the real API. Production workflow screens, synchronized reading history, and the correction flow remain separate.

## Accessibility verification

Reader controls expose accessible names and roles, and keyboard focus is visible. The Web styles respect `prefers-reduced-motion`.

When CI builds the Web workspace, the reader accessibility check runs [axe-core in Chromium](../../../.github/scripts/reader-accessibility.mjs) at a 375 px viewport. It checks WCAG 2.1 A and AA rules on the rendered reader and open settings dialog in dark and light themes, using synthetic chapter data via Playwright network interception. It also verifies that opening the settings with the keyboard moves focus into the dialog and closing it returns focus to the launcher.

After installing dependencies and running `pnpm build`, repeat the browser check locally:

```sh
pnpm --filter @nyxo/web exec playwright install --only-shell chromium
node --test .github/scripts/reader-accessibility.mjs
```

For manual acceptance, use a real published release:

- Navigate by keyboard through the return link, page and layout controls, and settings. Check visible focus and direction-appropriate page navigation across the layouts.
- With a screen reader, confirm that the chapter heading, current page, reading progress, and page controls are understandable. Open settings and confirm that its name, options, and focused control are announced.
- Close settings with Escape, check that focus returns to **Reader settings**, and verify the controls remain reachable at 200% browser zoom.

The automated checks do not substitute for the manual review.
