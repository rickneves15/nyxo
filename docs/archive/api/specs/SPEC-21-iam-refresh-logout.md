# SPEC-21: Refresh token, logout, and token rotation

**Status:** Ready
**Context:** `identity`
**Related ClickUp task:** https://app.clickup.com/t/868jjpc85
**Related docs:** —

---

## 1. Context

Silent access-token renewal via refresh token (rotated on every use), single-session logout, and logout of all sessions.

## 2. Out of Scope

- Initial token issuance (login, SPEC-19)
- Listing/selective revocation of sessions (SPEC-23)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given an active session with a valid refresh token
When POST /v1/auth/refresh
Then a new access token is issued, the refresh token is rotated (new value, new hash saved), and lastSeenAt is updated
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Already-rotated token | old refresh token reused after rotation | `/refresh` | 401 (hash doesn't match any active session) |
| Revoked session | logout already done | `/refresh` | 401 `SESSION_REVOKED` |
| Missing cookie | no `refresh_token` | `/refresh` | 401 `INVALID_TOKEN` |

### 3.3 Edge Cases

- Rotation is the token-theft detection mechanism: if a leaked token is used, the next legitimate use fails (the hash already changed) — this alone doesn't auto-revoke the session in this spec (a possible future security improvement, not V1)
- `logout-all` triggers a security email via `IEmailService.sendSecurityAlert` (same interface as SPEC-18/22)

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/auth/refresh
POST /v1/auth/logout
POST /v1/auth/logout-all
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | ❌ `/refresh` requires a valid cookie; `/logout(-all)` requires a valid access token |
| authenticated user | ✅ |

### 4.3 Request

_No body — `/refresh` uses the `refresh_token` cookie; `/logout(-all)` uses the access token from the current session._

### 4.4 Response (Success)

```json
{ "data": { "accessToken": "eyJ..." } }
```
```json
{ "data": { "message": "logged_out" } }
```
```json
{ "data": { "message": "all_sessions_revoked" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 401 | TOKEN_EXPIRED | refresh token expired |
| 401 | INVALID_TOKEN | missing cookie or hash not found |
| 401 | SESSION_REVOKED | session already revoked (previous logout) |

## 5. Acceptance Criteria

- [ ] Valid refresh → new access token + rotated cookie
- [ ] Refresh token used twice → the second time fails (rotation already consumed)
- [ ] Revoked session → `SESSION_REVOKED`
- [ ] Missing cookie → `INVALID_TOKEN`
- [ ] Logout revokes only the current session; the user's other sessions remain active
- [ ] Logout-all revokes all of the user's sessions
- [ ] Security email sent on logout-all
- [ ] `lastSeenAt` updated on every successful refresh
- [ ] Cookie cleared (`maxAge=0`) on both logout variants
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — real `refreshTokenHash` rotation against the test database
- [ ] E2E test for endpoint (if applicable) — login → refresh → refresh (with the old token, should fail) → logout flow

## 6. Implementation Notes

- Token rotation and issuance share logic with SPEC-19 (login) — extract a common `IssueTokensService` instead of duplicating it
- No JWT blacklist is needed: the access token expires in 15min and isn't checked against the database on every request — real revocation happens at the `Session`/refresh-token level
