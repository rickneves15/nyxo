# SPEC-06: Independent CI/CD for nyxo-api and nyxo-web

**Status:** Ready
**Context:** `shared`
**Related ClickUp task:** https://app.clickup.com/t/868jj877e
**Related docs:** —

---

## 1. Context

Two repos, two completely independent GitHub Actions pipelines (`nyxo-api`: lint → test → build → deploy; `nyxo-web`: lint → build → deploy). The deploy steps remain `TODO` until a provider is chosen (D-01, already resolved: Render for the API, Vercel for the Web).

## 2. Out of Scope

- Actual configuration of deploy secrets on Render/Vercel (outside the repo, in the providers' dashboards)
- Preview deployments per PR (can be V2)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a PR is opened against `main` in either repo
When the CI pipeline runs
Then lint, test (api), and build pass before the PR can be merged
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Code with `console.log` | PR with a lint violation | `lint` job runs | fails, blocks merge |
| Broken integration test | PR breaks a test that uses real Postgres/Redis | `test` job (nyxo-api) | fails, blocks merge |
| `next build` with a type error | PR with a TS error | `build` job (nyxo-web) | fails, blocks merge |

### 3.3 Edge Cases

- The `test` job (nyxo-api) only exists in that repo — nyxo-web has no integration tests against a database at this stage
- The `pnpm store` cache must persist between runs (verify the speed gain on the second run)
- Deploy only runs on push to `main`, never on a PR

## 4. Contract

### 4.1 Endpoint / Event

_N/A — CI pipeline, no HTTP endpoint._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A_

### 4.5 Response (Errors)

_N/A_

## 5. Acceptance Criteria

- [ ] `nyxo-api`: `lint` job fails on `console.log`/explicit `any`
- [ ] `nyxo-api`: `test` job runs with PostgreSQL 16 + Redis 7 as service containers, migrates the database before tests
- [ ] `nyxo-api`: `build` job confirms `pnpm build` runs with no errors
- [ ] `nyxo-web`: `lint` + `build` jobs work, with sample `NEXT_PUBLIC_*` values
- [ ] No hardcoded secrets in the workflow YAML — everything via GitHub Secrets
- [ ] CI badge in each repo's README
- [ ] `deploy` steps present but with a `TODO` placeholder (Render/Vercel configured outside this spec)
- [ ] Unit tests cover all scenarios in §3 — N/A (pipeline, not application code)
- [ ] Integration test for repository (if applicable) — covered by the `test` job itself
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

- Node 22, pnpm 9, `checkout@v4` / `setup-node@v4` / `pnpm/action-setup@v4` actions
- `nyxo-api` uses GitHub Actions service containers for Postgres/Redis — not Docker Compose
- Test secrets (`JWT_ACCESS_SECRET`, etc.) are fixed placeholder values in the workflow, not the real ones
