# SPEC-32: Metadata correction flow — backend

**Status:** Ready
**Context:** `catalog`
**Related ClickUp task:** https://app.clickup.com/t/868jjtced
**Related docs:** `docs/domain-model.md` §3.5 (CorrectionRequest)

---

## 1. Context

Submission and review of `Serie`/`Chapter` metadata corrections: any scanlator can submit, `platform_admin` reviews and applies.

## 2. Out of Scope

- Direct Serie/Chapter CRUD (SPEC-30/31) — this spec is only the community-submitted correction flow

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a scanlator spots an error in a Serie's author field
When they submit the correction with valid evidence and the admin approves it
Then the field is updated immediately on the Serie, and the submitter is notified by email
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Neither serieId nor chapterId | incomplete body | submission | 422 |
| Both provided | serieId and chapterId together | submission | 422 "specify only one" |
| Duplicate correction | same entity+field already pending | new submission | 409 |
| Rejection with no reason | admin rejects without `reason` | `PATCH` | 422 |

### 3.3 Edge Cases

- Approving a `chapterNumber` correction notifies **all** teams producing releases of that series (not just the submitter) — a numbering change affects work already in progress
- Resubmitting the same field before 7 days from `canResubmitAt` → blocked, with the date in the response
- The admin queue is FIFO (`createdAt ASC`), same pattern already used for `ScanlatorApplication` (SPEC-25)

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/catalog/correction-requests
GET /v1/catalog/correction-requests/mine
GET /v1/admin/correction-requests
PATCH /v1/admin/correction-requests/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| scanlator (authenticated) | ✅ `POST`/`GET mine` |
| platform_admin | ✅ admin `GET`/`PATCH` |

### 4.3 Request

```typescript
// POST
{
  serieId?: string     // exactly one of the two
  chapterId?: string
  field: string
  currentValue: string
  proposedValue: string
  evidence: string     // 10-1000 chars
}
// PATCH admin
{ decision: 'approved' | 'rejected', reason?: string }
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "status": "pending" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 409 | CONFLICT | duplicate pending correction for the same field |
| 422 | VALIDATION_ERROR | neither/both ids provided, short `evidence`, or missing `reason` on rejection |

## 5. Acceptance Criteria

- [ ] Neither `serieId` nor `chapterId` → 422
- [ ] Both provided → specific 422
- [ ] Duplicate correction (same entity+field pending) → 409
- [ ] `evidence` < 10 chars → 422
- [ ] Approval → field updated immediately, email to the submitter
- [ ] Approving a `chapterNumber` correction → all of the series' teams notified
- [ ] Rejection with no `reason` → 422
- [ ] `/mine` shows the status of one's own submissions
- [ ] Resubmission before `canResubmitAt` (7 days) → 422 with the date
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — full flow against the test database
- [ ] E2E test for endpoint (if applicable) — submit → approval → confirm field updated

## 6. Implementation Notes

- Bulk notification (all of the series' teams, in the case of a `chapterNumber` correction) — reuse `IEmailService`, iterating over the `team_admin`s of teams with an active `ChapterRelease` on that series
- Same `pending/approved/rejected` + `canResubmitAt`/`reviewReason` pattern as SPEC-25/SPEC-13 — keep naming consistent across the system's three approval flows
