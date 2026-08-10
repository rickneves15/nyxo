# SPEC-20: Google OAuth — login and account linking

**Status:** Ready
**Context:** `identity`
**Related ClickUp task:** https://app.clickup.com/t/868jjpc82
**Related docs:** —

---

## 1. Context

Login via Google OAuth 2.0 (manual implementation, no Passport, for Fastify compatibility). Creates a new account, links to an existing one by email, or logs in directly if `oauth_accounts` already exists.

## 2. Out of Scope

- Password login (SPEC-19) — this spec covers only the OAuth flow
- Other OAuth providers (out of scope for V1)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a user who has never accessed NYXO
When they complete Google's consent screen and the callback is processed
Then an account is created with status 'active' and emailVerifiedAt already set (Google already verified the email), with a session and tokens issued
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Missing/invalid state | callback with no `state` in Redis | `/google/callback` | 403, redirect to `/login?error=oauth_failed` |
| User cancels consent | Google returns an error | callback | redirect to `/login?error=oauth_failed` |
| Email already registered (no OAuth) | `users.email` exists, no `oauth_accounts` | login via Google | links the `oauth_account` to the existing user, login proceeds |

### 3.3 Edge Cases

- `oauth_accounts` is looked up first by `(provider, providerAccountId)` — only falls back to matching by email if the direct link isn't found
- The state token has a 10-minute TTL in Redis, deleted after use (single use)
- An account created via Google never goes through `pending_verification` — Google already guaranteed ownership of the email

## 4. Contract

### 4.1 Endpoint / Event

```
GET /v1/auth/google
GET /v1/auth/google/callback?code=&state=
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | ✅ (`@Public()` on both) |

### 4.3 Request

_Query params (`code`, `state`), no body — a redirect-based flow._

### 4.4 Response (Success)

```
302 → {APP_URL}/auth/callback?token={accessToken}
+ Set-Cookie: refresh_token=... (identical to regular login)
```

### 4.5 Response (Errors)

```
302 → {APP_URL}/login?error=oauth_failed
```
(invalid state, error exchanging the code, or the user canceled)

## 5. Acceptance Criteria

- [ ] New user via Google → `status='active'`, `emailVerifiedAt` set
- [ ] Existing email → `oauth_account` linked to the existing user, no duplicate account
- [ ] Missing state or not found in Redis → 403 before any code exchange
- [ ] Google cancellation/error → error redirect, never a raw 500
- [ ] Session/tokens issued in the same format as password login (SPEC-19)
- [ ] `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_REDIRECT_URI` validated at boot (SPEC-05)
- [ ] `oauth_accounts` unique on `(provider, providerAccountId)`, indexed
- [ ] Unit tests cover all scenarios in §3 — `GoogleOAuthService` mocked
- [ ] Integration test for repository (if applicable) — `oauth_accounts` creation/linking against the test database
- [ ] E2E test for endpoint (if applicable) — mocked Google flow (no real API call)

## 6. Implementation Notes

- `GoogleOAuthService` isolated in `infra/oauth/` — no Passport-style lib, direct HTTP calls to Google's URLs
- CSRF state: `redis.setex('oauth_state:{state}', 600, '1')`, deleted immediately after validation in the callback
- Reuses the same `Session`/JWT issuance as password login — don't duplicate this logic; extract it into a shared service (`IssueSessionService` or similar) consumed by both SPEC-19 and this spec
