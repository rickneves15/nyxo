# NYXO Web — Technical Architecture
## nyxo-web/docs/spec-web.md

**Version:** 1.0
**Last updated:** May 2026
**Stack:** Next.js 15 (App Router), TypeScript strict, Tailwind + Shadcn/ui

> This document defines HOW the frontend is built. For WHAT it shows, see `prd-web.md`.
> For business rules, see `nyxo/docs/prd.md` and `nyxo/docs/domain-model.md`.

---

## Table of Contents

1. [Stack Reference](#1-stack-reference)
2. [Project Structure](#2-project-structure)
3. [Routing & Layouts](#3-routing--layouts)
4. [API Client](#4-api-client)
5. [Auth Implementation](#5-auth-implementation)
6. [WebSocket Client](#6-websocket-client)
7. [Reader Implementation](#7-reader-implementation)
8. [Environment Variables](#8-environment-variables)
9. [Testing Strategy](#9-testing-strategy)
10. [CI/CD](#10-cicd)
11. [Build Sequence](#11-build-sequence)

---

## 1. Stack Reference

| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | Next.js 15 | App Router |
| Language | TypeScript 5.x strict | |
| Styling | Tailwind CSS + Shadcn/ui | Dark mode primary |
| Server state | TanStack Query (React Query) | |
| Forms | React Hook Form + Zod | Schemas mirror API DTOs |
| Realtime | Socket.io client | |
| Error Tracking | Sentry (`@sentry/nextjs`) | |
| Theme | next-themes or custom CSS variables | |
| Testing | Vitest + React Testing Library | |
| Linting | Biome | |
| Deploy | Vercel | |
| Package manager | pnpm | |

---

## 2. Project Structure

```
nyxo-web/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   ├── globals.css
│   │   │
│   │   ├── (auth)/
│   │   │   ├── layout.tsx
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── verify-email/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   ├── reset-password/page.tsx
│   │   │   └── apply/page.tsx
│   │   │
│   │   ├── (reader)/
│   │   │   ├── layout.tsx
│   │   │   ├── browse/page.tsx
│   │   │   ├── series/[serieId]/page.tsx
│   │   │   ├── series/[serieId]/chapter/[chapterNumber]/page.tsx
│   │   │   ├── chapter/[chapterReleaseId]/page.tsx
│   │   │   ├── chapter/[chapterReleaseId]/[pageNumber]/page.tsx
│   │   │   └── library/page.tsx
│   │   │
│   │   ├── (production)/
│   │   │   ├── layout.tsx               ← requires auth + team membership
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── tasks/page.tsx
│   │   │   ├── teams/[teamId]/releases/page.tsx
│   │   │   ├── releases/[releaseId]/page.tsx
│   │   │   ├── releases/[releaseId]/publish/page.tsx
│   │   │   └── notifications/page.tsx
│   │   │
│   │   ├── (team)/
│   │   │   ├── layout.tsx               ← public profile; settings require team_admin
│   │   │   ├── teams/[teamId]/page.tsx
│   │   │   └── teams/[teamId]/settings/
│   │   │       ├── members/page.tsx
│   │   │       ├── partnerships/page.tsx
│   │   │       └── workflows/page.tsx
│   │   │
│   │   └── (admin)/
│   │       ├── layout.tsx               ← requires platform_admin
│   │       ├── series/page.tsx
│   │       ├── series/[serieId]/relationships/page.tsx
│   │       ├── queue/page.tsx
│   │       └── users/page.tsx
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   ├── RegisterForm.tsx
│   │   │   │   └── GoogleAuthButton.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts
│   │   │   │   └── useSession.ts
│   │   │   └── schemas/
│   │   │       └── auth.schema.ts
│   │   │
│   │   ├── reader/
│   │   │   ├── components/
│   │   │   │   ├── PagesReader.tsx
│   │   │   │   ├── LongStripReader.tsx
│   │   │   │   ├── WesternReader.tsx
│   │   │   │   ├── ReleaseSwitcher.tsx
│   │   │   │   ├── ReaderTopBar.tsx
│   │   │   │   └── ReaderSettingsPanel.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useChapterRelease.ts
│   │   │   │   ├── useReaderNavigation.ts
│   │   │   │   └── useReadingProgress.ts
│   │   │   └── schemas/
│   │   │
│   │   ├── production/
│   │   │   ├── components/
│   │   │   │   ├── WorkflowBoard.tsx
│   │   │   │   ├── ReleaseCard.tsx
│   │   │   │   ├── TaskCard.tsx
│   │   │   │   ├── TaskCompletionModal.tsx
│   │   │   │   ├── AssetGrid.tsx
│   │   │   │   ├── AssetUploadCell.tsx
│   │   │   │   └── QaReviewForm.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useReleases.ts
│   │   │   │   ├── useTasks.ts
│   │   │   │   ├── useAssetUpload.ts
│   │   │   │   └── useWorkflowRealtime.ts
│   │   │   └── schemas/
│   │   │
│   │   ├── team/
│   │   │   ├── components/
│   │   │   │   ├── MemberList.tsx
│   │   │   │   ├── InviteMemberDialog.tsx
│   │   │   │   ├── PartnershipList.tsx
│   │   │   │   ├── ProposePartnershipDialog.tsx
│   │   │   │   └── WorkflowStageEditor.tsx
│   │   │   ├── hooks/
│   │   │   └── schemas/
│   │   │
│   │   └── admin/
│   │       ├── components/
│   │       │   ├── SerieForm.tsx
│   │       │   ├── RelationshipEditor.tsx
│   │       │   ├── AdminQueueTable.tsx
│   │       │   └── ApprovalDialog.tsx
│   │       ├── hooks/
│   │       └── schemas/
│   │
│   └── shared/
│       ├── components/
│       │   ├── ui/                      ← Shadcn/ui primitives
│       │   └── layout/
│       │       ├── Navbar.tsx
│       │       ├── Sidebar.tsx
│       │       └── ThemeToggle.tsx
│       ├── hooks/
│       │   ├── useAuth.ts               ← global auth context consumer
│       │   ├── useSocket.ts             ← WebSocket connection
│       │   └── useDebounce.ts
│       ├── lib/
│       │   ├── api-client.ts            ← typed fetch wrapper
│       │   ├── socket-client.ts         ← Socket.io client singleton
│       │   ├── query-client.ts          ← React Query config
│       │   └── utils.ts
│       ├── providers/
│       │   ├── AuthProvider.tsx
│       │   ├── SocketProvider.tsx
│       │   └── QueryProvider.tsx
│       └── types/
│           └── api.ts                   ← types mirroring api/docs/prd-api.md
│
├── specs/                                ← SDD specs (SPEC-{ID}.md)
│   └── SPEC-TEMPLATE.md
├── public/
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.ts
├── biome.json
├── instrumentation.ts                   ← Sentry init
└── .env.example
```

---

## 3. Routing & Layouts

### 3.1 Layout Guards

| Route group | Guard | Redirect if fails |
|-------------|-------|-------------------|
| `(auth)` | None (redirect away if already authenticated) | `/dashboard` |
| `(reader)` | None | — |
| `(production)` | Authenticated + ≥1 active TeamMembership | `/login` |
| `(team)` | Public for team profiles; settings require `team_admin` for the relevant team | `/dashboard` with toast |
| `(admin)` | `platform_admin` (or `community_moderator` for `/admin/queue` only) | `/` with toast |

Guards implemented as Server Components checking session via cookie-forwarded request to `GET /v1/auth/me` (read-only, does not rotate the refresh token), with client-side re-check via `useAuth()`.

### 3.2 Dynamic Segments

| Segment | Source |
|---------|--------|
| `[serieId]` | UUID |
| `[chapterNumber]` | string (matches `Chapter.chapterNumber`, e.g. "47.5") |
| `[chapterReleaseId]` | UUID |
| `[pageNumber]` | integer, optional |
| `[teamId]` | UUID |
| `[releaseId]` | UUID (= chapterReleaseId) |

---

## 4. API Client

```typescript
// src/shared/lib/api-client.ts
class ApiClient {
  private baseURL = process.env.NEXT_PUBLIC_API_URL!
  private accessToken: string | null = null

  setAccessToken(token: string | null) {
    this.accessToken = token
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.baseURL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(this.accessToken ? { Authorization: `Bearer ${this.accessToken}` } : {}),
        ...options.headers,
      },
      credentials: 'include', // sends refresh token cookie
    })

    if (res.status === 401 && !path.includes('/auth/refresh')) {
      const refreshed = await this.tryRefresh()
      if (refreshed) return this.request<T>(path, options)
    }

    if (!res.ok) {
      const body = await res.json()
      throw new ApiError(body.error.code, body.error.message, res.status)
    }

    return res.json()
  }

  private async tryRefresh(): Promise<boolean> {
    try {
      const res = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
      })
      if (!res.ok) return false
      const { accessToken } = await res.json()
      this.setAccessToken(accessToken)
      return true
    } catch {
      return false
    }
  }

  get<T>(path: string) { return this.request<T>(path) }
  post<T>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'POST', body: JSON.stringify(body) })
  }
  patch<T>(path: string, body?: unknown) {
    return this.request<T>(path, { method: 'PATCH', body: JSON.stringify(body) })
  }
  delete<T>(path: string) { return this.request<T>(path, { method: 'DELETE' }) }
}

export const apiClient = new ApiClient()

export class ApiError extends Error {
  constructor(public code: string, message: string, public status: number) {
    super(message)
  }
}
```

---

## 5. Auth Implementation

### 5.1 AuthProvider

```typescript
// src/shared/providers/AuthProvider.tsx
'use client'

interface AuthContextValue {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string, rememberMe: boolean) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // On mount: attempt silent refresh to restore session
    apiClient.post<{ accessToken: string; user: User }>('/auth/refresh')
      .then(({ accessToken, user }) => {
        apiClient.setAccessToken(accessToken)
        setUser(user)
      })
      .catch(() => setUser(null))
      .finally(() => setIsLoading(false))
  }, [])

  // ... login, logout implementations

  return <AuthContext.Provider value={{ user, isLoading, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
```

### 5.2 Token Storage Rules

- **Access token:** in-memory only (`ApiClient.accessToken`), never persisted
- **Refresh token:** httpOnly cookie set by API, inaccessible to JS — automatically sent via `credentials: 'include'`
- Page reload → `AuthProvider` calls `/auth/refresh` on mount to restore session

---

## 6. WebSocket Client

```typescript
// src/shared/lib/socket-client.ts
import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getSocket(accessToken: string): Socket {
  if (socket?.connected) return socket

  socket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL}/realtime`, {
    auth: { token: accessToken },
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
  })

  return socket
}

export function disconnectSocket() {
  socket?.disconnect()
  socket = null
}
```

```typescript
// src/shared/providers/SocketProvider.tsx
// Connects on mount within (production) layout, disconnects on unmount
// Exposes useSocket() hook for subscribing to events:

export function useWorkflowRealtime(chapterReleaseId: string) {
  const socket = useSocketContext()
  const queryClient = useQueryClient()

  useEffect(() => {
    socket.emit('join', `release:${chapterReleaseId}`)

    socket.on('task:updated', (data) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', chapterReleaseId] })
    })

    socket.on('stage:advanced', (data) => {
      queryClient.invalidateQueries({ queryKey: ['release', chapterReleaseId] })
    })

    return () => {
      socket.emit('leave', `release:${chapterReleaseId}`)
      socket.off('task:updated')
      socket.off('stage:advanced')
    }
  }, [chapterReleaseId])
}
```

---

## 7. Reader Implementation

### 7.1 Reader Component Selection

```typescript
// src/app/(reader)/chapter/[chapterReleaseId]/page.tsx
export default async function ChapterPage({ params }: { params: { chapterReleaseId: string } }) {
  const release = await getChapterRelease(params.chapterReleaseId) // server-side fetch

  const readingLayout = release.readingLayoutOverride ?? release.serie.readingLayout
  const isFullColor = release.serie.isFullColor // orthogonal — passed through as a prop, not a switch branch

  switch (readingLayout) {
    case 'long_strip':
      return <LongStripReader release={release} isFullColor={isFullColor} />
    case 'western':
      return <WesternReader release={release} isFullColor={isFullColor} />
    case 'pages':
    default:
      return <PagesReader release={release} isFullColor={isFullColor} />
  }
}
```

### 7.2 PagesReader (Pages / Western)

- Pre-fetches `release.pages[currentPage + 1]` and `[currentPage + 2]` via `<link rel="prefetch">` or Image preload
- Navigation updates URL via `router.push` with `scroll: false` (no full reload)
- RTL (`pages`) vs LTR (`western`): controls click-zone mapping and arrow key bindings, set via CSS `direction` and a `readingDirection` prop
- `isFullColor` prop (from any layout): no navigation impact, only ensures no grayscale filter is applied to page images

### 7.3 LongStripReader

- Virtualized list (e.g., `react-virtual`) for performance with 100+ pages
- No URL change on scroll — `chapterReleaseId` only in URL
- Reading progress (for history) calculated from `IntersectionObserver` on each page image, debounced and sent via `useReadingProgress` hook (only if user opted in)

### 7.4 Image Delivery

- All page images served via signed R2 URLs (1h TTL) returned by `/v1/chapter/:id/pages`
- `next/image` with `unoptimized: true` for R2-hosted images (R2 doesn't support Next's image optimization API) — rely on R2/CDN for resizing if needed in V2

---

## 8. Environment Variables

```env
NEXT_PUBLIC_API_URL=http://localhost:3001/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SENTRY_DSN=https://xxx@sentry.io/xxx
NEXT_PUBLIC_SOCKET_URL=http://localhost:3001
```

---

## 9. Testing Strategy

| Level | Tool | Scope |
|-------|------|-------|
| Unit | Vitest | Hooks, utils, schema validation |
| Component | Vitest + React Testing Library | Forms, reader components (mocked data) |
| E2E | Playwright (V2) | Critical flows: login, read chapter, complete task |

V1 focuses on unit + component tests. E2E browser tests deferred to V2 unless a critical regression demands earlier coverage.

---

## 10. CI/CD

### GitHub Actions — `nyxo-web`

```
On: push to main/develop + PR to main

Jobs:
  lint  → biome ci .
  build → needs lint → next build
  deploy → needs build (main only) → Vercel (automatic via GitHub integration)
```

---

## 11. Build Sequence

> Bracket numbers below are aligned to match the actual `SPEC-NN` file numbers where a 1:1 spec exists. Items with no dedicated spec file yet are marked ⚠️ — check with Rick before assuming they're out of scope. Several original phase items were consolidated into a single spec covering more ground (e.g. register+login screens each got their own spec; browse+serie-detail share one) — noted inline.

```
Phase 0 — Foundation
  [01] Initialize nyxo-web repo — SPEC-08
  ⚠️ Configure Biome — no separate web spec (covered jointly with nyxo-api in api/specs/SPEC-04)
  ⚠️ Configure Tailwind + Shadcn/ui — no dedicated spec yet
  ⚠️ Bootstrap Sentry — no dedicated spec yet
  ⚠️ API client + ApiError handling — no dedicated spec yet
  ⚠️ AuthProvider + token refresh flow — no dedicated spec yet (covered only as an implementation detail inside SPEC-28)
  ⚠️ Route group layouts + guards — no dedicated spec yet

Phase 1 — Auth Pages
  [27] /register — SPEC-27
  [28] /login — SPEC-28
  [29] /verify-email, /forgot-password, /reset-password — SPEC-29
  [30] /apply (scanlator application) + active sessions — SPEC-30

Phase 2 — Reader (Read-only first)
  [61] /browse + /series/[serieId] — SPEC-61
  [62] /series/[serieId]/chapter/[chapterNumber] (release picker) — SPEC-62
  [63] /chapter/[chapterReleaseId] — PagesReader + WesternReader — SPEC-63
  [64] /chapter/[chapterReleaseId] — LongStripReader — SPEC-64
  [65] Release switcher + top/bottom bars + settings panel — SPEC-65
  [66] /library — SPEC-66

Phase 3 — Production
  [54] SocketProvider + useSocket — SPEC-54
  [55] /dashboard — SPEC-55
  [56] /tasks + TaskCompletionModal — SPEC-56
  [57] /teams/[teamId]/releases — WorkflowBoard — SPEC-57
  [58] /releases/[releaseId] — workspace (tasks/assets/QA tabs) — SPEC-58
  [59] AssetGrid + upload flow — SPEC-59
  [60] /releases/[releaseId]/publish — SPEC-60

Phase 4 — Team Management
  [39] /teams/[teamId] public profile + members + invitations + partnerships — SPEC-39
  ⚠️ /teams/[teamId]/settings/workflows — no dedicated spec yet

Phase 5 — Admin
  [35] /admin/series (CRUD + publish) + corrections queue — SPEC-35
  ⚠️ /admin/series/[serieId]/relationships — no dedicated spec yet
  ⚠️ /admin/queue for team-creation and scanlator-application requests — not covered by SPEC-35 (which only handles the catalog correction queue)
  ⚠️ /admin/users — no dedicated spec yet
```
