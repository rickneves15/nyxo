# SPEC-41: Task creation, assignment, and completion (backend)

**Status:** Ready
**Context:** `production`
**Related ClickUp task:** https://app.clickup.com/t/868k851mz
**Related docs:** `docs/domain-model.md` §4.2, `docs/decisions-log.md` #0001

---

## 1. Context

Tasks within a `ChapterRelease`: creation per stage, assignment (multiple assignees, page-level granularity), and completion — including the side effect of setting `currentWorkflowStageId` on the first assignment (decision 0001).

## 2. Out of Scope

- Explicit `advance-stage` (SPEC-43)
- Asset upload itself (SPEC-42)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a ChapterRelease with status 'draft'
When a task is created and assigned to a translator
Then release.status becomes 'in_progress' and currentWorkflowStageId is set to the task's stage
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Completing without being an assignee | user is neither an assignee nor team_admin | `PATCH /complete` | 403 |
| Deleting a started task | task with progress | `DELETE` | 409 |
| Stage from another workflow | `workflowStageId` doesn't belong to the release's `workflowDefinitionId` | creation | 422 |

### 3.3 Edge Cases

- `startPage`/`endPage` allow multiple tasks of the same `type` covering different pages (e.g., Translator A pages 1-10, Translator B pages 11-20) — non-overlapping
- Assigning a second task on the same stage doesn't change `currentWorkflowStageId` again (already set by the first)
- Completing a task NEVER advances `currentWorkflowStageId` by itself — that's a separate, explicit action (SPEC-43)

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/releases/:releaseId/tasks
GET /v1/releases/:releaseId/tasks
PATCH /v1/tasks/:id/assign
PATCH /v1/tasks/:id/complete
DELETE /v1/tasks/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| project_leader or team_admin | ✅ create/assign/delete |
| assignee or team_admin | ✅ complete |

### 4.3 Request

```typescript
{
  workflowStageId: string
  type: 'translation' | 'cleaning' | 'typesetting' | 'redraw' | 'qa'
  assignees?: string[]
  startPage?: number
  endPage?: number
  priority?: 'low' | 'normal' | 'high'
}
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "status": "pending" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 403 | FORBIDDEN | completing without being an assignee/team_admin |
| 409 | CONFLICT | deleting an already-started task |
| 422 | VALIDATION_ERROR | stage doesn't belong to the release's workflow |

## 5. Acceptance Criteria

- [ ] Task with no assignees → status `pending`, release doesn't advance
- [ ] First assignment with a `draft` release → `in_progress` + `currentWorkflowStageId` set
- [ ] Second assignment, same stage → `currentWorkflowStageId` unchanged
- [ ] Tasks of the same `type`, non-overlapping pages → both valid
- [ ] Completing with no permission → 403
- [ ] Completing → `task:updated` event emitted in the `release:{id}` room
- [ ] Deleting a started task → 409
- [ ] `workflowStageId` from another workflow → 422
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — `currentWorkflowStageId` side effect against the test database
- [ ] E2E test for endpoint (if applicable) — creation → assignment → completion via supertest

## 6. Implementation Notes

- Emitting the `task:updated` event reuses the WebSocket gateway from SPEC-45 — this spec only fires the event, the room infrastructure is defined there
- Schema already defined in SPEC-14 (`tasks`)
