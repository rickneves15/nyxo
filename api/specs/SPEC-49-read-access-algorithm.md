# SPEC-50: Reader access algorithm (backend)

**Status:** Ready
**Context:** `reading`
**Related ClickUp task:** https://app.clickup.com/t/868k85ftw
**Related docs:** `docs/prd.md` §12.1

---

## 1. Context

A reusable guard that decides whether a request can read a `ChapterRelease`'s content, following exactly the algorithm documented in `docs/prd.md` §12.1 — used by SPEC-49/52 and by the page-reading endpoint itself.

## 2. Out of Scope

- The discovery endpoint (SPEC-49)
- The pages/images themselves (assets already exist, see SPEC-42) — only the access gate here

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a public, live release
When GET /v1/chapter/:chapterReleaseId by a guest
Then it returns 200 with metadata + assets
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Private release, guest | `visibility='private'`, `userId=null` | request | 404 (never 403) |
| Private release, non-member | logged-in user with no relation to the team | request | 404 |
| Not published | `Publication.status != 'live'` | request, even by a member | 404 |
| Nonexistent ID | `chapterReleaseId` doesn't exist | request | 404 |

### 3.3 Edge Cases

- **Never return 403** for any denial case — always 404, indistinguishable from "doesn't exist" (avoids leaking that the resource exists but is blocked)
- `platform_admin` always has access, even with no relation to the team
- A private URL shared externally → 404 for everyone except members of the owning team

## 4. Contract

### 4.1 Endpoint / Event

```
GET /v1/chapter/:chapterReleaseId
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest/reader | ✅ if `visibility='public'` and `status='live'` |
| member of the owning team | ✅ even if `private` |
| platform_admin | ✅ always |
| everyone else | ❌ (404) |

### 4.3 Request

_No body — `chapterReleaseId` via path param, `userId` from the token (optional — guest allowed)._

### 4.4 Response (Success)

```json
{ "data": { "chapterReleaseId": "uuid", "readingLayout": "pages", "isFullColor": false, "totalPages": 20 } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 404 | NOT_FOUND | any access denial (private with no permission, not published, nonexistent) |

## 5. Acceptance Criteria

- [ ] Public release, guest → 200
- [ ] Public release, logged in with no relation → 200
- [ ] Private release, guest → 404
- [ ] Private release, non-member → 404
- [ ] Private release, team member → 200
- [ ] Private release, platform_admin → 200
- [ ] `Publication.status != 'live'` → 404 even for members
- [ ] Nonexistent ID → 404
- [ ] No denial case returns 403
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — full combination matrix against the test database
- [ ] E2E test for endpoint (if applicable) — private release accessed by a guest/member/admin via supertest

## 6. Implementation Notes

- Implemented as a reusable `ReaderAccessGuard` (a NestJS guard), not a standalone function — consumed equally by this endpoint and by SPEC-42 (pages)
- `readingLayout`/`isFullColor` resolved with the same override logic: `chapterRelease.readingLayoutOverride ?? serie.readingLayout`
