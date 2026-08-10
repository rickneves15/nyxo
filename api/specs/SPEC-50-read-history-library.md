# SPEC-51: Reading history + library (backend)

**Status:** Ready
**Context:** `reading`
**Related ClickUp task:** https://app.clickup.com/t/868k85fu2
**Related docs:** `docs/decisions-log.md` #0012, `docs/domain-model.md` §7

---

## 1. Context

Reading history (opt-in) and the reader's library — reading status + favorites per series, inspired by MangaDex's classic model (`POST /manga/:id/status` + follow), not the newer CustomList (out of V1 scope). See decision 0012.

## 2. Out of Scope

- Release discovery (SPEC-49) / reader access (SPEC-50)
- Content reports (SPEC-52)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a user with history opt-in enabled reads Chapter 7 via Team A's release (en)
When POST /v1/reading-history with that release's chapterReleaseId
Then the backend resolves it to the canonical chapterId and upserts by (userId, chapterId) — that same read counts for any other release of the same chapter
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Guest | not authenticated | `POST /reading-history` | 401 |
| Opt-in disabled | user without history enabled | `POST /reading-history` | doesn't save (silent no-op) |
| `PUT /library` status='none' and isFavorite=true | entry with an active favorite | clear status | row stays (only the status is cleared) |
| `PUT /library` status='none' and isFavorite=false | entry with nothing else set | clear status | row is deleted |

### 3.3 Edge Cases

- Reading the same `chapterId` via different releases → the second call overwrites `chapterReleaseId` (now points at the most recently read release), but uniqueness is by `chapterId`
- `continue-reading`: an incomplete last-read chapter → returns `chapterReleaseId`+`lastPageRead` (resume exactly); a complete one → returns only the next `chapterNumber` (without forcing a release, the reader picks via SPEC-49)
- `PUT /favorite` and `PUT /library` (status) are independent fields on the same row (`LibraryEntry`)

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/reading-history
GET /v1/reading-history
GET /v1/series/:serieId/continue-reading
PUT /v1/series/:serieId/library
PUT /v1/series/:serieId/favorite
GET /v1/library
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| authenticated user (opt-in) | ✅ `reading-history`/`continue-reading` |
| authenticated user | ✅ `library`/`favorite` |
| guest | ❌ (401 on all) |

### 4.3 Request

```typescript
// reading-history
{ chapterReleaseId: string, pageNumber?: number }
// library
{ status: 'reading' | 'on_hold' | 'plan_to_read' | 'dropped' | 'completed' | 're_reading' | 'none' }
// favorite
{ isFavorite: boolean }
```

### 4.4 Response (Success)

```json
{ "data": { "chapterNumber": "52", "chapterReleaseId": "uuid", "lastPageRead": 8 } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 401 | UNAUTHORIZED | a guest attempting any endpoint in this spec |

## 5. Acceptance Criteria

- [ ] Guest → 401 on every endpoint
- [ ] Opt-in disabled → progress isn't saved
- [ ] Reading Chapter 7 via Team A (en) → `continue-reading` reflects it even without ever opening Team B's (es) release of the same chapter
- [ ] Recording progress twice on the same `chapterId` (different releases) → the second overwrites, `chapterReleaseId` updated
- [ ] `GET /reading-history` ordered by `updatedAt DESC`
- [ ] `continue-reading` with no history → the first published chapter
- [ ] `continue-reading` with an incomplete last chapter → `chapterReleaseId`+`lastPageRead`
- [ ] `continue-reading` with a complete last chapter → only the next `chapterNumber`
- [ ] `PUT /library` status='none' + `isFavorite=true` → row stays
- [ ] `PUT /library` status='none' + `isFavorite=false` → row deleted
- [ ] `PUT /favorite` independent of `status` and vice versa
- [ ] `GET /library?status=reading` filters correctly
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — upsert by canonical chapterId against the test database
- [ ] E2E test for endpoint (if applicable) — reading via 2 different releases of the same chapter, confirming a single history entry

## 6. Implementation Notes

- Schema already defined in SPEC-15 (`reading_history` with `chapterId`+`chapterReleaseId`, `library_entries`)
- The `chapterReleaseId → chapterId` resolution is a simple query (`chapter_releases.chapterId`), done in the use case before the upsert — never trust a `chapterId` coming directly from the client
