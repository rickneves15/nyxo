# SPEC-31: Chapter CRUD (canonical, catalog admin)

**Status:** Ready
**Context:** `catalog`
**Related ClickUp task:** https://app.clickup.com/t/868jjpcam
**Related docs:** `docs/domain-model.md` §3 (Catalog Context)

---

## 1. Context

CRUD for the canonical `Chapter` entity — the numbered unit that belongs to a `Serie`, on top of which teams later create their own `ChapterRelease` (Production, SPEC-39+). Restricted to `platform_admin`.

## 2. Out of Scope

- `ChapterRelease` (team-specific production) — a different bounded context
- Serie CRUD (SPEC-30) — assumes the `Serie` already exists
- Metadata correction flow (SPEC-32)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given an existing Serie
When a platform_admin creates a Chapter with a unique (serieId, chapterNumber, language)
Then the Chapter is created and immediately available for teams to create a ChapterRelease against it
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Duplicate chapter | `(serieId, chapterNumber, language)` already exists | `POST /chapters` | 409 |
| Nonexistent Serie | invalid `serieId` | `POST /chapters` | 404 `SERIE_NOT_FOUND` |
| Deleting a Chapter with an active release | a team already has a `ChapterRelease` for this chapter | `DELETE /chapters/:id` | 409 (blocked while dependents exist) |

### 3.3 Edge Cases

- `chapterNumber` accepts non-numeric values (`"extra"`, `"omake"`) — in these cases `isSpecial=true` and ordering uses `sortOrder`, not a numeric cast
- Chapter listing for a Serie is always ordered by `chapterNumber` (numeric cast) except specials, which come after regular ones ordered by `sortOrder`
- Deleting a Chapter that has `ChapterRelease`s is blocked (`onDelete: 'restrict'` at the schema level, SPEC-14) — even by an admin, requires removing the releases first

## 4. Contract

### 4.1 Endpoint / Event

```
POST   /v1/series/:serieId/chapters
GET    /v1/series/:serieId/chapters
PATCH  /v1/chapters/:id
DELETE /v1/chapters/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest/reader/scanlator | ✅ `GET` only |
| platform_admin | ✅ all |

### 4.3 Request

```typescript
// POST / PATCH
{
  chapterNumber: string     // "1", "47.5", "extra"
  title?: string
  volumeNumber?: number
  language: string          // ISO 639-1
  pageCount?: number
  publishedDate?: string    // ISO date
  isSpecial?: boolean
  sortOrder?: number        // required if isSpecial=true
}
```

### 4.4 Response (Success)

```json
{ "data": { "chapter": { "id": "uuid", "chapterNumber": "47.5", "...": "..." } } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 409 | CHAPTER_ALREADY_EXISTS | duplicate `(serieId, chapterNumber, language)` |
| 409 | CHAPTER_HAS_RELEASES | delete blocked by dependent `ChapterRelease`s |
| 404 | SERIE_NOT_FOUND | invalid `serieId` |

## 5. Acceptance Criteria

- [ ] `POST /series/:id/chapters` with a valid, unique combination → 201
- [ ] Duplicate `(serieId, chapterNumber, language)` → 409
- [ ] Invalid `serieId` → 404
- [ ] `GET /series/:id/chapters` ordered correctly (numeric, with specials at the end by `sortOrder`)
- [ ] `DELETE` on a chapter with an active `ChapterRelease` → 409, not deleted
- [ ] Non-admin trying to create/edit/delete → 403
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — checks `chapter_releases.chapter_id` (schema from SPEC-14) for the delete-block scenario
- [ ] E2E test for endpoint (if applicable) — create Serie → create Chapter → confirm listing/ordering

## 6. Implementation Notes

- Reuses the `domains/catalog/` module structure from SPEC-30 — same repository/controller, new use cases
- The `isSpecial`/`sortOrder` ordering logic should be encapsulated in a small domain service (`ChapterOrderingService` or equivalent), not scattered inline across use cases
