# SPEC-40: ChapterRelease creation (backend)

**Status:** Ready
**Context:** `production`
**Related ClickUp task:** https://app.clickup.com/t/868k851mm
**Related docs:** `docs/domain-model.md` §4.1

---

## 1. Context

Creating a `ChapterRelease` — one specific team's production of a canonical chapter, in a specific language — and reading it while respecting team isolation + partnerships.

## 2. Out of Scope

- `WorkflowDefinition` (SPEC-39)
- Tasks (SPEC-41)
- The partnership check itself (SPEC-37 — only the service is consumed here)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a project_leader of a Serie
When POST /v1/teams/:teamId/releases with a valid chapterId+language, unique for the team
Then the release is created with status='draft' and currentWorkflowStageId=null
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Duplicate within the same team | `(teamId, chapterId, language)` already exists | creation | 409 |
| No permission | a regular member (not project_leader/team_admin) | creation | 403 |
| Draft from another team | `GET /releases/:id`, different team, no partnership | read | 404 |
| Draft from a partner team | active partnership, but release still `draft` | read | 404 (draft never visible, not even to partners) |

### 3.3 Edge Cases

- Two teams CAN produce the same `(chapterId, language)` — isolation is about visibility, not data (separate rows)
- A partner's release created **before** the partnership's `acceptedAt` → 404 (partnership isn't retroactive)
- A partner's release created **after** `acceptedAt` → 200, read-only

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/teams/:teamId/releases
GET /v1/teams/:teamId/releases
GET /v1/releases/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| project_leader or team_admin (of the team) | ✅ `POST` |
| member of the own team | ✅ `GET` |
| partner team (after `acceptedAt`, non-draft release) | ✅ `GET` (read-only) |
| everyone else | ❌ (404) |

### 4.3 Request

```typescript
{
  chapterId: string
  language: string  // ISO 639-1
  readingLayoutOverride?: 'pages' | 'long_strip' | 'western'
  workflowDefinitionId?: string  // default: the team's default workflow
}
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "status": "draft", "currentWorkflowStageId": null } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 403 | FORBIDDEN | no creation permission |
| 404 | NOT_FOUND | draft from another team, or a release with no valid partnership |
| 409 | CONFLICT | duplicate `(teamId, chapterId, language)` |

## 5. Acceptance Criteria

- [ ] Duplicate within the same team → 409 with a clear message
- [ ] Two different teams, same chapter/language → both succeed
- [ ] `currentWorkflowStageId` null on creation
- [ ] Omitted `workflowDefinitionId` → the team's default workflow
- [ ] No permission → 403
- [ ] Draft from another team → 404 even with an active partnership
- [ ] Partner's release predating `acceptedAt` → 404
- [ ] Partner's release after `acceptedAt` → 200 read-only
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — partnership date checks against the test database
- [ ] E2E test for endpoint (if applicable) — creation + cross-team read via supertest

## 6. Implementation Notes

- Reuses `PartnershipAccessService` from SPEC-37 for the cross-team read check — don't duplicate the date logic here
- Schema already defined in SPEC-14 (`chapter_releases`)
