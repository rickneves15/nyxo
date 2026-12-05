# SPEC-05: Configure environment variables (nyxo-api and nyxo-web)

**Status:** Ready
**Context:** `shared`
**Related ClickUp task:** https://app.clickup.com/t/868jj876z
**Related docs:** —

---

## 1. Context

Each repository validates its own environment variables at startup — fail-fast instead of obscure runtime errors. `nyxo-api` uses plain Zod; `nyxo-web` uses `@t3-oss/env-nextjs` (separates `server`/`client`, essential in the App Router to avoid leaking secrets into the client bundle).

## 2. Out of Scope

- The `nyxo-api`/`nyxo-web` boot processes themselves (SPEC-07, SPEC-08) — this spec only defines the env schema
- Real production secrets (managed outside the repository, via the Render/Vercel dashboard)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given all required env vars are present and valid
When the application starts (`nyxo-api` or `nyxo-web`)
Then boot proceeds normally, with no warnings
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Missing `DATABASE_URL` | `.env` without this variable | `nyxo-api` starts | Immediate crash with a Zod error listing the missing field |
| Short `JWT_ACCESS_SECRET` | secret with < 32 chars | `nyxo-api` starts | Immediate crash (Zod `.min(32)` validation failure) |
| Missing `NEXT_PUBLIC_API_URL` | `nyxo-web` build | `next build` | Build fails (invalid client env) |

### 3.3 Edge Cases

- `NEXT_PUBLIC_*` variables are embedded in the client bundle at build time — never put secrets under this prefix
- `DATABASE_URL_TEST` is optional (only used in CI/integration tests)

## 4. Contract

### 4.1 Endpoint / Event

_N/A — configuration validation at process startup._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A_

### 4.5 Response (Errors)

_N/A — failure is a process crash at startup, not an HTTP response._

## 5. Acceptance Criteria

- [ ] `nyxo-api` refuses to start with `DATABASE_URL` missing, error lists the field
- [ ] `nyxo-api` refuses to start with `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET` < 32 characters
- [ ] `nyxo-web` refuses to build with `NEXT_PUBLIC_API_URL` missing
- [ ] No hardcoded secrets in either repo's source code
- [ ] Complete, commented `.env.example` in both repos
- [ ] `.gitignore` includes `.env`, `.env.local`, `.env.*.local` in both
- [ ] Unit tests cover all scenarios in §3 — Zod schema validation with valid/invalid cases
- [ ] Integration test for repository (if applicable) — N/A
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

- `nyxo-api`: single Zod schema in `src/shared/config/env.ts`, exported as the already-parsed `env` (`envSchema.parse(process.env)`) — fails immediately on import if invalid
- `nyxo-web`: `createEnv` from `@t3-oss/env-nextjs` in `src/env.ts`, with explicit `server`/`client`/`runtimeEnv`
- Variables covered (nyxo-api): `DATABASE_URL(_TEST)`, `REDIS_URL`, `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET`, `RESEND_API_KEY`/`RESEND_FROM_EMAIL`, `STORAGE_*` (R2), `APP_URL`/`API_URL`, `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`GOOGLE_REDIRECT_URI`
