# SPEC-04: Configure Biome in nyxo-api and nyxo-web

**Status:** Ready
**Context:** `shared`
**Related ClickUp task:** https://app.clickup.com/t/868jj876j
**Related docs:** —

---

## 1. Context

With no monorepo, each repository (`nyxo-api`, `nyxo-web`) has its own independent Biome configuration, but with the same rules. Biome replaces ESLint + Prettier in both projects.

## 2. Out of Scope

- CI/CD (SPEC-06) — this spec covers only local lint/format and pre-commit
- Domain-specific lint rules (e.g., forbidding imports between bounded contexts) — out of scope for Biome at this stage

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given Biome is configured in both repositories
When a developer runs `pnpm ci:check`
Then the command passes with no errors on code that is already correctly formatted/linted
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| `console.log` in code | `.ts` file with `console.log` | `pnpm ci:check` | fails (`suspicious.noConsole: error`) |
| Commit with unformatted code | pre-commit hook installed | `git commit` | hook runs `lint-staged`, blocks if not auto-fixable |

### 3.3 Edge Cases

- `noExplicitAny` is `warn`, not `error` — doesn't block commits, but shows up in `pnpm check`
- Ignored directories: `node_modules`, `dist` (api) / `.next`, `out` (web), and `src/infra/database/migrations` (api — generated migrations should not be reformatted)

## 4. Contract

### 4.1 Endpoint / Event

_N/A — development tooling, no endpoint._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A_

### 4.5 Response (Errors)

_N/A_

## 5. Acceptance Criteria

- [ ] `pnpm ci:check` in `nyxo-api` fails on `console.log`, an unused variable, or an unused import
- [ ] `pnpm ci:check` in `nyxo-web` fails under the same conditions
- [ ] Pre-commit hook (husky + lint-staged) installed in both repos
- [ ] Commit with `console.log` → blocked by the hook
- [ ] VSCode formats on save (`.vscode/settings.json` with `biomejs.biome` as the default formatter) in both
- [ ] No ESLint or Prettier dependency in either repo
- [ ] Unit tests cover all scenarios in §3 — N/A (pure tooling)
- [ ] Integration test for repository (if applicable) — N/A
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

- Same `biome.json` "shape" in both repos, only the ignored directories differ
- `quoteStyle: single`, `semicolons: asNeeded`, `trailingCommas: all` — style convention for the whole project
- Standardized scripts in both `package.json` files: `check`, `ci:check`, `format`, `lint`
