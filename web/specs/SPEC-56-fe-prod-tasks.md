# SPEC-56: Tasks page + TaskCompletionModal

**Status:** Ready
**Route group:** `(production)`
**Related ClickUp task:** https://app.clickup.com/t/868k8m0br
**Related docs:** —

---

## 1. Context

The full "my tasks" list with filters and a single-modal completion flow, per `prd-web.md` §4.2.

## 2. Out of Scope

- The dashboard (SPEC-55)
- The asset upload itself (SPEC-59) — the modal only references the component

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a 'typeset'-type task assigned to the user
When they open the modal, upload the asset, and confirm
Then PATCH /tasks/:id/complete is called, the modal closes, and the next task is automatically shown
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Task requires an asset with none uploaded | type `typeset`/`cleaned`/etc. | attempts to complete | button disabled with a tooltip |
| No more tasks | last one completed | modal closes | empty state |

### 3.3 Edge Cases

- Team/status/priority filters are combinable (AND)
- Completing successfully automatically advances to the next one, without closing/reopening the list

## 4. Contract

### 4.1 Route

```
/tasks
```

### 4.2 API Dependencies

```
GET /v1/tasks/me
PATCH /v1/tasks/:id/start
PATCH /v1/tasks/:id/complete
PATCH /v1/tasks/:id/cancel
```

### 4.3 Props / Params

_N/A — filters via query string (`?team=&status=&priority=`)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| List | loading | filtered tasks |
| Modal Open | click on "Mark as complete" | completion form |
| Modal Blocked | type requires an asset with none uploaded | disabled button |
| Empty | no more tasks | final message |

## 5. Acceptance Criteria

- [ ] Combinable filters (team, status, priority)
- [ ] A task with no `assignees` doesn't appear in "My Tasks"
- [ ] Completing a type that requires an asset with none uploaded → disabled button with a tooltip
- [ ] Completing successfully → automatically advances to the next one
- [ ] No more tasks → empty state
- [ ] The complete action is only available in the UI for the assignee/team_admin
- [ ] Cancelling a task with progress → confirmation with a warning
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- The modal reuses the upload component from SPEC-59 when the task type requires an asset
- `features/production/hooks/useTasks.ts` + `useCompleteTask.ts`
