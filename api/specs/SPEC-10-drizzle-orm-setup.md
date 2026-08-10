# SPEC-10: Configure Drizzle ORM and the database connection

**Status:** Ready
**Context:** `shared` (`src/infra/database/`)
**Related ClickUp task:** https://app.clickup.com/t/868jj87c6
**Related docs:** `docs/adr/ADR-002-neon-database.md`, `docs/adr/ADR-003-drizzle-over-prisma.md`

---

## 1. Context

Sets up the Drizzle ORM client against Neon (serverless PostgreSQL), a global NestJS module (`DatabaseModule`) that exposes the typed `db` instance to every repository.

**⚠️ Important correction:** ClickUp task `[11] DB-001` describes the setup using `drizzle-orm/node-postgres` + `pg.Pool` — this **contradicts `ADR-002-neon-database.md`**, which explicitly decided on `@neondatabase/serverless` with the HTTP driver (`drizzle-orm/neon-http`) for the API, and the WebSocket driver (`neon-serverless`) only for BullMQ workers that need long-lived transactions. This spec uses the correct setup per the ADR; **the ClickUp task needs to be corrected** so it doesn't lead to the wrong implementation.

## 2. Out of Scope

- Table schemas per bounded context (SPEC-11 to SPEC-15)
- BullMQ/Redis setup (out of scope for this spec — mentioned only because of ADR-002)
- Data seeding

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given DATABASE_URL points to a valid Neon instance
When the application starts and imports `db` from `infra/database/drizzle/client.ts`
Then `db.query.users.findMany()` (and equivalents) work with full type inference, via the HTTP driver
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Invalid/unreachable `DATABASE_URL` | wrong connection string | app starts | crash with a clear error on the first query, no silent hang |
| `NODE_ENV=test` | running tests | client is initialized | uses `DATABASE_URL_TEST`, never the dev/production database |

### 3.3 Edge Cases

- The HTTP driver (`neon-http`) doesn't keep a persistent connection — each query is an HTTP request; there's no "pool" in the traditional `pg` sense
- Long-lived transactions (e.g., BullMQ workers) need the `neon-serverless` driver (WebSocket) instead of `neon-http` — a separate client, not the same `db` used by HTTP controllers
- `drizzle-kit` (migrations/studio) keeps working via the standard Postgres connection string — it doesn't need the HTTP driver for this

## 4. Contract

### 4.1 Endpoint / Event

_N/A — connection infrastructure, no HTTP endpoint._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A_

### 4.5 Response (Errors)

_N/A — connection errors propagate as native exceptions from the Neon driver._

## 5. Acceptance Criteria

- [ ] `pnpm db:generate` generates a migration in `drizzle/migrations/`
- [ ] `pnpm db:migrate` applies migrations to an empty Neon database with no errors
- [ ] `pnpm db:studio` opens Drizzle Studio
- [ ] `db.query.<table>.findMany()` with full type inference (typed schema)
- [ ] `DatabaseModule` is `@Global()` — no need to reimport it in every context module
- [ ] Tests use `DATABASE_URL_TEST` automatically when `NODE_ENV=test`
- [ ] Queries logged in development, silent in production
- [ ] The client uses `@neondatabase/serverless` + `drizzle-orm/neon-http` (not `pg`/`node-postgres`) — **fix ClickUp task `[11] DB-001` to reflect this**
- [ ] Unit tests cover all scenarios in §3 — N/A (infra connection, covered by integration tests)
- [ ] Integration test for repository (if applicable) — smoke test of a real query against `DATABASE_URL_TEST`
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

```typescript
// src/infra/database/drizzle/client.ts
import { drizzle } from 'drizzle-orm/neon-http'
import { neon } from '@neondatabase/serverless'
import { env } from '@/shared/config/env'
import * as schema from './schema'

const connectionString = env.NODE_ENV === 'test' ? env.DATABASE_URL_TEST! : env.DATABASE_URL
const sql = neon(connectionString)

export const db = drizzle(sql, { schema, logger: env.NODE_ENV === 'development' })
export type DB = typeof db
```

- `DatabaseModule` (`@Global()`) exposes `db` via the `DB_TOKEN` token (`Symbol('DRIZZLE_DB')`), injected into repositories with `@Inject(DB_TOKEN)`
- `drizzle.config.ts` at the root of `nyxo-api` keeps using the standard connection string (`dbCredentials.url`), independent of the HTTP driver used at runtime
- BullMQ workers (outside this spec) must instantiate a **separate** client with `drizzle-orm/neon-serverless` + `Pool` from `@neondatabase/serverless` (WebSocket) to support transactions — never reuse the HTTP client for this
