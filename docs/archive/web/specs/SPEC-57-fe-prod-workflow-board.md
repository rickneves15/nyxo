# SPEC-57: Workflow Board (Kanban + realtime + presence)

**Status:** Ready
**Route group:** `(production)`
**Related ClickUp task:** https://app.clickup.com/t/868k8m0bu
**Related docs:** —

---

## 1. Context

A per-team Kanban board: dynamic columns (stages from the `WorkflowDefinition`), cards are `ChapterRelease`s, with drag-and-drop, live presence, and creation of new releases.

## 2. Out of Scope

- Release detail (SPEC-58)
- Advance-stage/QA backend (SPEC-43)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a board with columns generated from the active WorkflowDefinition
When a card is dragged to the next column
Then PATCH /releases/:id/advance-stage is called, and other users see the card move in real time
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Drag with no permission | user without the stage's `requiredRole` | drops the card | reverts visually, error toast |
| Drag skipping a stage | destination isn't the next one by `order` | drops the card | blocked in the UI, no round-trip |
| Duplicate chapter+language | the team already produces this chapter/language | "+ New Release" | inline 409 error |

### 3.3 Edge Cases

- Presence avatars appear/disappear in real time via `presence:update`
- A card in the QA stage opens the QA Review flow (SPEC-58) when clicked

## 4. Contract

### 4.1 Route

```
/teams/[teamId]/releases
```

### 4.2 API Dependencies

```
GET /v1/teams/:teamId/workflows
GET /v1/teams/:teamId/releases
POST /v1/teams/:teamId/releases
PATCH /v1/releases/:id/advance-stage
WebSocket: task:updated, stage:advanced, release:approved/rejected, presence:update
```

### 4.3 Props / Params

_`teamId` (UUID)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Board Empty | team with no releases | empty state + CTA |
| Board Populated | releases loaded | columns with cards |
| Dragging | drag in progress | visual preview |
| Drag Blocked | invalid destination | reverts, tooltip |
| New Release Modal | click "+ New Release" | form |

## 5. Acceptance Criteria

- [ ] Columns generated dynamically in the `WorkflowDefinition`'s correct order
- [ ] Drag skipping a stage → blocked in the UI, no backend call
- [ ] Drag with no permission → reverts + error toast
- [ ] Another user's `stage:advanced` → animates with no reload
- [ ] Presence avatars correct in real time
- [ ] Duplicate "+ New Release" → clear inline error
- [ ] Card in the QA stage → opens the QA Review flow
- [ ] Empty board → empty state with a CTA
- [ ] Responsive: works at 375px viewport (columns become horizontal scroll)
- [ ] Keyboard accessible (drag has a keyboard/menu alternative)
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- Drag-and-drop via `@dnd-kit` (or an equally accessible equivalent)
- Consumes `useReleaseRoom`/`useSocket` from SPEC-54 for live events
