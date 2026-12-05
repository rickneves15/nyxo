# SPEC-45: Workflow board WebSocket events (backend)

**Status:** Ready
**Context:** `production`
**Related ClickUp task:** https://app.clickup.com/t/868k851pf
**Related docs:** `docs/decisions-log.md` #0002

---

## 1. Context

`RealtimeGateway` (NestJS WebSocket Gateway via Socket.io) that emits the events consumed by the Workflow Board on the frontend (SPEC-57/FE-PROD-004 and others).

## 2. Out of Scope

- The business logic that fires the events (SPEC-41/43) — this spec only defines the gateway/emission infrastructure
- The frontend client (SPEC-54/FE-PROD-001)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given an authenticated client joins the release:{id} room of a release owned by their own team
When another member completes a task
Then the client receives task:updated with the correct payload, with no need to refresh
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| No valid token | handshake with no JWT or an invalid one | connection | disconnected immediately |
| Join without access | a team with no relation to the release (neither owner nor partner) | `join release:{id}` | rejected silently, with no visible error |

### 3.3 Edge Cases

- Rooms use the `release:` prefix (not `chapter:`/`version:`) — naming from decision 0002
- Client disconnection automatically emits a `presence:update` for leaving, with no timeout wait
- Room access validation reuses the same `PartnershipAccessService` from SPEC-37/40 — a partner team with valid access can also join the room

## 4. Contract

### 4.1 Endpoint / Event

```
Namespace: /realtime
Rooms: release:{chapterReleaseId} | team:{teamId} | user:{userId}

Server → Client events:
task:updated        { taskId, status, assignees }              → release:{id}
stage:advanced       { chapterReleaseId, newStage }              → release:{id}
release:approved     { chapterReleaseId }                        → release:{id}, team:{teamId}
release:rejected      { chapterReleaseId, reason }                → release:{id}, team:{teamId}
presence:update      { userId, status: 'viewing'|'editing' }     → release:{id}
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| member of the team that owns the release | ✅ join `release:{id}` |
| partner team with valid access | ✅ join `release:{id}` (read-only) |
| everyone else | ❌ rejected |

### 4.3 Request

```typescript
// Handshake: auth: { token: string }
// Client → server message:
@SubscribeMessage('join') // payload: string (room name)
```

### 4.4 Response (Success)

_N/A — asynchronous events, no traditional request/response._

### 4.5 Response (Errors)

_Connection rejected silently (no specific error payload) on an invalid token or denied room access._

## 5. Acceptance Criteria

- [ ] Connection with no valid token → disconnected immediately
- [ ] `join` on a room with no access → rejected, with no visible error to the client
- [ ] `task:updated` reaches every client in the correct room
- [ ] `release:approved`/`release:rejected` reach `release:{id}` and `team:{teamId}`
- [ ] `presence:update` emitted on entering/leaving the screen
- [ ] Disconnection → automatic leave `presence:update`
- [ ] Unit tests cover all scenarios in §3 — `Server`/`Socket` mocks
- [ ] Integration test for repository (if applicable) — N/A (no own persistence)
- [ ] E2E test for endpoint (if applicable) — real connection via socket.io-client in a test, validating event receipt

## 6. Implementation Notes

- `emitToRelease`/`emitToUser` are the only emission points used by the use cases in SPEC-41/43/44 — no use case should import the Socket.io `Server` directly
- CORS restricted to `env.APP_URL`, same as the rest of the API
