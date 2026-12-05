# SPEC-35: Team creation and approval — backend

**Status:** Ready
**Context:** `collaboration`
**Related ClickUp task:** https://app.clickup.com/t/868jjtcfp
**Related docs:** `docs/domain-model.md` §5

---

## 1. Context

`Team` creation flow: submission by a scanlator, approval by `platform_admin`, automatic creation of the initial `team_admin`.

## 2. Out of Scope

- Invitations/members/`SerieScopedRole` (SPEC-36)
- Partnerships (SPEC-37)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a scanlator with no pending request
When they submit a unique team name and the admin approves it
Then a Team is created with a unique slug, the requester becomes team_admin, and receives a confirmation email
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Existing pending request | the scanlator already has one `pending` | new submission | 409 |
| Duplicate name | `teamName` already used (case-insensitive) | submission | 409 "Team name already in use" |
| Rejection with no reason | admin rejects without `reason` | `PATCH` | 422 |

### 3.3 Edge Cases

- Slug auto-generated from the name (`generateSlug`, see SPEC-09), with an incremental numeric suffix on collision (`-2`, `-3`...)
- The unique `teamName` check is case-insensitive — "Team Scans" and "team scans" collide
- Resubmission before 7 days from `canResubmitAt` → blocked

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/team-requests
GET /v1/team-requests/mine
GET /v1/teams/:teamId
GET /v1/teams/:teamId/members
PATCH /v1/teams/:teamId
GET /v1/admin/team-requests
PATCH /v1/admin/team-requests/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| scanlator | ✅ `POST`/`GET mine` |
| guest/reader | ✅ `GET /teams/:id` (public profile) |
| team_admin | ✅ `PATCH /teams/:id` (own team) |
| platform_admin | ✅ approval queue |

### 4.3 Request

```typescript
// POST
{ teamName: string, description?: string }  // teamName: 3-60 chars
// PATCH admin
{ decision: 'approved' | 'rejected', reason?: string }
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "status": "pending" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 409 | CONFLICT | pending request already exists, or a duplicate name |
| 422 | VALIDATION_ERROR | `teamName` < 3 chars, or missing `reason` on rejection |

## 5. Acceptance Criteria

- [ ] Existing pending request → 409 on new submission
- [ ] `teamName` < 3 chars → 422
- [ ] Duplicate name (case-insensitive) → 409
- [ ] Unique slug auto-generated, with a suffix on collision
- [ ] Approval → `Team` created, requester becomes `team_admin`, email sent
- [ ] Rejection with no `reason` → 422
- [ ] Resubmission before 7 days → 422 with `canResubmitAt`
- [ ] `GET /teams/:id` accessible with no authentication
- [ ] `PATCH /teams/:id` only by that team's `team_admin`
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — full flow against the test database
- [ ] E2E test for endpoint (if applicable) — submit → approval → confirm membership created

## 6. Implementation Notes

- Same `pending/approved/rejected` + `canResubmitAt`/`reviewReason` pattern as SPEC-25/SPEC-32
- `generateSlug` reused from SPEC-09 (Core Shared Kernel) — don't reimplement it here
