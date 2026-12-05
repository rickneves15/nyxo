# SPEC-18: Email verification (token + Resend)

**Status:** Ready
**Context:** `identity`
**Related ClickUp task:** https://app.clickup.com/t/868jjpc7g
**Related docs:** —

---

## 1. Context

Email verification flow triggered by `UserRegisteredEvent` (SPEC-17): generates a token, sends it via Resend (or logs it in dev), and the confirmation endpoint activates the account.

## 2. Out of Scope

- Password reset (a similar flow but with a separate endpoint/token — SPEC-22)
- Registration itself (SPEC-17)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a user registered and received the verification email
When they hit POST /v1/auth/verify-email with the token from the link
Then user.status changes to 'active', emailVerifiedAt is set, and the token can't be reused
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Expired token (>24h) | old token | verify-email | 400 `INVALID_TOKEN` (same message as a nonexistent token) |
| Token already used | second attempt with the same token | verify-email | 400 `TOKEN_ALREADY_USED` |
| Resend for a nonexistent email | email not registered | resend-verification | generic 200 (doesn't reveal whether it exists) |

### 3.3 Edge Cases

- Generating a new token invalidates the previous one (`usedAt = now()` on the old one) — avoids multiple simultaneously valid tokens
- In `NODE_ENV=development`, the URL is only logged to the terminal — no real call to Resend
- Resend rate limit: 3 per email per hour (not per IP — email is the limited resource here)

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/auth/verify-email
POST /v1/auth/resend-verification
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | ✅ (`@Public()` on both) |

### 4.3 Request

```typescript
// verify-email
{ token: string }
// resend-verification
{ email: string }
```

### 4.4 Response (Success)

```json
{ "data": { "message": "email_verified" } }
```
```json
{ "data": { "message": "verification_email_sent" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 400 | INVALID_TOKEN | nonexistent or expired token |
| 400 | TOKEN_ALREADY_USED | token already consumed |

## 5. Acceptance Criteria

- [ ] Token generated with `crypto.randomUUID()`
- [ ] Token expires in exactly 24h
- [ ] Reusing the same token → `TOKEN_ALREADY_USED`
- [ ] Expired token → `INVALID_TOKEN` (same message as "doesn't exist" — don't differentiate)
- [ ] Successful verification: `status = 'active'`, `emailVerifiedAt` set
- [ ] `/resend-verification` always returns 200, even for an unregistered email
- [ ] Dev: URL logged, zero calls to Resend
- [ ] Production: real email sent via Resend
- [ ] Generating a new token invalidates the previous one
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — real token persistence against the test database
- [ ] E2E test for endpoint (if applicable) — full register → verify flow

## 6. Implementation Notes

- `OnUserRegisteredSubscriber` listens to `identity.user.registered` via `@nestjs/event-emitter`, not directly coupled to the registration use case
- `IEmailService` is the interface in the domain; `ResendEmailService` is the infra implementation — same dependency-inversion pattern as `IHashService` (SPEC-17)
- Reuses `email_verifications` (schema from SPEC-11) for the token; `password_reset_tokens` is a separate table (SPEC-22), not the same one
