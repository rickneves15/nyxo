# SPEC-22: Password reset

**Status:** Ready
**Context:** `identity`
**Related ClickUp task:** https://app.clickup.com/t/868jjpc89
**Related docs:** —

---

## 1. Context

Password recovery via an emailed link with a single-use token (1h), following the same security pattern as email verification (SPEC-18).

## 2. Out of Scope

- Changing password while logged in (not this flow — explicitly out of scope for V1, or treated as a separate "account" feature)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a user forgot their password
When they request a reset, receive the email, and confirm with a valid token + a strong new password
Then the password is updated, all active sessions are revoked, and a confirmation email is sent
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Nonexistent email | email not registered | `/password-reset/request` | 200 identical to the existing-email case |
| Expired/used token | token > 1h old or already consumed | `/password-reset/confirm` | generic error, without specifying which of the two |
| Weak new password | password doesn't meet requirements | `/password-reset/confirm` | 422 |
| 6th request in 1h | same email | `/password-reset/request` | 429 |

### 3.3 Edge Cases

- Requesting a new reset invalidates any previous token for the same user — only one active token at a time
- A successful reset revokes **all** sessions (same effect as `logout-all`, SPEC-21) — assume the account may have been compromised
- `/request` always returns 200 regardless of whether the email exists — same philosophy as `/resend-verification` (SPEC-18)

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/auth/password-reset/request
POST /v1/auth/password-reset/confirm
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | ✅ (`@Public()` on both) |

### 4.3 Request

```typescript
// request
{ email: string }
// confirm
{ token: string, newPassword: string }  // same strength rules as SPEC-17
```

### 4.4 Response (Success)

```json
{ "data": { "message": "password_reset_email_sent" } }
```
```json
{ "data": { "message": "password_reset" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 400 | INVALID_TOKEN | nonexistent, expired, or already-used token |
| 422 | VALIDATION_ERROR | new password doesn't meet the criteria |
| 429 | TOO_MANY_REQUESTS | 6+ requests for the same email within 1h |

## 5. Acceptance Criteria

- [ ] `/request` with a nonexistent email → 200, with no observable behavior difference
- [ ] Token expires in exactly 1h
- [ ] Single-use token
- [ ] New password validated with the same rules as registration (SPEC-17)
- [ ] Successful reset → all active sessions revoked
- [ ] "Password changed" email sent after success
- [ ] A new request invalidates the previous token for the same user
- [ ] Rate limit: 5/hour per email, 6th → 429
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — token + session revocation against the test database
- [ ] E2E test for endpoint (if applicable) — full request → confirm flow, then login with the old password fails

## 6. Implementation Notes

- Reuses `IHashService` (SPEC-17) and `IEmailService` (SPEC-18) — no new hashing/email logic, just orchestration
- `password_reset_tokens` is its own table (schema SPEC-11), separate from `email_verifications` — tokens for different purposes never share a table
