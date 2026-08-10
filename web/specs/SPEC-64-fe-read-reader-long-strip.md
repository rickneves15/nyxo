# SPEC-64: Reader core — long_strip

**Status:** Ready
**Route group:** `(reader)`
**Related ClickUp task:** https://app.clickup.com/t/868k8n94k
**Related docs:** `web/docs/prd-web.md` §7.2

---

## 1. Context

The reader for the `long_strip` (webtoon) reading layout — continuous vertical scroll, with no pagination in the URL.

## 2. Out of Scope

- Pages/western (SPEC-63)
- Bars/settings (SPEC-65)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a release with readingLayout='long_strip'
When the reader scrolls the screen
Then images are virtualized, loaded incrementally, and progress reflects the most visible page
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Access to a paginated URL | `/chapter/{id}/{page}` for a long_strip release | loading | clean redirect to the no-page version |

### 3.3 Edge Cases

- Virtualized list — the DOM never contains every image simultaneously
- "Jump to page" scrolls smoothly without changing the URL

## 4. Contract

### 4.1 Route

```
/chapter/[chapterReleaseId]
```

### 4.2 API Dependencies

```
GET /v1/chapter/:releaseId
GET /v1/chapter/:releaseId/pages
POST /v1/reading-history (if opt-in)
```

### 4.3 Props / Params

_`chapterReleaseId` (UUID). Never `pageNumber` in the URL for this layout._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Loading | initial load | skeleton |
| Scrolling | reading in progress | virtualization + incremental loading |
| Redirect | paginated URL accessed | clean redirect |

## 5. Acceptance Criteria

- [ ] No pagination in the URL, even with direct access to `/chapter/{id}/{page}`
- [ ] Virtualized list — verified on a long chapter (80+ pages)
- [ ] Incremental loading before reaching the end of loaded content
- [ ] Progress reflects the most visible page (IntersectionObserver), not the last one loaded
- [ ] "Jump to page" scrolls smoothly without changing the URL
- [ ] `isFullColor` changes nothing beyond image rendering
- [ ] Zoom/pinch works without breaking scroll
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- Virtualization via `react-window` or an equivalent
- Layout resolution shared with SPEC-63
