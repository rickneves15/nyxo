# SPEC-03: Initialize two separate repositories (nyxo-api and nyxo-web)

> Historical spec. See the [current workspace foundation](../../../specs/s0-foundation.md) and [API layout](../../../adr/ADR-008-api-infrastructure-layout.md) before reusing any directory guidance from this document.

**Status:** Ready
**Context:** `shared` (affects all bounded contexts — project setup)
**Related ClickUp task:** https://app.clickup.com/t/868jj8766
**Related docs:** `docs/adr/ADR-001-multi-repo.md`, `docs/CONTEXT.md`

---

## 1. Context

NYXO uses two completely independent repositories — `nyxo-api` (NestJS + FastifyAdapter + Drizzle) and `nyxo-web` (Next.js 15 App Router) — with no monorepo, per `ADR-001-multi-repo.md`. This is the project's first implementation task and blocks everything else: it defines the folder structure per bounded context (`enterprise/application/infra/presentation`) that the entire backend follows, and the route groups that the entire frontend follows.

## 2. Out of Scope

- Biome configuration (SPEC-04), environment variables (SPEC-05), CI/CD (SPEC-06) — each is its own task
- Database schema / Drizzle config (SPEC-10)
- Any real domain logic — skeleton and `/health` only

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given both repositories have been initialized per the defined structure
When a developer runs `pnpm dev` in nyxo-api and nyxo-web separately
Then nyxo-api comes up on port 3001 and nyxo-web on port 3000, with no errors and no cross-dependency
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Accidental cross-dependency | `nyxo-web/package.json` | dev tries to import something from `nyxo-api` | Build fails — there must be no import path between the repos |

### 3.3 Edge Cases

- No `workspace:` protocol between the two repos — they are fully isolated `npm`/`pnpm` projects
- If a need for shared types arises in the future: publish as a separate npm package, never via monorepo/workspace

## 4. Contract

### 4.1 Endpoint / Event

```
GET /v1/health
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | ✅ |
| everyone else | ✅ (public endpoint, no guard) |

### 4.3 Request

_No body._

### 4.4 Response (Success)

```json
{ "status": "ok" }
```

### 4.5 Response (Errors)

_No errors expected — liveness check endpoint._

## 5. Acceptance Criteria

- [ ] `nyxo-api`: `pnpm dev` starts NestJS + FastifyAdapter on port 3001
- [ ] `GET /v1/health` returns `{ status: "ok" }` with 200
- [ ] `src/domains/<context>/{enterprise,application,infra,presentation}` structure created for all 8 bounded contexts (identity, catalog, production, collaboration, publishing, reading, + placeholders for ingestion/analytics/ai, post-V1)
- [ ] `nyxo-api`'s `package.json` has `dev`, `build`, `test`, `db:generate`, `db:migrate`, `db:studio` scripts
- [ ] `nyxo-web`: `pnpm dev` starts Next.js 15 on port 3000
- [ ] Route groups `(auth)`, `(reader)`, `(production)`, `(team)`, `(admin)` created with placeholders
- [ ] Dark mode working via `next-themes` from the initial commit
- [ ] No cross-references between the two `package.json` files
- [ ] Unit tests cover all scenarios in §3 (N/A for this task — pure infra, no domain logic)
- [ ] Integration test for repository (if applicable) — N/A
- [ ] E2E test for endpoint (if applicable) — smoke test of `GET /v1/health`

## 6. Implementation Notes

- `main.ts` uses `NestFactory.create<NestFastifyApplication>` with `FastifyAdapter`, `setGlobalPrefix('v1')`, CORS restricted to `nyxo-web`'s origin
- `nyxo-web` consumes `nyxo-api` exclusively via HTTP REST — response types are kept manually in sync (`src/shared/types/api.ts`), with no automatic OpenAPI generation at this stage
- See the actual ClickUp task for the full directory tree of both repos
