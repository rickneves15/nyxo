# SPEC-54: SocketProvider + useSocket (base realtime)

**Status:** Ready
**Route group:** `(production)` — infrastructure consumed by all of Phase 8
**Related ClickUp task:** https://app.clickup.com/t/868k8m0bh
**Related docs:** `docs/decisions-log.md` #0002, `SPEC-45-prod-websocket-events.md`

---

## 1. Context

The Socket.io connection base consumed by every Production Workspace screen (SPEC-55 through SPEC-60). No screen connects the socket directly.

## 2. Out of Scope

- Screens that consume the events (SPEC-55 through SPEC-60)
- The gateway backend (SPEC-45)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given the user navigates to any route in the (production) route group
When the SocketProvider mounts
Then it connects to the /realtime namespace with the JWT in the handshake, and disconnects on leaving the route group
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Token expires during an active session | a silent refresh occurs | a new token is available | the socket reconnects with the new token, with no reload required |
| 5 reconnection failures | unstable connection | the 5th attempt fails | "Connection lost" banner with manual retry |

### 3.3 Edge Cases

- Rooms use the `release:`/`team:`/`user:` prefix (decision 0002) — never `chapter:`/`version:`
- `useReleaseRoom` joins on mount and implicitly leaves on unmount (a new room when switching releases)

## 4. Contract

### 4.1 Route

_N/A — a provider/hook consumed by all of Phase 8, not its own route._

### 4.2 API Dependencies

```
WebSocket namespace /realtime (SPEC-45)
Rooms: release:{id}, team:{teamId}, user:{userId}
Events: task:updated, stage:advanced, release:approved, release:rejected, notification, presence:update
```

### 4.3 Props / Params

_N/A_

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Disconnected | outside `(production)` | no active connection |
| Connecting | entering `(production)` | connection in progress |
| Connected | successful handshake | events flowing normally |
| Reconnecting | connection lost | exponential backoff, up to 5 attempts |
| Connection Lost | 5 consecutive failures | banner with manual retry |

## 5. Acceptance Criteria

- [ ] Connects only inside `(production)`, never in `(reader)`/`(auth)`
- [ ] Disconnects on navigating outside `(production)`
- [ ] JWT sent in the handshake (`auth.token`)
- [ ] Automatic reconnection with exponential backoff, up to 5 attempts
- [ ] "Connection lost" banner after 5 failures, with manual retry
- [ ] `useReleaseRoom` joins/leaves the correct room on mount/unmount
- [ ] Renewed token → socket reconnects with the new token with no reload
- [ ] `notification` on any Production Workspace screen → toast + badge, regardless of the active screen
- [ ] Responsive: N/A (infrastructure, no UI of its own besides the error banner)
- [ ] Keyboard accessible: N/A
- [ ] Dark + light mode verified (error banner)
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- `socket-client.ts`: a Socket.io client singleton, `autoConnect: false`
- `useSocket()`: exposes `subscribe(event, cb)`/`emit(event, data)`/`isConnected`
- `useReleaseRoom(chapterReleaseId)`: a convenience hook on top of `useSocket` to join/leave a specific release room
