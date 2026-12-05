# SPEC-07: Initialize nyxo-api (standalone NestJS)

**Status:** Ready
**Context:** `shared`
**Related ClickUp task:** https://app.clickup.com/t/868jj8789
**Related docs:** `docs/CONTEXT.md`

---

## 1. Context

NestJS bootstrap in `nyxo-api` with FastifyAdapter, global guards (JWT + RBAC), Zod validation pipes, a standardized exception filter, and a health check. This is the skeleton on which all backend modules (Identity, Catalog, Production, Collaboration, Publishing, Reading) are built — it blocks the rest of the backend.

## 2. Out of Scope

- Drizzle schema / real database connection (SPEC-10 to SPEC-15)
- Authentication guards with real JWT logic (SPEC-24 — here only the guard structure exists, without actually validating a token)
- Any domain bounded context

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given the nyxo-api project has been initialized per this spec
When a developer runs `pnpm dev`
Then NestJS comes up on port 3001 using FastifyAdapter, and `GET /v1/health` responds 200
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Error with no specific handler | route throws an unhandled exception | request reaches `HttpExceptionFilter` | standardized response `{ error: { code, message }, meta: { requestId } }` |
| `NODE_ENV=production` | an internal error occurs | the error response is built | no stack trace exposed to the client |

### 3.3 Edge Cases

- `reflect-metadata` must be the first import in `main.ts` — decorators don't work without it
- Graceful shutdown: `app.enableShutdownHooks()` needs to drain active connections before exiting on `SIGTERM` (important on Render, which sends SIGTERM on deploys)
- Rate limiting uses Redis as its store (not in-memory) to survive process restarts

## 4. Contract

### 4.1 Endpoint / Event

```
GET /v1/health
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | ✅ (route marked `@Public()`, bypasses `JwtAuthGuard`) |

### 4.3 Request

_No body._

### 4.4 Response (Success)

```json
{
  "status": "ok",
  "timestamp": "2026-07-05T12:00:00.000Z",
  "version": "0.1.0"
}
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 500 | INTERNAL_ERROR | unhandled exception in any route (generic `HttpExceptionFilter` format) |

## 5. Acceptance Criteria

- [ ] `pnpm dev` starts NestJS on port 3001, with no errors
- [ ] `GET /v1/health` returns 200 with `status`, `timestamp`, `version`
- [ ] Every response includes an `X-Request-Id` header (via `LoggingInterceptor`)
- [ ] Errors with no handler → standardized format with `requestId` in the metadata
- [ ] `NODE_ENV=production` → no stack traces in error responses
- [ ] CORS restricted to `APP_URL`'s origin
- [ ] Graceful shutdown on receiving `SIGTERM`
- [ ] `Server: fastify` header confirms FastifyAdapter is active
- [ ] `domains/<context>/{enterprise,application,infra,presentation}` structure created for the 6 MVP contexts (identity, catalog, production, collaboration, publishing, reading)
- [ ] `pnpm build` generates `dist/` with no TypeScript errors
- [ ] Unit tests cover all scenarios in §3 — N/A at this level (pure infra)
- [ ] Integration test for repository (if applicable) — N/A
- [ ] E2E test for endpoint (if applicable) — smoke test of `GET /v1/health`

## 6. Implementation Notes

- Global `APP_GUARD`: `JwtAuthGuard` + `RolesGuard`, in that order, registered in `AppModule`
- `ZodValidationPipe` globally replaces NestJS's default `class-validator` — all DTOs use Zod schemas, not decorated classes
- `@fastify/cookie` and `@fastify/helmet` registered at bootstrap, before any route
- Standard scripts: `dev`, `build`, `start`, `test` (vitest), `test:e2e`, `db:generate/migrate/studio/seed`, `check`/`ci:check` (biome)
