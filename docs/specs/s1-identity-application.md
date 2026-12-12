# S1 — Identity application

This contract covers [TKT-S1-02](https://github.com/rickneves15/nyxo/issues/34) within [SPEC-S1](https://github.com/rickneves15/nyxo/issues/22). It is the integration contract for the [infrastructure](https://github.com/rickneves15/nyxo/issues/35), [presentation](https://github.com/rickneves15/nyxo/issues/36), and [operator seed](https://github.com/rickneves15/nyxo/issues/37) tickets.

## Use cases

| Use case | Input | Success |
| --- | --- | --- |
| `LoginUseCase` | `LoginInput` (`Email` and plaintext password) and request device/IP metadata | Creates a session. The body is `{ accessToken, user }`. |
| `RefreshUseCase` | The refresh token from the cookie | Revokes the original session and creates a new one with a new ID, digest, and expiration. The body is `{ accessToken }`. |
| `GetMeUseCase` | The refresh token from the cookie | Returns `UserPublic` (`id`, `email`, `userType`). It does not write, issue tokens, or update the cookie. |
| `LogoutUseCase` | Session ID from verified access-token claims | Revokes that session; repeating the operation is safe. |
| `RevokeSessionUseCase` | `RevokeSessionInput` and an authenticated session from verified access-token claims | An omitted ID revokes the caller's session; `null` revokes all sessions for the caller; a supplied ID revokes that session only when owned by the caller. Unknown, foreign, and already-revoked targets are no-ops. |

`IdentityService` delegates to the five use cases. Expected failures use the application's `Result` type. Login returns `InvalidCredentialsError` for an unknown email or wrong password, and `UserInactiveError` for correct credentials on an inactive account. Refresh and session lookup distinguish unknown tokens, revoked sessions, and expired sessions. An inactive user cannot refresh or resume a session.

### Presentation boundary

On successful login or refresh, `body` is the response DTO; the separate `refreshToken` and `refreshExpiresAt` values are for the HTTP-only cookie. The controller must not serialize the whole application result. Cookie writes and clears remain in presentation. `GET /v1/auth/me` follows [decision 0003](../decisions-log.md#0003--get-v1authme-defined-as-a-non-rotating-session-check-distinct-from-post-v1authrefresh) and works with the refresh cookie alone, including during SSR.

### Infrastructure boundary

- Keep bcrypt for user passwords. Persist and look up a hex SHA-256 digest of the exact refresh token. The digest binds a presented token to one issued session; the original token must not be persisted or logged. The token issuer must sign the refresh token with the new session ID so that every replacement has a different token. Set the JWT expiration from the supplied session expiration. The access token includes `sub`, `email`, `userType`, and `sessionId`.
- `IdentitySessionRepository.rotate` must revoke and insert in one transaction. The revoke must conditionally accept only a still-valid current session. A failed insert must roll back revocation. If the session was consumed concurrently, the loser returns no tokens. Retain revoked sessions until they expire so a lookup can distinguish a replay from an unknown token.
- `revokeOnce` checks the owner when supplied; it and `revokeAllOnce` return only sessions they changed. Serialize rotation and revoke-all for the same owner, so revoke-all also revokes a replacement if rotation committed first. Use a common per-user lock or an equivalent storage guarantee.
- After revocation commits, `SessionRevokedHandler` publishes `identity.session.revoked` for each changed session from logout or explicit revocation. The publisher is a local notification boundary and must not make a committed operation fail. Token rotation does not publish that notification. `UserCreatedHandler` publishes `identity.user.created` after actual user creation; the seed must invoke it only on insert, not on an idempotent rerun or login. `identity.user.registered` remains a separate event.
