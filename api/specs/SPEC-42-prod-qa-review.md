# SPEC-43: QA review flow (backend)

**Status:** Ready
**Context:** `production`
**Related ClickUp task:** https://app.clickup.com/t/868k851nv
**Related docs:** `docs/decisions-log.md` #0001

---

## 1. Context

Explicit stage advancement (including QA) and recording QA review decisions, with comments and per-page annotations.

## 2. Out of Scope

- Task creation (SPEC-41)
- Post-publication correction cycle (SPEC-44)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a release at the QA stage
When POST /qa-review with decision='approved'
Then release.status becomes 'approved', currentWorkflowStageId stays at the QA stage, and release:approved is emitted
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Stage from another workflow | `targetWorkflowStageId` doesn't belong to the release's workflow | `advance-stage` | 422 |
| Skipping a stage | non-sequential advance with no `requiredRole` | `advance-stage` | 422 |
| Published release | attempts to advance | `advance-stage` | 409 |
| QA outside the stage | `qa-review` called while not at the QA stage | `qa-review` | 409 |
| Rejection with no comment | `decision: rejected` with no `comments` | `qa-review` | 422 |

### 3.3 Edge Cases

- `comments` required, minimum 20 characters, only when `decision: rejected`
- Approval does NOT clear `currentWorkflowStageId` — it stays pointing at the QA stage (decision 0001)
- Rejection moves `release.status` back to `in_progress`, reopening production

## 4. Contract

### 4.1 Endpoint / Event

```
PATCH /v1/releases/:id/advance-stage
POST /v1/releases/:id/qa-review
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| project_leader, team_admin, or a member with the stage's `requiredRole` | ✅ `advance-stage` |
| `qa` role, project_leader, or team_admin | ✅ `qa-review` |

### 4.3 Request

```typescript
// advance-stage
{ targetWorkflowStageId: string }
// qa-review
{
  decision: 'approved' | 'rejected'
  comments?: string  // required, min 20 chars if rejected
  pageAnnotations?: Array<{ pageNumber: number, note: string }>
}
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "status": "in_review", "currentWorkflowStageId": "..." } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 422 | VALIDATION_ERROR | stage from another workflow, skipping a stage without permission, or missing/short `comments` on rejection |
| 409 | CONFLICT | advancing a `published`/`archived` release, or `qa-review` outside the QA stage |

## 5. Acceptance Criteria

- [ ] `advance-stage` to a stage from another workflow → 422
- [ ] `advance-stage` skipping a stage with no `requiredRole` → 422
- [ ] `advance-stage` on a `published` release → 409
- [ ] `qa-review` outside the QA stage → 409
- [ ] Rejection with no `comments` or < 20 chars → 422
- [ ] Approval → `currentWorkflowStageId` stays at the QA stage
- [ ] Approval → `release:approved` event emitted (rooms `release:{id}` and `team:{teamId}`)
- [ ] Rejection → `release:rejected` event with `reason`, status reverts to `in_progress`
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — stage transitions against the test database
- [ ] E2E test for endpoint (if applicable) — advance-stage up to QA → approval/rejection via supertest

## 6. Implementation Notes

- WebSocket events emitted here use the room infrastructure defined in SPEC-45 — this spec only fires them, it doesn't define the gateway
- `workflow_state_history` (SPEC-14) gets a new row on every successful `advance-stage`
