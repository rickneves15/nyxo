# SPEC-49: Release discovery endpoint (backend)

**Status:** Ready
**Context:** `reading`
**Related ClickUp task:** https://app.clickup.com/t/868k85ftn
**Related docs:** `docs/prd.md` §9.2, `docs/decisions-log.md` #0011

---

## 1. Context

An endpoint that lists, for a canonical chapter, every published release available — grouped by language and then by team (MangaDex's model).

## 2. Out of Scope

- The reader core (the pages themselves, SPEC-50)
- Reading history / library (SPEC-51)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a canonical chapter with published releases from 3 teams in 2 languages
When GET /v1/series/:serieId/chapters/:chapterNumber/releases
Then the response groups by language, each with its team list ordered by publishedAt DESC
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| No published release | the chapter exists but no release is live/public | request | `releases: {}` |
| Nonexistent chapter | `chapterNumber` doesn't exist in the series | request | 404 |
| Invalid `serieId` | malformed or nonexistent UUID | request | 404 |

### 3.3 Edge Cases

- Strict filter: only `Publication.status='live'` AND `visibility='public'` — private releases never show up here, not even for members of the owning team (internal use uses `GET /v1/teams/:teamId/releases` from SPEC-40)
- The response is cacheable — invalidated on `publishing.release.published`/`unpublished` events

## 4. Contract

### 4.1 Endpoint / Event

```
GET /v1/series/:serieId/chapters/:chapterNumber/releases
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | ✅ (public) |

### 4.3 Request

_No body — path params `serieId` (UUID), `chapterNumber` (string)._

### 4.4 Response (Success)

```json
{
  "data": {
    "chapterNumber": "51",
    "releases": {
      "en": [{ "chapterReleaseId": "uuid", "teamId": "uuid", "teamName": "Team A", "teamAvatarUrl": "...", "publishedAt": "..." }],
      "es": [{ "chapterReleaseId": "uuid", "teamName": "Team C", "publishedAt": "..." }]
    }
  }
}
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 404 | NOT_FOUND | nonexistent `serieId` or `chapterNumber` |

## 5. Acceptance Criteria

- [ ] Chapter with no published release → `releases: {}`
- [ ] Multiple teams, same language → array ordered by `publishedAt DESC`
- [ ] `private`/`unpublished` release → never appears
- [ ] Nonexistent `chapterNumber` → 404
- [ ] Nonexistent/invalid `serieId` → 404
- [ ] Cacheable response, invalidated on publish/unpublish events
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — aggregation by language/team against the test database
- [ ] E2E test for endpoint (if applicable) — multiple releases via supertest

## 6. Implementation Notes

- Fixed in decision 0011: `:serieId` (UUID), `/chapters/` plural — `Serie` has no `slug` field
- Cache invalidated via the same domain events consumed by the webhook worker (SPEC-48) — not a second event source
