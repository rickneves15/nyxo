# SPEC-39: WorkflowDefinition CRUD (backend)

**Status:** Ready
**Context:** `production`
**Related ClickUp task:** https://app.clickup.com/t/868k851md
**Related docs:** `docs/domain-model.md` §4

---

## 1. Context

Lets teams create custom workflows beyond the default seeded at team creation ([36] COL-001), with the invariant of exactly one QA stage.

## 2. Out of Scope

- `ChapterRelease` creation itself (SPEC-40)
- Stage transition / advance-stage (SPEC-43/45)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a team_admin defines a workflow with 5 stages, one of them isQaStage=true
When POST /v1/teams/:teamId/workflows
Then the workflow is created and becomes available for new releases by the team
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| No QA stage | no `isQaStage=true` | creation | 422 "Workflow must have exactly one QA stage" |
| 2 QA stages | two `isQaStage=true` | creation | 422 |
| Non-sequential `order` | `[1,3,4]` | creation | 422 |
| Deleting one in use | a non-archived release references the workflow | `DELETE` | 409 |

### 3.3 Edge Cases

- Minimum 2 stages per workflow
- `order` must be sequential and unique, with no gaps or repeats
- A newly created team already has a default workflow (a regression to verify from [36] COL-001)

## 4. Contract

### 4.1 Endpoint / Event

```
GET /v1/teams/:teamId/workflows
POST /v1/teams/:teamId/workflows
PATCH /v1/workflows/:id
DELETE /v1/workflows/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| team_admin | ✅ everything |
| other members | ❌ |

### 4.3 Request

```typescript
{
  name: string  // 1-100 chars
  stages: Array<{
    name: string        // 1-50 chars
    order: number        // sequential, starts at 1
    requiredRole?: 'translator' | 'cleaner' | 'typesetter' | 'qa' | 'redrawer'
    isQaStage: boolean
  }>
}
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "name": "...", "stages": [{ "order": 1, "name": "Translation" }] } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 422 | VALIDATION_ERROR | zero or 2+ QA stages, non-sequential/duplicate `order`, < 2 stages |
| 409 | CONFLICT | deleting a workflow in use |

## 5. Acceptance Criteria

- [ ] Workflow with no QA stage → 422 with a specific message
- [ ] Workflow with 2+ QA stages → 422
- [ ] Non-sequential or duplicate `order` → 422
- [ ] Only `team_admin` can create/edit/delete
- [ ] Deleting a workflow in use by a non-archived release → 409
- [ ] `GET` returns stages ordered by `order`
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — invariant validation against the test database
- [ ] E2E test for endpoint (if applicable) — full CRUD via supertest

## 6. Implementation Notes

- Validation of the invariants (exactly 1 QA stage, sequential `order`) should live in the domain service, not just in the Zod DTO — a business rule, not just a format check
- Table schema already defined in SPEC-14 (`workflow_definitions`, `workflow_stages`)
