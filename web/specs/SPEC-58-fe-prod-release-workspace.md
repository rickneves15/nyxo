# SPEC-58: Release Workspace (Tasks + QA Review tabs)

**Status:** Ready
**Route group:** `(production)`
**Related ClickUp task:** https://app.clickup.com/t/868k8m0bw
**Related docs:** —

---

## 1. Context

The detail page for a `ChapterRelease`: a header with status, Tasks and QA Review tabs. The Assets tab lives in SPEC-59.

## 2. Out of Scope

- Asset Grid (SPEC-59)
- Publish page (SPEC-60)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a release in the QA stage
When a user with the qa role fills out the review form and approves
Then the release changes to 'approved' in the UI with no reload, and the Publish tab becomes available
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Rejection with fewer than 20 characters | short comment | submit | blocked, with a visible counter |
| User with no QA permission | different role | QA Review tab | read-only history |

### 3.3 Edge Cases

- The header shows a correction indicator (`correction #N`) when applicable, with no v1/v2/v3 versioning
- Switching tabs with an unsaved form → confirmation before discarding

## 4. Contract

### 4.1 Route

```
/releases/[releaseId]
```

### 4.2 API Dependencies

```
GET /v1/releases/:id
POST /v1/releases/:releaseId/tasks
PATCH /v1/tasks/:id/assign
POST /v1/releases/:id/qa-review
GET (qa-review history, via release detail)
```

### 4.3 Props / Params

_`releaseId` (UUID)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Tasks Tab | active tab | list by stage + creation |
| QA Form | current stage is QA + allowed role | review form |
| QA Read-only | outside the QA stage, or no permission | history only |

## 5. Acceptance Criteria

- [ ] Header shows status and the correction indicator correctly
- [ ] The QA form only appears when it's actually the QA stage
- [ ] Rejection blocked with fewer than 20 characters, visible counter
- [ ] Approve → status changes in the UI with no reload, unlocks Publish
- [ ] Reject → reopened tasks show a visual indicator
- [ ] Creating a task with overlapping pages → inline warning
- [ ] No QA permission → no form, history only
- [ ] Switching tabs with an unsaved form → confirmation
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- Consumes realtime events from SPEC-54 (`task:updated`, `release:approved/rejected`) to reflect changes with no reload
