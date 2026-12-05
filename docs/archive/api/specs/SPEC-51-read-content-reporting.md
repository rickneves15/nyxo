# SPEC-52: Content reporting (backend)

**Status:** Ready
**Context:** `reading` + moderation
**Related ClickUp task:** https://app.clickup.com/t/868k85fu7
**Related docs:** `docs/prd.md` §4.9

---

## 1. Context

Lets registered users report a release, feeding the moderation queue.

## 2. Out of Scope

- Delete/restore itself (SPEC-47) — `takedown` only reuses that flow
- Scanlator/team/series approval (out of scope for this queue)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a registered user finds inappropriate content
When POST /releases/:id/reports with a valid reason
Then the report enters the moderation queue as 'pending'
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Guest reports | not authenticated | `POST /reports` | 401 |
| Duplicate report | the same `(userId, chapterReleaseId)` already reported | new report | 409 |
| `reason='other'` with no detail | `details` missing | report | 422 |

### 3.3 Edge Cases

- The admin's `takedown` action fires the **same** `DELETE` flow as SPEC-47 (soft delete, 24h undo) — not a parallel deletion flow
- `community_moderator` can view and act on the queue, but can't approve scanlators/teams/series (outside this permission's scope)
- A resolved report leaves the pending queue but keeps its history (never deleted)

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/releases/:id/reports
GET /v1/admin/reports
PATCH /v1/admin/reports/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| registered user | ✅ `POST` |
| platform_admin, community_moderator | ✅ `GET`/`PATCH` |
| guest | ❌ |

### 4.3 Request

```typescript
// POST
{ reason: 'inappropriate_content' | 'copyright' | 'quality' | 'other', details?: string }  // details required if 'other', max 500
// PATCH admin
{ action: 'dismiss' | 'warning' | 'suspension' | 'ban' | 'takedown' }
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "status": "pending" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 401 | UNAUTHORIZED | a guest reporting |
| 409 | CONFLICT | a duplicate report from the same user on the same release |
| 422 | VALIDATION_ERROR | `reason='other'` with no `details` |

## 5. Acceptance Criteria

- [ ] Guest → 401
- [ ] Duplicate report → 409
- [ ] `reason='other'` with no `details` → 422
- [ ] The report shows up in `GET /admin/reports?status=pending`
- [ ] `takedown` → triggers the same delete flow as SPEC-47
- [ ] `community_moderator` can view/act on the queue, with no access to scanlator/team/series approvals
- [ ] Resolved → leaves the pending queue, history kept
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — full flow against the test database
- [ ] E2E test for endpoint (if applicable) — report → takedown → confirm the release went through delete

## 6. Implementation Notes

- The `content_reports` schema is already defined in SPEC-15, with `chapterReleaseId` (fixed in that spec — not `chapterId`)
- Reuses the `DeleteReleaseUseCase` from SPEC-47 for the `takedown` action — don't duplicate the soft-delete logic here
