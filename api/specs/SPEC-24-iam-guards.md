# SPEC-24: JWT Auth Guard and RBAC Guard — global NestJS guards

**Status:** Ready
**Context:** `identity` (`shared/guards/`, consumed by every context)
**Related ClickUp task:** https://app.clickup.com/t/868jjpc8e
**Related docs:** —

---

## 1. Context

Global guards registered via `APP_GUARD`: `JwtAuthGuard` (authentication) and `RolesGuard` (RBAC by `userType`). **Blocks every protected endpoint in every subsequent phase** — no backend feature beyond Identity can be implemented without this.

## 2. Out of Scope

- `SerieScopedRole`/production permissions (more granular per-serie/per-team authorization — each bounded context implements its own checks on top of this base guard)
- JWT issuance (SPEC-19)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a protected endpoint (no @Public())
When the request arrives with a valid access token and a non-revoked session
Then request.user is populated with { userId, userType, sessionId } and the handler runs normally
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| No Authorization header | protected endpoint | request | 401 `TOKEN_MISSING` |
| Expired token | JWT with `exp` in the past | request | 401 `TOKEN_EXPIRED` |
| Revoked session | valid token, but the session has `revokedAt` set | request | 401 `SESSION_REVOKED` |
| Insufficient role | `@RequireRoles('platform_admin')`, user is a `reader` | request | 403 `FORBIDDEN` |

### 3.3 Edge Cases

- An invalid/malformed token never reaches a database query — it fails fast at JWT verification before any session query
- `@Public()` makes `JwtAuthGuard` return `true` immediately, without trying to extract a token
- `RolesGuard` only checks `@RequireRoles()` — endpoints without that decorator pass for any authenticated user

## 4. Contract

### 4.1 Endpoint / Event

_N/A — cross-cutting infrastructure (guards), not its own endpoint._

### 4.2 Auth & Permissions

_This spec IS the auth/permissions mechanism consumed by every other endpoint in the system._

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A — the guard lets the request through; the response comes from the real handler._

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 401 | TOKEN_MISSING | missing `Authorization` header |
| 401 | TOKEN_EXPIRED | expired JWT |
| 401 | SESSION_REVOKED | revoked/nonexistent session |
| 403 | FORBIDDEN | `userType` outside `@RequireRoles()` |

## 5. Acceptance Criteria

- [ ] Protected endpoint with no token → 401 `TOKEN_MISSING`
- [ ] Expired token → 401 `TOKEN_EXPIRED`
- [ ] Revoked session → 401 `SESSION_REVOKED`
- [ ] Valid token → `request.user` with `{ userId, userType, sessionId }`
- [ ] `@Public()` → accessible with no token
- [ ] `@CurrentUser()` works on any authenticated controller
- [ ] `@RequireRoles('platform_admin')` + a `reader`'s token → 403 `FORBIDDEN`
- [ ] An invalid token never triggers a database query (fails before that)
- [ ] Guards registered globally via `APP_GUARD` in `AppModule`
- [ ] Unit tests cover all scenarios in §3 — mocks of `JwtService`/`SessionRepository`
- [ ] Integration test for repository (if applicable) — revoked-session check against the test database
- [ ] E2E test for endpoint (if applicable) — a sample protected endpoint with a valid/invalid/expired token

## 6. Implementation Notes

- Registration order matters: `JwtAuthGuard` before `RolesGuard` (needs `request.user` populated before checking roles)
- `SerieScopedRole`/`ProjectLeaderAssignment` (per-serie/per-team authorization) are **additional** checks, implemented inside each Production/Collaboration use case — this guard only covers authentication + the global `userType`, it doesn't replace the finer-grained domain checks
- NestJS's `Reflector` is used to read the `@Public()`/`@RequireRoles()` metadata on handlers
