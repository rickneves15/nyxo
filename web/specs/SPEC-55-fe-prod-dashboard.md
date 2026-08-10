# SPEC-55: Dashboard — My Tasks + Team Activity

**Status:** Ready
**Route group:** `(production)`
**Related ClickUp task:** https://app.clickup.com/t/868k8m0bm
**Related docs:** —

---

## 1. Context

The Production Workspace's landing screen: the user's tasks across all teams, and live recent activity.

## 2. Out of Scope

- The full task list with filters/completion (SPEC-56)
- The SocketProvider itself (SPEC-54)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a scanlator with assigned tasks in 2 teams
When they visit /dashboard
Then they see "My Tasks" combining both teams, ordered by due date, and "Team Activity" updating live
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| No assigned tasks | no active task | dashboard loads | empty state with a "contact your project leader" CTA |

### 3.3 Edge Cases

- Tasks with no `dueDate` go to the end of the list, not the start
- A new activity event appears at the top with an animation, without reordering the ones already shown

## 4. Contract

### 4.1 Route

```
/dashboard
```

### 4.2 API Dependencies

```
GET /v1/tasks/me
WebSocket: task:updated, stage:advanced, release:approved (via SPEC-54)
```

### 4.3 Props / Params

_N/A_

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Loading | initial load | skeleton |
| Empty | no assigned tasks | CTA |
| Populated | tasks loaded | list + activity widget |

## 5. Acceptance Criteria

- [ ] "My Tasks" combines all of the user's teams
- [ ] Ordered by `dueDate` ascending, with no-deadline items at the end
- [ ] Colored priority badge
- [ ] Empty state with a CTA, not an unexplained empty list
- [ ] Activity updates in real time with no refetch
- [ ] Clicking a task → navigates to `/tasks` with that task highlighted
- [ ] Activity widget capped at ~20 items
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- Consumes `useSocket`/`useReleaseRoom` from SPEC-54 for the activity events
- `features/production/hooks/useMyTasks.ts` via React Query
