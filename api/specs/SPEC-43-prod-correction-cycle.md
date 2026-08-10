# SPEC-44: Correction / re-review cycle (backend)

**Status:** Ready
**Context:** `production`
**Related ClickUp task:** https://app.clickup.com/t/868k851p1
**Related docs:** `docs/adr/ADR-004-serie-release-model.md`, `docs/decisions-log.md` #0001

---

## 1. Context

Correction cycle for already-published releases: the same release is reopened for production and re-enters QA, with no new chapter/version created (NYXO doesn't use v1/v2/v3 versioning).

## 2. Out of Scope

- QA review itself (SPEC-43) — this spec only covers reopening
- Re-publishing after an approved correction (SPEC-46)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a published release with an identified error
When POST /releases/:id/corrections with a valid reason
Then the release goes back to 'in_review', currentWorkflowStageId resets to the QA stage, and the public URL doesn't change
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Non-published release | `status != 'published'` | correction | 409 |
| Short reason | `reason` < 10 chars | correction | 422 |

### 3.3 Edge Cases

- `currentWorkflowStageId` resets to the QA stage, **not** to stage 1 — assumes a small correction, not a full rework
- If the error requires bigger rework (e.g., retranslation), the `team_admin` uses `advance-stage` (SPEC-43) manually to go back to an earlier stage — that's not this endpoint's default flow
- `Publication.status` stays `published` during the correction — the chapter remains visible to readers until the correction is approved and re-published (SPEC-46)

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/releases/:id/corrections
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| project_leader or team_admin | ✅ |

### 4.3 Request

```typescript
{ reason: string }  // min 10 chars
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "status": "in_review", "currentWorkflowStageId": "..." } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 409 | CONFLICT | release isn't `published` |
| 422 | VALIDATION_ERROR | `reason` < 10 chars |

## 5. Acceptance Criteria

- [ ] Correction on a non-`published` release → 409
- [ ] `reason` < 10 chars → 422
- [ ] After the correction: `currentWorkflowStageId` points at the QA stage, not stage 1
- [ ] `workflow_state_history` records the transition (append-only)
- [ ] The new QA approval follows the same flow as SPEC-43
- [ ] The public URL (`/chapter/{chapterReleaseId}`) stays the same — no versioning
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — stage reset against the test database
- [ ] E2E test for endpoint (if applicable) — publish → correction → new approval via supertest

## 6. Implementation Notes

- Reuses the same `workflow_state_history` transition logic from SPEC-43 — don't duplicate it
- No new table — uses `chapter_releases`/`workflow_state_history` already defined in SPEC-14
