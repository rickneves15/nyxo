# SPEC-08: Initialize nyxo-web (standalone Next.js)

**Status:** Ready
**Route group:** `(auth)` `(reader)` `(production)` `(team)` `(admin)` — all of them, this is the base setup
**Related ClickUp task:** https://app.clickup.com/t/868jj879a
**Related docs:** `web/docs/prd-web.md`

---

## 1. Context

Next.js 15 App Router bootstrap in `nyxo-web`, with Tailwind + Shadcn/ui, React Query, dark mode, and the typed `api-client.ts` that every feature consumes. Blocks the entire frontend.

**Correction note:** the route tree originally described in the ClickUp task uses pre-rename naming (`works/[workId]`, `read/[workId]/[chapterId]`) and no longer reflects the actual structure defined in `prd-web.md`. This spec uses the **current** tree (Serie/ChapterRelease, routes confirmed in `prd-web.md`), not the original ClickUp one.

## 2. Out of Scope

- Actual page content — this is only placeholders + structure
- `SocketProvider`/WebSocket (SPEC-54/FE-PROD-001)
- Feature-specific Shadcn/ui components

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given the nyxo-web project has been initialized per this spec
When a developer runs `pnpm dev`
Then Next.js comes up on port 3000, dark mode respects prefers-color-scheme, and every placeholder route loads with no 500 error
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Nonexistent route | user hits an unmapped URL | Next.js resolves routing | a custom `not-found.tsx` is shown, not Next's default 404 |
| Expired token on a call | `api-client.ts` gets a 401 | internal `get`/`post` | tries `POST /v1/auth/refresh` once; if it fails, propagates the original error |

### 3.3 Edge Cases

- Dark mode: the first visit respects `prefers-color-scheme`, a manual toggle persists (via `next-themes`)
- `api-client.ts` should never be called directly from inside UI components — always via `features/*/hooks` hooks

## 4. Contract

### 4.1 Route

```
Route groups: (auth) (reader) (production) (team) (admin)
```

### 4.2 API Dependencies

_N/A in this spec — only the `api-client.ts` skeleton is created, no real calls yet._

### 4.3 Props / Params

_N/A — placeholder pages with no dynamic params resolved yet._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Placeholder | any route, at this stage | `<div>Placeholder — {route name}</div>` |
| Error (404) | unmapped route | custom `not-found.tsx` |

## 5. Acceptance Criteria

- [ ] `pnpm dev` starts on port 3000 with no errors
- [ ] Route group structure created with placeholders: `(auth)/{login,register,verify-email,forgot-password,reset-password}`, `(reader)/{browse,series/[serieId],chapter/[chapterReleaseId]}`, `(production)/{dashboard,tasks,teams/[teamId]/releases,releases/[releaseId]}`, `(team)/teams/[teamId]/settings/{members,partnerships}`, `(admin)/{catalog,applications,corrections}`
- [ ] Dark mode respects `prefers-color-scheme` on first visit; the toggle persists across reloads
- [ ] `api-client.ts` compiles with no TS errors, with generic `get<T>`/`post<T>` and automatic refresh on 401
- [ ] `robots.txt` under `/public`
- [ ] Custom `not-found.tsx` (not Next's default 404)
- [ ] `biome.json` aligned with `nyxo-api`'s (SPEC-04)
- [ ] `.env.example` with `NEXT_PUBLIC_API_URL`/`NEXT_PUBLIC_APP_URL`
- [ ] `pnpm build` with no type errors
- [ ] Responsive: works at 375px viewport — placeholders don't break the layout on mobile
- [ ] Keyboard accessible — N/A at this stage (no real interactivity yet)
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4 — N/A (pure placeholders)

## 6. Implementation Notes

- `next.config.ts`: `images.remotePatterns` already configured for `**.r2.cloudflarestorage.com` (R2 assets)
- `api-client.ts`: access token kept in memory (not localStorage), refresh via an HTTP-only cookie at `POST /v1/auth/refresh`
- Routes fixed in this spec vs. the original ClickUp task — see the correction note in section 1
