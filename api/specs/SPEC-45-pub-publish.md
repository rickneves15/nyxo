# SPEC-46: Publish — immediate + scheduled (backend)

**Status:** Ready
**Context:** `publishing`
**Related ClickUp task:** https://app.clickup.com/t/868k85fp0
**Related docs:** `docs/prd.md` §5 (Post-MVP Roadmap), §14.1

---

## 1. Context

Publishing an approved `ChapterRelease`, with scheduling support via BullMQ. V1 scope: web reader as the only target, `private`/`public` visibility (early access and premium are for V2/V3).

## 2. Out of Scope

- Unpublish/delete/restore (SPEC-47)
- Webhooks (SPEC-48) — this spec only fires the event, delivery is that spec's responsibility

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a release with status 'approved'
When POST /releases/:id/publish with no scheduledFor
Then Publication.status becomes 'live' in under 1s, and the publishing.release.published event fires
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Non-approved release | `status != 'approved'` | publish | 409 |
| Visibility out of scope | `visibility: 'early_access'` | publish | 422 |
| Scheduling job fails | BullMQ infra error | scheduled execution | retry 60s/15min, then `status='failed'` + admin alert |

### 3.2 Edge Cases

- A scheduled publication fires the `publishing.release.published` event **when the job executes**, not when the `Publication` is created
- A scheduled job must execute within 60s of the target time (delay target, `docs/prd.md` §14.1)
- Only `team_admin` can publish — `project_leader` doesn't have this permission

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/releases/:id/publish
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| team_admin | ✅ |
| project_leader or others | ❌ |

### 4.3 Request

```typescript
{
  visibility: 'private' | 'public'
  scheduledFor?: string  // ISO datetime — omitted = immediate
}
```

### 4.4 Response (Success)

```json
{ "data": { "publicationId": "uuid", "status": "live" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 409 | CONFLICT | release isn't `approved` |
| 422 | VALIDATION_ERROR | `visibility` outside `private`/`public` |

## 5. Acceptance Criteria

- [ ] Publishing a non-`approved` release → 409
- [ ] Immediate → `Publication.status = 'live'` in < 1s
- [ ] Scheduled → a BullMQ job is created, executes within 60s of the target time
- [ ] `publishing.release.published` event only on execution (scheduled) or immediately (not scheduled)
- [ ] Job failure → retry 60s/15min, then `failed` + admin alert
- [ ] Only `team_admin` can publish
- [ ] `visibility` outside `private`/`public` → 422
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — a real BullMQ job against the test Redis
- [ ] E2E test for endpoint (if applicable) — immediate and scheduled publish via supertest

## 6. Implementation Notes

- `publications`'s partial unique index (SPEC-15) guarantees only one `live` per `chapterReleaseId` — don't duplicate this check in the application
- Dedicated BullMQ queue (`publish-schedule`), separate from the export queue or other future async tasks
