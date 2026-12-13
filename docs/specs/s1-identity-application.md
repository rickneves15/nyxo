# S1 — Identity application

This contract covers [TKT-S1-02](https://github.com/rickneves15/nyxo/issues/34) within [SPEC-S1](https://github.com/rickneves15/nyxo/issues/22). It is the integration contract for the [infrastructure](https://github.com/rickneves15/nyxo/issues/35), [presentation](https://github.com/rickneves15/nyxo/issues/36), and [operator seed](https://github.com/rickneves15/nyxo/issues/37) tickets.

## Scope

The solo pilot needs one operator to sign in and manage sessions. This ticket implements the application use cases, DTOs, and event publishers. HTTP and cookie handling, JWT signing, PostgreSQL persistence, and seeding the operator belong to the tickets above. Public registration, password recovery, and OAuth are outside S1.

## Use cases

| Use case | Input | Success |
| --- | --- | --- |
| `LoginUseCase` | `LoginInput` (`Email` and plaintext password) and request device/IP metadata | Creates a session. The body is `{ accessToken, user }`. |
| `RefreshUseCase` | The refresh token from the cookie | Revokes the original session and creates a new one with a new ID, digest, and expiration. The body is `{ accessToken }`. |
| `GetMeUseCase` | The refresh token from the cookie | Returns `UserPublic` (`id`, `email`, `userType`). It does not write, issue tokens, or update the cookie. |
| `LogoutUseCase` | Session ID from verified access-token claims | Revokes that session; repeating the operation is safe. |
| `RevokeSessionUseCase` | `RevokeSessionInput` and an authenticated session from verified access-token claims | An omitted ID revokes the caller's session; `null` revokes all sessions for the caller; a supplied ID revokes that session only when owned by the caller. Unknown, foreign, and already-revoked targets are no-ops. |

`IdentityService` delegates to the five use cases. They return the API's shared `Either`: a `Left` holds an expected failure, and a `Right` holds the success value. Check `isLeft()` or `isRight()` before reading `value`. Login returns `InvalidCredentialsError` for an unknown email or wrong password, and `UserInactiveError` for correct credentials on an inactive account. Refresh and session lookup distinguish unknown tokens, revoked sessions, and expired sessions. An inactive user cannot refresh or resume a session.

### Presentation boundary

On successful login or refresh, `value.body` is the response DTO; the separate `value.refreshToken` and `value.refreshExpiresAt` are for the HTTP-only cookie. The controller must not serialize the whole `Either` or its full success value. Cookie writes and clears remain in presentation. The HTTP request and response contracts belong in `@nyxo/types` when the [presentation ticket](https://github.com/rickneves15/nyxo/issues/36) adds the routes; internal application inputs and cookie credentials stay in the API. `GET /v1/auth/me` follows [decision 0003](../decisions-log.md#0003--get-v1authme-defined-as-a-non-rotating-session-check-distinct-from-post-v1authrefresh) and works with the refresh cookie alone, including during SSR.

### Infrastructure boundary

- Keep the database schema and persistence types in the API, as specified by [ADR-007](../adr/ADR-007-shared-http-contracts.md). Keep repository implementations under `apps/api/src/infra/database/<orm>/repositories/`, with Drizzle identity repositories under `apps/api/src/infra/database/drizzle/repositories/identity/`. Repository interfaces live in the owning domain's `application/repositories/` directory.
- Keep bcrypt for user passwords. Supply the same `DigestRefreshToken` implementation to `SessionIssuer` and `RefreshSessionLookup`. It must return the hex SHA-256 digest of the exact refresh token. The digest binds a presented token to one issued session; the original token must not be persisted or logged. The token issuer must sign the refresh token with the new session ID so that every replacement has a different token. Set the JWT expiration from the supplied session expiration. The access token includes `sub`, `email`, `userType`, and `sessionId`.
- `application/repositories/identity-session.repository.ts` extends the base session repository. Its `rotate` operation must revoke and insert in one transaction. The revoke must conditionally accept only a still-valid current session. A failed insert must roll back revocation. If the session was consumed concurrently, the loser returns no tokens. Retain revoked sessions until they expire so a lookup can distinguish a replay from an unknown token.
- `revokeOnce` checks the owner when supplied; it and `revokeAllOnce` return only sessions they changed. Serialize rotation and revoke-all for the same owner, so revoke-all also revokes a replacement if rotation committed first. Use a common per-user lock or an equivalent storage guarantee.
- The publishers in `application/events/` send their domain events through an injected `PublishDomainEvent` callback from the API core. They do not register subscribers or provide an event bus.
- After revocation commits, `SessionRevokedPublisher` attempts to publish `identity.session.revoked` for each changed session from logout or explicit revocation. A publication failure must not fail the operation or prevent attempts for the remaining sessions. Report delivery errors in the publisher adapter. Token rotation does not publish that notification. `UserCreatedPublisher` publishes `identity.user.created` after actual user creation; the seed must invoke it only on insert, not on an idempotent rerun or login. `identity.user.registered` remains a separate event.

## Scenarios and acceptance criteria

| Given | When | Then |
| --- | --- | --- |
| An active operator with correct credentials | The operator logs in | One session is created; only the token digest is saved, and the refresh token is separate from the response body. |
| An unknown email, wrong password, or inactive account | The operator attempts login | The use case returns the specified error and starts no session. |
| An active session | The refresh token is exchanged | The original is revoked and exactly one replacement commits, including when two requests present the same token. If issuance or the atomic write fails, the original is unchanged. |
| A missing, unknown, revoked, or expired refresh token | The token is used for refresh or session lookup | The use case returns the appropriate typed error and issues no tokens. |
| A valid refresh token | SSR checks the session | Only public user data is returned; session state, tokens, and cookie remain unchanged. |
| Multiple sessions owned by one user and sessions owned by another user | The authenticated user logs out or revokes an omitted, specific, or `null` target | Only the intended sessions of the authenticated user are revoked. Repeating the operation leaves state unchanged. |
| Revocation has committed | An event publisher fails | The use case still succeeds and attempts notification for each revoked session. |
| A new user has been created | The publisher is called | `identity.user.created` contains public user data and is distinct from `identity.user.registered`. |
