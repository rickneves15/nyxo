# SPEC-23: Listing and revoking sessions

**Status:** Ready
**Context:** `identity`
**Related ClickUp task:** https://app.clickup.com/t/868jjpc8c
**Related docs:** —

---

## 1. Context

The user's security panel: list active sessions (logged-in devices) and revoke them individually, except for the current session.

## 2. Out of Scope

- Revoking all at once (that's `logout-all`, SPEC-21)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a user has 3 active sessions (3 devices)
When GET /v1/auth/sessions
Then they receive all 3, with isCurrent=true only on the session of the current request
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Revoking the current session | `sessionId` = the current JWT's session | `DELETE /sessions/:id` | 400 `CANNOT_REVOKE_CURRENT_SESSION` |
| Revoking another user's session | `sessionId` belongs to another user | `DELETE /sessions/:id` | 404 (doesn't reveal that it exists) |

### 3.3 Edge Cases

- The list only includes sessions with `revokedAt IS NULL AND expiresAt > now()` — expired/revoked sessions disappear from the list automatically
- `isCurrent` is determined by comparing the request's JWT `sessionId` with each session's `id`, not by IP/device (these can match across different sessions)

## 4. Contract

### 4.1 Endpoint / Event

```
GET /v1/auth/sessions
DELETE /v1/auth/sessions/:sessionId
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| authenticated user | ✅ (own sessions only) |

### 4.3 Request

_No body — `sessionId` via path param on DELETE._

### 4.4 Response (Success)

```json
{
  "data": {
    "sessions": [
      {
        "id": "uuid",
        "deviceInfo": { "browser": "Chrome", "os": "macOS" },
        "ipAddress": "189.x.x.x",
        "lastSeenAt": "2026-04-15T10:00:00Z",
        "createdAt": "2026-04-10T08:00:00Z",
        "isCurrent": true
      }
    ]
  }
}
```
```json
{ "data": { "message": "session_revoked" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 400 | CANNOT_REVOKE_CURRENT_SESSION | attempt to revoke one's own current session |
| 404 | SESSION_NOT_FOUND | nonexistent session or belonging to another user |

## 5. Acceptance Criteria

- [ ] `GET /sessions` returns only the authenticated user's active sessions (not revoked, not expired)
- [ ] `isCurrent` correct based on the request's JWT `sessionId`
- [ ] `DELETE /sessions/:id` revokes — that session's refresh token stops working
- [ ] Revoking the current session → 400, not 200
- [ ] Revoking another user's session → 404 (never 403, to avoid confirming existence)
- [ ] `deviceInfo` reflects the parse done at login time (SPEC-19), not recalculated now
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — real listing/filtering against the test database
- [ ] E2E test for endpoint (if applicable) — log in on 2 "devices" (2 requests), list, revoke one, confirm only that one stopped working

## 6. Implementation Notes

- No new table — uses `sessions`, already defined in SPEC-11
- Listing query: `WHERE userId = :userId AND revokedAt IS NULL AND expiresAt > now() ORDER BY lastSeenAt DESC`
