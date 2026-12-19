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

On successful login or refresh, `value.body` is the response DTO; the separate `value.refreshToken` and `value.refreshExpiresAt` are for the HTTP-only cookie. The controller must not serialize the whole `Either` or its full success value. The [HTTP adapters](https://github.com/rickneves15/nyxo/issues/36) live in `apps/api/src/infra/http/controllers/identity/`. The cookie adapter lives in `infra/http/cookies/`, bearer authentication in `infra/auth/`, and OpenAPI route metadata in `infra/http/openapi/identity.openapi.ts`, following [ADR-008](../../adr/ADR-008-api-infrastructure-layout.md). Public JSON body schemas are shared through `@nyxo/types`; internal application inputs and cookie credentials stay in the API. Scalar at `GET /v1/docs` reads `GET /v1/openapi.json`.

| Route | Input | Success |
| --- | --- | --- |
| `POST /v1/auth/login` | JSON `{ email, password }` | `200`, `{ accessToken, user }`, sets the refresh cookie |
| `POST /v1/auth/refresh` | Refresh cookie | `200`, `{ accessToken }`, replaces the refresh cookie |
| `GET /v1/auth/me` | Refresh cookie | `200`, `UserPublic`; no session or cookie updates |
| `POST /v1/auth/logout` | Bearer access token | `204`, revokes the current session and clears the refresh cookie |
| `POST /v1/auth/revoke-all` | Bearer access token | `204`, revokes all sessions owned by the authenticated user and clears the refresh cookie |

Malformed login input returns `400`, including invalid JSON or an empty body sent as `application/json`; invalid credentials, tokens, and unavailable sessions return `401`. Both errors include `statusCode`, `error`, and `message` as described by the shared Zod schemas and OpenAPI. The global guard requires a Bearer access token backed by an active session and user on protected routes. Login, refresh, and `/me` bypass the Bearer check and authenticate through their own inputs. The existing `/v1/health` probe remains public. As defined in [decision 0003](../decisions-log.md#0003--get-v1authme-defined-as-a-non-rotating-session-check-distinct-from-post-v1authrefresh), `/me` works with the refresh cookie alone. Browsers only send the cookie under `/v1/auth`; a Next.js page request outside that path cannot forward it for SSR. Browser-to-Next.js session forwarding belongs to the web integration.

The refresh cookie defaults to `refresh_token` (`REFRESH_COOKIE_NAME`), with `HttpOnly`, `Secure`, `SameSite=Lax`, and `Path=/v1/auth`. Issuing and clearing the cookie use the same attributes. Its maximum age follows the session expiry. Custom names can use `__Secure-`; `__Host-` requires `Path=/` and is incompatible with this cookie. Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` to different values, each at least 32 characters, to issue tokens. `ACCESS_TOKEN_TTL` defaults to `15m` and `REFRESH_TOKEN_TTL` to `7d`.

### Infrastructure boundary

- Keep the database schema and persistence types in the API, as specified by [ADR-007](../../adr/ADR-007-shared-http-contracts.md). `DatabaseModule` provides the Drizzle Identity repositories from `apps/api/src/infra/database/drizzle/repositories/identity/`. The base Identity repository ports remain in its enterprise layer; the transactional session port lives in `application/repositories/`. `HttpModule` wires the Identity use cases, while `AuthModule` registers the global guard.
- Keep bcrypt for user passwords. Supply the same `DigestRefreshToken` implementation to `SessionIssuer` and `RefreshSessionLookup`. It must return the hex SHA-256 digest of the exact refresh token. The digest binds a presented token to one issued session; the original token must not be persisted or logged. The token issuer must sign the refresh token with the new session ID so that every replacement has a different token. Set the JWT expiration from the supplied session expiration. The access token includes `sub`, `email`, `userType`, and `sessionId`.
- `application/repositories/identity-session.repository.ts` extends the base session repository. Its `rotate` operation must revoke and insert in one transaction. The revoke must conditionally accept only a still-valid current session. A failed insert must roll back revocation. If the session was consumed concurrently, the loser returns no tokens. Retain revoked sessions until they expire so a lookup can distinguish a replay from an unknown token.
- `revokeOnce` checks the owner when supplied; it and `revokeAllOnce` return only sessions they changed. Serialize rotation and revoke-all for the same owner, so revoke-all also revokes a replacement if rotation committed first. Use a common per-user lock or an equivalent storage guarantee.
- The publishers in `application/events/` send their domain events through an injected `PublishDomainEvent` callback from the API core. They do not register subscribers or provide an event bus.
- After revocation commits, `SessionRevokedPublisher` attempts to publish `identity.session.revoked` for each changed session from logout or explicit revocation. The S1 HTTP module sends these events to the API log; this slice has no event subscribers. A publication failure must not fail the operation or prevent attempts for the remaining sessions. Report delivery errors in the publisher adapter. Token rotation does not publish that notification. `UserCreatedPublisher` publishes `identity.user.created` after actual user creation; the seed must invoke it only on insert, not on an idempotent rerun or login. `identity.user.registered` remains a separate event.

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
