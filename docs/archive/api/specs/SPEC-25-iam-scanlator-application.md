# SPEC-25: Scanlator application — submission and admin approval

**Status:** Ready
**Context:** `identity`
**Related ClickUp task:** https://app.clickup.com/t/868jjpc8u
**Related docs:** `docs/domain-model.md` §2.4 (ScanlatorApplication)

---

## 1. Context

The reader → scanlator application flow: submission, an approval queue for `platform_admin`, approval/rejection with an email and a resubmission cooldown.

## 2. Out of Scope

- Team creation (`TeamCreationRequest` is a separate, analogous flow, not covered here)
- Assigning a `SerieScopedRole` (happens later, once already a scanlator inside a team — Collaboration)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given an active reader with no pending application
When they submit the application with valid data and the admin approves it
Then application.status='approved', user.userType changes to 'scanlator', and an approval email is sent
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| A pending application already exists | the user already has a `pending` one | a new submission | 409 `APPLICATION_ALREADY_PENDING` |
| Resubmission before the cooldown | rejected less than 14 days ago | a new submission | 422 `TOO_SOON_TO_REAPPLY` with `canReapplyAt` |
| Rejection with no reason | admin rejects without a `reason` | `PATCH` | 422 (reason required) |
| Short `experience` | < 100 characters | submission | 422 |

### 3.3 Edge Cases

- An admin can't approve/reject their own application or another admin's (an admin application shouldn't exist, but the check guards against inconsistent data)
- The admin list is FIFO (oldest first) — not priority-based, just a simple moderation queue
- `canReapplyAt` is returned in the 422 error response so the UI can show a countdown

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/auth/scanlator-application
GET /v1/admin/scanlator-applications
PATCH /v1/admin/scanlator-applications/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| reader (active) | ✅ `POST` |
| platform_admin | ✅ `GET`/`PATCH` |
| everyone else | ❌ |

### 4.3 Request

```typescript
// POST
{
  experience: string     // 100-2000 chars
  languages: string[]    // min 1, ISO 639-1
  roles: string[]        // min 1: translator|cleaner|typesetter|qa|redrawer
  portfolioUrl?: string
}
// PATCH
{ decision: 'approved' | 'rejected', reason?: string }  // reason required if rejected
```

### 4.4 Response (Success)

```json
{ "data": { "applicationId": "uuid", "status": "pending" } }
```
```json
{ "data": { "applicationId": "uuid", "decision": "approved", "userId": "uuid" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 409 | APPLICATION_ALREADY_PENDING | a pending one already exists |
| 422 | TOO_SOON_TO_REAPPLY | within the 14-day cooldown |
| 422 | VALIDATION_ERROR | invalid fields, or missing `reason` on rejection |

## 5. Acceptance Criteria

- [ ] Submission with an existing pending application → 409
- [ ] Resubmission before `canReapplyAt` → 422 with the date in the response
- [ ] `experience` < 100 chars → specific 422
- [ ] Empty `languages`/`roles` → 422
- [ ] Approval → `userType = 'scanlator'`, email sent
- [ ] Rejection with no `reason` → 422
- [ ] Rejection → `canReapplyAt = now() + 14 days`, email with the reason
- [ ] Admin `GET` paginated, FIFO, filterable by `status`
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — full flow against the test database
- [ ] E2E test for endpoint (if applicable) — submit → approval → confirm `userType` changed

## 6. Implementation Notes

- Reuses `IEmailService` (SPEC-18) for approval/rejection notifications — new methods on the same interface, not a separate service
- Same `pending/approved/rejected` + `canReapplyAt`/`reviewReason` pattern used in `CorrectionRequest` (SPEC-12) and `TeamCreationRequest` (SPEC-13) — keep naming consistent across the system's three approval flows
