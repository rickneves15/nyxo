# SPEC-30: Serie CRUD (catalog admin)

**Status:** Ready
**Context:** `catalog`
**Related ClickUp task:** https://app.clickup.com/t/868jjpcaa
**Related docs:** `docs/domain-model.md` §3 (Catalog Context)

---

## 1. Context

CRUD for the canonical `Serie` entity — creation, update, and search, restricted to `platform_admin` for creation/`isPublic` changes; scanlators can view but not create.

## 2. Out of Scope

- Chapter CRUD (SPEC-31)
- Metadata correction flow (SPEC-32) — a separate request/approval process, not direct editing
- `SerieRelationship` management (part of a different endpoint, out of scope here)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a platform_admin creates a Serie with all required fields
When POST /v1/series
Then the Serie is created with isPublic=false by default, and search_vector is already populated by the FTS trigger
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Non-admin trying to create | `userType = scanlator` | `POST /series` | 403 |
| Missing `readingLayout` | field not sent | `POST /series` | 422 (required field) |
| Search with no results | search term with no match | `GET /series?search=xyz123` | 200, empty array (not 404) |

### 3.3 Edge Cases

- Only `platform_admin` can flip `isPublic` from `false` to `true` — no other role, not even the creator, can do this on their own
- `GET /series` (public listing) only returns `isPublic=true` for guests/readers; `platform_admin` sees everything, including drafts
- Search uses `plainto_tsquery('english', ...)` against `search_vector` — ordering by relevance (`ts_rank`), not by creation date

## 4. Contract

### 4.1 Endpoint / Event

```
POST   /v1/series
GET    /v1/series
GET    /v1/series/:id
PATCH  /v1/series/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest/reader | ✅ `GET` (only `isPublic=true`) |
| scanlator | ✅ `GET` (same as reader) |
| platform_admin | ✅ all |

### 4.3 Request

```typescript
// POST / PATCH
{
  title: string
  alternativeTitles?: string[]
  author: string
  artist?: string
  publisher?: string
  status: 'ongoing' | 'completed' | 'hiatus' | 'cancelled'
  demographics?: 'shounen' | 'shoujo' | 'seinen' | 'josei' | 'kodomomuke'
  genres?: string[]
  synopsis?: string
  coverImageUrl?: string
  readingLayout: 'pages' | 'long_strip' | 'western'
  isFullColor?: boolean
  isPublic?: boolean  // platform_admin only
}
```

### 4.4 Response (Success)

```json
{ "data": { "serie": { "id": "uuid", "title": "...", "isPublic": false, "...": "..." } } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 403 | FORBIDDEN | non-admin trying to create/change `isPublic` |
| 422 | VALIDATION_ERROR | missing required field |
| 404 | SERIE_NOT_FOUND | nonexistent ID |

## 5. Acceptance Criteria

- [ ] `POST /series` by an admin → 201, `isPublic=false` by default
- [ ] `POST /series` by a scanlator → 403
- [ ] `PATCH .../isPublic=true` by non-admin → 403 (silently ignores the field, or explicit error — pick one and document it)
- [ ] `GET /series` for a guest → only `isPublic=true`
- [ ] `GET /series` for an admin → everything, including drafts
- [ ] `GET /series?search=...` → results ordered by relevance
- [ ] Missing `readingLayout` → 422
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — creation + FTS search against the test database
- [ ] E2E test for endpoint (if applicable) — create as admin, list as guest, confirm invisible until `isPublic=true`

## 6. Implementation Notes

- Module structure: `domains/catalog/{enterprise,application,infra,presentation}`
- Search pagination follows the standard cursor pattern (`core/types/pagination.ts`, SPEC-08)
