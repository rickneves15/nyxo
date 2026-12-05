# SPEC-47: Unpublish / delete / restore (backend)

**Status:** Ready
**Context:** `publishing`
**Related ClickUp task:** https://app.clickup.com/t/868k85fph
**Related docs:** `docs/prd.md` §16.3

---

## 1. Context

Reverting a publication (unpublish) and permanent deletion with a 24h undo window.

## 2. Out of Scope

- Publishing itself (SPEC-46)
- Title-typing confirmation — that's UI (SPEC-60/FE-PROD-007), only the endpoint contract here

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a published, live release
When POST /releases/:id/unpublish
Then Publication.status becomes 'unpublished', the content 404s for readers, and it can be re-published later
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Unpublishing a non-live release | `Publication.status != 'live'` | unpublish | 409 |
| Restore after 24h | `now() - deletedAt >= 24h` | restore | 410 |

### 3.3 Edge Cases

- Unpublish doesn't change `release.status` (stays `published`) — it's the `Publication` that changes to `unpublished`
- Delete: content becomes inaccessible **immediately**, even within the 24h undo window — undo restores it, it doesn't "hide it later"
- The permanent-deletion job (after 24h) removes assets from R2 and is irreversible — no restore possible after that

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/releases/:id/unpublish
DELETE /v1/releases/:id
POST /v1/releases/:id/restore
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| team_admin | ✅ all three |

### 4.3 Request

_No body on any of the three endpoints._

### 4.4 Response (Success)

```json
{ "data": { "message": "unpublished" } }
```
```json
{ "data": { "message": "deletion_scheduled", "restorableUntil": "2026-07-06T12:00:00Z" } }
```
```json
{ "data": { "message": "restored" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 409 | CONFLICT | unpublishing a non-live release |
| 410 | GONE | restore after the 24h window |

## 5. Acceptance Criteria

- [ ] Unpublishing a non-live release → 409
- [ ] Unpublish → immediate 404 for readers
- [ ] Re-publishing after unpublish → works normally
- [ ] Delete → content inaccessible immediately, record not removed from the database
- [ ] Restore within 24h → exact previous state restored (including visibility)
- [ ] Restore after 24h → 410
- [ ] Permanent-deletion job after 24h → assets removed from R2, `publishing.release.deleted` event fired
- [ ] Permanent deletion is irreversible
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — 24h window with mocked dates against the test database
- [ ] E2E test for endpoint (if applicable) — delete → restore within the window → confirm state restored

## 6. Implementation Notes

- **Gap found this session**: `chapter_releases` (SPEC-14) needs a `deletedAt` column (nullable timestamp) that wasn't in the original schema — add it when implementing this spec
- Permanent-deletion job scheduled via BullMQ (same queue infrastructure as SPEC-46), cancellable on `restore`
