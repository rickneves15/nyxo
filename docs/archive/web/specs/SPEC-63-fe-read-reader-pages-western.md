# SPEC-63: Reader core — pages / western

**Status:** Ready
**Route group:** `(reader)`
**Related ClickUp task:** https://app.clickup.com/t/868k8n940
**Related docs:** `web/docs/prd-web.md` §7.1/§7.3, `SPEC-50-read-access-algorithm.md`

---

## 1. Context

The reader for the paginated reading layouts (`pages` and `western`). Long strip is SPEC-64; shared elements (bars, switcher, settings) live in SPEC-65.

## 2. Out of Scope

- Long strip (SPEC-64)
- Top/bottom bars and the settings panel (SPEC-65)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a release with readingLayout='pages'
When the reader navigates through the pages
Then navigation follows RTL (left click = next), the URL updates per page, and the next 2 pages are preloaded
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Private release, guest | direct URL access | loading | dedicated 404 |
| Page out of range | URL with an invalid page | loading | clamped to the nearest bound |

### 3.3 Edge Cases

- The release's `readingLayoutOverride` takes priority over the Serie's `readingLayout`
- The URL updates via `router.replace`, not `push` — doesn't clutter the history per page
- Progress is only sent with opt-in enabled

## 4. Contract

### 4.1 Route

```
/chapter/[chapterReleaseId]
/chapter/[chapterReleaseId]/[pageNumber]
```

### 4.2 API Dependencies

```
GET /v1/chapter/:releaseId
GET /v1/chapter/:releaseId/pages
GET /v1/chapter/:releaseId/pages/:pageNumber
POST /v1/reading-history (if opt-in)
```

### 4.3 Props / Params

_`chapterReleaseId` (UUID), `pageNumber` (int, optional in the URL)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Loading | initial load | skeleton/spinner |
| Reading | page loaded | image + navigation |
| Not Found | access denied (SPEC-50) | dedicated error page |
| Page Clamped | page out of range in the URL | adjusts to the bound with no error |

## 5. Acceptance Criteria

- [ ] `readingLayoutOverride` takes priority over the Serie's `readingLayout`
- [ ] Click navigation respects RTL (`pages`)/LTR (`western`)
- [ ] Keyboard (arrows) works per the same table
- [ ] URL updates per page without cluttering browser history
- [ ] Page out of range → clamped, not an error
- [ ] The next 2 pages preloaded
- [ ] Private release + guest → dedicated 404
- [ ] Progress only sent with opt-in enabled
- [ ] Zoom/fit applied correctly
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- Layout resolution shared with SPEC-64 at the root route `/chapter/[chapterReleaseId]`
- The Reader Access Algorithm (SPEC-50) determines 404 vs. content, never 403
