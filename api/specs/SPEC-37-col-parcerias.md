# SPEC-37: Partnership system (V1) — backend

**Status:** Ready
**Context:** `collaboration`
**Related ClickUp task:** https://app.clickup.com/t/868jjtcg8
**Related docs:** `docs/domain-model.md` §5.5

---

## 1. Context

Per-Serie partnerships between teams: propose → accept/decline → revoke, with read-only cross-team access control for in-progress releases, applicable from the acceptance date forward.

## 2. Out of Scope

- Invitations/members (SPEC-36)
- Co-publishing under multiple team names (out of V1 — see `docs/prd.md` Non-Goals)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given Team A proposes a partnership to Team B on a Serie, and Team B accepts
When Team A accesses a ChapterRelease of Team B's created AFTER the acceptance
Then access is granted, read-only
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Proposing to oneself | `receivingTeamId === teamId` | `POST /partnerships` | 422 |
| Duplicate partnership | one already pending/active on that Serie (either direction) | new proposal | 409 |
| Release predating acceptance | `chapterRelease.createdAt < partnership.acceptedAt` | partner access | 404 (never visible) |
| Re-invite too soon | declined < 14 days ago / revoked < 7 days ago | new proposal | 422 with `canReinviteAt` |

### 3.3 Edge Cases

- Draft releases are never visible to partners, regardless of date — only releases with at least 1 task started (status ≠ `draft`)
- Revocation must take effect within ~30s at most (no long-lived authorization cache)
- Limits: max 5 active partnerships per team per series, max 10 pending outbound proposals per team

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/teams/:teamId/partnerships
PATCH /v1/teams/:teamId/partnerships/:id
GET /v1/teams/:teamId/partnerships
GET /v1/partnerships/check?teamId=&serieId=
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| team_admin | ✅ propose/accept/decline/revoke (own team) |

### 4.3 Request

```typescript
// POST
{ receivingTeamId: string, serieId: string, message?: string }
// PATCH
{ action: 'accept' | 'decline' | 'revoke' }
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "status": "pending" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 422 | VALIDATION_ERROR | proposal to oneself, or re-invite before the cooldown |
| 409 | CONFLICT | duplicate partnership |

## 5. Acceptance Criteria

- [ ] Proposing to oneself → 422
- [ ] Duplicate partnership (either direction) → 409
- [ ] Acceptance → cross-team access active immediately, `acceptedAt` recorded
- [ ] Release predating acceptance → never visible to the partner
- [ ] Release after acceptance → visible, read-only
- [ ] Draft never visible, even with an active partnership
- [ ] Revocation → access removed within 30s
- [ ] Re-invite before the cooldown (14d decline / 7d revoke) → 422 with the date
- [ ] Limits of 5 active partnerships / 10 pending proposals enforced
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — access check with real dates against the test database
- [ ] E2E test for endpoint (if applicable) — proposal → acceptance → cross-team access → revocation → access denied

## 6. Implementation Notes

- The partnership-check middleware/guard is injected into the Production module (consumed by Phase 5, [40]+) — implement it here as a reusable service (`PartnershipAccessService`), don't duplicate the check logic in every production endpoint
- `GET /partnerships/check` exists specifically for this middleware to query — it isn't exposed as a general-purpose frontend endpoint
