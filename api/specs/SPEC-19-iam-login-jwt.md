# SPEC-19: Email/password login + JWT issuance

**Status:** Ready
**Context:** `identity`
**Related ClickUp task:** https://app.clickup.com/t/868jjpc7y
**Related docs:** —

---

## 1. Context

Email/password authentication: creates a `Session`, issues a JWT access token (15min) and a refresh token (HTTP-only cookie). Blocks every subsequent authenticated endpoint.

## 2. Out of Scope

- Refresh/logout (SPEC-21)
- Google OAuth (SPEC-20) — a separate credentials flow
- `JwtAuthGuard` (the guard that consumes the token — SPEC-24)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a user with an 'active' account and correct credentials
When POST /v1/auth/login
Then they receive an accessToken (15min) in the body and a refresh_token as an HttpOnly cookie, and a Session is created in the database
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Email doesn't exist | email not registered | login | 401 `INVALID_CREDENTIALS` (same message as a wrong password) |
| 5 wrong attempts | same IP+email, 5th failure | login | 429 `retryAfter: 900` |
| Email not verified | `status = pending_verification` | login with the right password | 403 `EMAIL_NOT_VERIFIED` |
| Suspended account | `status = suspended` | login | 403 `ACCOUNT_SUSPENDED` |

### 3.3 Edge Cases

- Timing attack: when the email doesn't exist, run `bcrypt.compare` against a fake hash before responding — response time must not leak whether the email exists
- `banned`/`deleted` return a generic `INVALID_CREDENTIALS`, never a code that reveals the real reason
- `rememberMe=true` → 7-day cookie/session; `false` → 24h

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/auth/login
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | ✅ (`@Public()`) |

### 4.3 Request

```typescript
{ email: string, password: string, rememberMe?: boolean }
```

### 4.4 Response (Success)

```json
{
  "data": {
    "accessToken": "eyJ...",
    "user": { "id": "...", "email": "...", "userType": "reader", "displayName": "..." }
  }
}
```
_+ `Set-Cookie: refresh_token=...; HttpOnly; Secure; SameSite=Strict; Path=/v1/auth`_

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 401 | INVALID_CREDENTIALS | wrong email/password, or a banned/deleted account |
| 403 | EMAIL_NOT_VERIFIED | status pending_verification |
| 403 | ACCOUNT_SUSPENDED | status suspended |
| 429 | TOO_MANY_ATTEMPTS | 5+ failures from the same IP+email within 15min |

## 5. Acceptance Criteria

- [ ] Valid login → 200, `accessToken` + refresh cookie
- [ ] Nonexistent email → 401 identical to a wrong password
- [ ] 5 failures → 429 with `retryAfter: 900`
- [ ] `pending_verification` → 403 `EMAIL_NOT_VERIFIED`
- [ ] Access token: payload with `sub`, `sessionId`, `userType`, expires in 15min
- [ ] Cookie: `HttpOnly`, `Secure` (production), `SameSite=Strict`, `Path=/v1/auth`
- [ ] `rememberMe` controls the session/cookie duration (7d vs 24h)
- [ ] Response time doesn't reveal whether the email exists (timing attack mitigated)
- [ ] `Session` persisted with correct `deviceInfo`/`ipAddress`
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — session creation against the test database
- [ ] E2E test for endpoint (if applicable) — full login via supertest, including checking the cookie

## 6. Implementation Notes

- Attempt counter in Redis (`login_attempts:{ip}:{email}`), TTL 15min — not in Postgres (throwaway, high-frequency)
- `refreshTokenHash` stored as a SHA-256 of the token, never the raw token — same pattern as `password_reset_tokens` (SPEC-22)
- `parseUserAgent` is a simple utility (browser/OS), no need for a heavy device-detection lib
