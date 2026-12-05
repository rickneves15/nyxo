# SPEC-60: Publish page (visibility, schedule, unpublish/delete)

**Status:** Ready
**Route group:** `(production)`
**Related ClickUp task:** https://app.clickup.com/t/868k8n8vn
**Related docs:** `SPEC-46-pub-publish.md`, `SPEC-47-pub-unpublish-delete-restore.md`

---

## 1. Context

The publishing page for an approved release, and post-publication lifecycle actions (unpublish, delete, restore).

## 2. Out of Scope

- Publish/unpublish/delete backend (SPEC-46/47)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given an approved release
When the team_admin chooses public visibility and "Publish now"
Then the release is published immediately after modal confirmation
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Deleting without typing the title | delete modal open | attempts to confirm | button stays disabled |
| Status doesn't allow access | release isn't `approved`/`published` | visits the route | redirect with a toast |

### 3.3 Edge Cases

- Typing the title requires an exact match (case-sensitive, no extra trimming)
- "Publish now" overrides an active schedule, with no need to cancel it first

## 4. Contract

### 4.1 Route

```
/releases/[releaseId]/publish
```

### 4.2 API Dependencies

```
POST /v1/releases/:id/publish
POST /v1/releases/:id/unpublish
DELETE /v1/releases/:id
POST /v1/releases/:id/restore
```

### 4.3 Props / Params

_`releaseId` (UUID)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Publish Form | status `approved` | visibility + scheduling |
| Scheduled | active schedule | countdown + override |
| Published Actions | status `published` | unpublish/delete |
| Delete Confirm | click "Delete" | modal requiring the title typed in |
| Undo Banner | within the 24h window | countdown + restore |

## 5. Acceptance Criteria

- [ ] Page only accessible in `approved`/`published` — redirects with a toast in other states
- [ ] Scheduling requires a future date, explicit UTC
- [ ] "Publish now" overrides an existing schedule
- [ ] Deleting without the exact title → button disabled
- [ ] Title with different spacing/case → exact validation fails
- [ ] Successful deletion → undo banner with a 24h countdown
- [ ] Restoring within the window → back to `published` with the previous visibility
- [ ] After the window → banner disappears automatically
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- The exact contract for each action is in SPEC-46/47 — this screen only orchestrates the UI
