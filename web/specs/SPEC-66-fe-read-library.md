# SPEC-66: Library (Continue Reading + status + favorites)

**Status:** Ready
**Route group:** `(reader)`
**Related ClickUp task:** https://app.clickup.com/t/868k8n95t
**Related docs:** `SPEC-51-read-history-library.md`, `docs/decisions-log.md` #0012

---

## 1. Context

The registered reader's library page, inspired by MangaDex's classic model (reading status + follow/favorite). Replaces the old "page bookmarks" concept.

## 2. Out of Scope

- Reading-history/library backend (SPEC-51)
- Reader core (SPEC-63/64)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a user with 3 series in progress
When they visit /library
Then they see "Continue Reading" with each one's progress, and the CTA takes them straight to the exact page where they stopped
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Guest visits /library | not logged in | access | redirect to `/login` |
| Nothing in progress | empty library | "Continue Reading" tab | a specific empty state |

### 3.3 Edge Cases

- A completed series (no next chapter) disappears from "Continue Reading"
- `status: 'none'` removes it from the "My Library" tab but doesn't affect "Favorites" if `isFavorite=true`
- "Favorites" shows a series even with no active reading status

## 4. Contract

### 4.1 Route

```
/library
```

### 4.2 API Dependencies

```
GET /v1/series/:serieId/continue-reading
GET /v1/library
PUT /v1/series/:serieId/library
PUT /v1/series/:serieId/favorite
```

### 4.3 Props / Params

_N/A — status filter via query string (`?status=reading`)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Redirect | guest | goes to `/login` |
| Continue Reading | active tab | cards with progress |
| My Library | active tab, status filter | filterable grid |
| Favorites | active tab | favorites grid |
| Empty (per tab) | no items in that tab | specific message |

## 5. Acceptance Criteria

- [ ] Guest → redirect to `/login`
- [ ] "Continue Reading" never shows an already-completed series
- [ ] Changing status via dropdown → optimistic update on the card and on the tab count
- [ ] `status: 'none'` removes it from "My Library" but not from "Favorites" (if favorited)
- [ ] "Favorites" shows a series with no active status
- [ ] A dedicated empty state per tab
- [ ] Progress bar uses the real `lastPageRead/totalPages`, not an estimate
- [ ] Status filter reflected in the URL
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- The "Continue Reading" CTA uses `GET /continue-reading` to resolve the exact navigation (release + page)
