# SPEC-36: Invitations, members, and serie-scoped roles — backend

**Status:** Ready
**Context:** `collaboration`
**Related ClickUp task:** https://app.clickup.com/t/868jjtcfv
**Related docs:** `docs/domain-model.md` §5

---

## 1. Context

Member invitations by email, `teamRole` management, `SerieScopedRole` assignment/revocation, and member removal with proper cleanup of associated tasks/roles.

## 2. Out of Scope

- Team creation (SPEC-35)
- Partnerships (SPEC-37)
- `ProjectLeaderAssignment` (not explicitly covered by this task — treat it as a natural extension of the same `SerieScopedRole` pattern if needed later)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a team_admin invites an existing scanlator by email
When the scanlator opens the link and accepts
Then a TeamMembership is created with teamRole='member', and they receive a welcome email
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Inviting a reader (non-scanlator) | email belongs to `userType='reader'` | `POST /invitations` | 422 "user must complete the scanlator application" |
| Expired invitation | `expiresAt` in the past | `/accept` | 410 |
| Removing the only team_admin | team with 1 team_admin | `DELETE /members/:id` for that admin | 422 "designate another admin before leaving" |
| Duplicate role | `(teamId, userId, serieId, role)` already exists | new `POST /roles` | 409 |

### 3.3 Edge Cases

- Removing a member: active tasks (`status NOT IN ('done','cancelled')`) where they're an assignee → removed from the `assignees` array; if it becomes empty, notifies the series' `project_leader`/`team_admin`
- Removing a member also deletes all of their `SerieScopedRole`s on that team (cleanup cascade)
- A user can hold `translator` AND `typesetter` on the same series — 2 distinct rows, not a conflict

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/teams/:teamId/invitations
DELETE /v1/teams/:teamId/invitations/:inviteId
PATCH /v1/teams/:teamId/members/:userId
DELETE /v1/teams/:teamId/members/:userId
POST /v1/teams/:teamId/series/:serieId/roles
DELETE /v1/teams/:teamId/series/:serieId/roles/:userId/:role
GET /v1/invitations/:token
POST /v1/invitations/:token/accept
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| team_admin | ✅ invite/remove member, change teamRole |
| project_leader or team_admin | ✅ assign/revoke `SerieScopedRole` |
| invitee (via token) | ✅ view/accept invitation |

### 4.3 Request

```typescript
// POST invitations
{ email: string }
// POST roles
{ userId: string, role: 'translator' | 'cleaner' | 'typesetter' | 'qa' | 'redrawer' }
```

### 4.4 Response (Success)

```json
{ "data": { "invitationId": "uuid", "status": "pending" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 410 | GONE | expired invitation |
| 422 | VALIDATION_ERROR | reader invited, or removal of the only team_admin |
| 409 | CONFLICT | duplicate role |

## 5. Acceptance Criteria

- [ ] Inviting a reader → clear 422
- [ ] Invitation expires in exactly 7 days
- [ ] Accepting an invitation → `TeamMembership` with `teamRole='member'`
- [ ] Removing a member → active tasks unassigned, `SerieScopedRole`s deleted
- [ ] Removing the only `team_admin` → 422, invariant protected
- [ ] Translator + typesetter on the same series → both created (2 rows)
- [ ] Duplicate role → 409
- [ ] Revoking a role that leaves a task with no assignee → notification fired
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — removal cascade against the test database
- [ ] E2E test for endpoint (if applicable) — invite → accept → role assignment → removal

## 6. Implementation Notes

- Reuses `IEmailService` (SPEC-18) for invitation/welcome/no-assignee-task notifications
- Task/role cleanup on removal must run in the same transaction as the `TeamMembership` update — avoid an inconsistent state if a step fails partway through
