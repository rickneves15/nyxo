# SPEC-09: Logger, request context, and utilities (Core Shared Kernel)

**Status:** Ready
**Context:** `shared`
**Related ClickUp task:** https://app.clickup.com/t/868jj87ax
**Related docs:** —

---

## 1. Context

Cross-cutting infra used by all bounded contexts: a Pino logger with sensitive-field redaction, `RequestContext` via `AsyncLocalStorage` (propagates `requestId`/`userId` without manually threading a parameter through the whole call chain), and pure utilities (`slug`, `cursor` for pagination, `date`).

## 2. Out of Scope

- `LoggingInterceptor` itself is shown here as a reference consumer, but its full spec (HTTP guards) belongs to SPEC-24 (IAM-008)
- Any utility specific to a single bounded context (e.g., reading-progress calculation) — only the generic ones here

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given an HTTP request arrives at the API
When the LoggingInterceptor runs `RequestContext.run({ requestId, userId }, ...)`
Then any code executed within that call chain (including logs) has access to the same requestId/userId without receiving them as a parameter
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Logging an object with `password`/`token` | `logger.info({ password: '123' }, 'msg')` | log is emitted | field appears as `[REDACTED]`, never the real value |
| `RequestContext.get()` outside a request | called outside `AsyncLocalStorage.run` | `RequestContext.getRequestId()` | returns `'no-context'`, doesn't throw |

### 3.3 Edge Cases

- `generateSlug` strips accents via `normalize('NFD')` + regex — `'Ação & Aventura'` → `'acao-aventura'`
- `encodeCursor`/`decodeCursor` must be exact inverses (round-trip) — used throughout the project's cursor-based pagination
- In production, logs are plain JSON (no `pino-pretty`) — the format required by Render/observability

## 4. Contract

### 4.1 Endpoint / Event

_N/A — internal infrastructure._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A_

### 4.5 Response (Errors)

_N/A_

## 5. Acceptance Criteria

- [ ] Development: logs formatted with colors (`pino-pretty`)
- [ ] Production: JSON logs, one line per event
- [ ] `password`, `passwordHash`, `token`, `refreshToken`, `secret`, `Authorization` header never appear in plain text in logs
- [ ] `RequestContext.get()` returns the correct context even in nested async code
- [ ] `generateSlug('Manga X: The Beginning!')` → `'manga-x-the-beginning'`
- [ ] `generateSlug('Ação & Aventura')` → `'acao-aventura'`
- [ ] `encodeCursor`/`decodeCursor` are inverse functions (round-trip test)
- [ ] `isPast()`/`addDays()`/`addHours()` correct for edge cases (midnight, month change)
- [ ] `pnpm ci:check` doesn't allow any `console.log` (Biome rule already configured in SPEC-04)
- [ ] `X-Request-Id` header present on every API response
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — N/A
- [ ] E2E test for endpoint (if applicable) — verify the `X-Request-Id` header is present in a simple e2e test

## 6. Implementation Notes

- `generateSlug` is currently used only by `Team.slug` (`domain-model.md` §5.1) — `Serie` has no slug (see decision 0011 in `decisions-log.md`)
- The `LoggingInterceptor` usage reference is here, but the full HTTP guards/interceptors spec lives in SPEC-24
- `RequestContext` includes an optional `teamId` for future use in contexts where the user is acting "as" a specific team
