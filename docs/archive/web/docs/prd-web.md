# NYXO Web — Product Requirements
## nyxo-web/docs/prd-web.md

**Version:** 1.0
**Last updated:** May 2026

> This document defines UX flows, pages, states, and frontend-specific behavior.
> For business rules and domain model, see `nyxo/docs/prd.md` and `nyxo/docs/domain-model.md`.
> For technical architecture, see `spec-web.md`.

---

## Table of Contents

1. [Route Groups Overview](#1-route-groups-overview)
2. [Auth Pages](#2-auth-pages)
3. [Reader Pages](#3-reader-pages)
4. [Production Pages](#4-production-pages)
5. [Team Pages](#5-team-pages)
6. [Admin Pages](#6-admin-pages)
7. [Reader Behavior by Reading Layout](#7-reader-behavior-by-reading-layout)
8. [Realtime UI Behavior](#8-realtime-ui-behavior)
9. [State Management](#9-state-management)
10. [Design System](#10-design-system)

---

## 1. Route Groups Overview

```
src/app/
├── (auth)/          ← public, unauthenticated flows
├── (reader)/        ← public + reader-facing
├── (production)/    ← scanlator workspace, requires team membership
├── (team)/          ← team profile + team management; settings require team_admin
└── (admin)/         ← platform admin only
```

Each route group has its own layout. `(production)`, `(team)`, `(admin)` redirect to `/login` if unauthenticated, and to `/` with a toast if unauthorized for the specific role.

---

## 2. Auth Pages

### 2.1 `/register`

- Email, password, confirm password, display name
- Client-side validation mirrors API: password min 8 chars, 1 uppercase, 1 number
- On submit success → redirect to `/verify-email?email={email}` with "check your inbox" message
- Google OAuth button — navigates browser to `GET /v1/auth/google`, which redirects to Google's consent screen; on success API redirects back to `/dashboard` with session cookie set

### 2.2 `/login`

- Email + password, "remember me" checkbox (affects refresh token TTL: 7d vs 24h)
- "Forgot password?" link → `/forgot-password`
- After 5 failed attempts: show countdown timer (15min) instead of form, matching `Retry-After` header
- Google OAuth button — same flow as §2.1 (`GET /v1/auth/google` → Google consent → `GET /v1/auth/google/callback` → redirect to `/dashboard`)

### 2.3 `/verify-email`

- Reads token from query param `?token=`
- Auto-submits on page load
- Success → redirect to `/login` with success toast
- Expired/invalid token → show "resend verification" button (60s cooldown)

### 2.4 `/forgot-password` / `/reset-password`

- Forgot: email input → "check your inbox" message (always shown, even if email doesn't exist — no enumeration)
- Reset: reads token from query param, new password + confirm
- Success → all sessions revoked, redirect to `/login`

### 2.5 `/apply` (Scanlator Application)

- Only visible to authenticated `reader` users without a pending/approved application
- Form: experience (textarea, min 20 chars), languages (multi-select), roles (multi-select: translator/cleaner/typesetter/qa/redrawer), portfolio URL (optional)
- After submit: status page showing `pending` with submission date
- If rejected: shows reason + "reapply" button (disabled until `canReapplyAt`)

---

## 3. Reader Pages

### 3.1 `/browse`

- Grid of public series (cover image, title, status badge)
- Filters: genre, demographics, status, language (of available releases)
- Search bar with 300ms debounce
- Infinite scroll / cursor pagination

### 3.2 `/series/[serieId]`

- Serie header: cover, title, alt titles, author/artist, synopsis, genres, status badge
- "Related Series" section — shows `SerieRelationship` entries grouped by type (e.g., "Sequels", "Spin-offs")
- Chapter list grouped by chapter number, each showing available languages/teams as badges
- Clicking a chapter → `/series/[serieId]/chapter/[chapterNumber]` (release picker) if multiple releases exist, or directly to reader if only one

### 3.3 `/series/[serieId]/chapter/[chapterNumber]` (Release Picker)

- Shown only when multiple releases exist for this chapter
- Grouped by language (tabs or sections), then by team within language
- Each option shows: team name/avatar, language flag, "last updated" date
- Selecting → `/chapter/[chapterReleaseId]`

### 3.4 `/chapter/[chapterReleaseId]` and `/chapter/[chapterReleaseId]/[pageNumber]`

The core reader. See §7 for behavior by reading type.

**Common elements:**
- Top bar (auto-hides on scroll/tap): back to serie, chapter title, team/release switcher dropdown, settings icon
- Settings: reading direction override (for this session), zoom level, page fit mode
- Bottom bar: page indicator (`{current} / {total}`), favorite-toggle icon for the Serie (if registered — quick shortcut to `PUT /v1/series/:serieId/favorite`, see `docs/decisions-log.md` #0012)
- Release switcher: dropdown listing all available releases for this canonical chapter (language + team), switching navigates to `/chapter/{newReleaseId}` page 1

### 3.5 `/library` (Registered Readers)

- Tabs: "Continue Reading", "My Library" (grouped by status: reading / on_hold / plan_to_read / dropped / completed / re_reading), "Favorites"
- Continue Reading: series with in-progress `ReadingHistory`, cover + last-read chapter + progress bar, sorted by `updatedAt`; each card's CTA hits `GET /v1/series/:serieId/continue-reading`
- My Library: series grouped/filterable by `LibraryEntry.status`, with an inline status dropdown per card (`PUT /v1/series/:serieId/library`) and a `status: 'none'` option to remove
- Favorites: series with `isFavorite = true`, independent of status (see `docs/decisions-log.md` #0012 — no more per-page bookmarks)

---

## 4. Production Pages

All require active `TeamMembership`.

### 4.1 `/dashboard`

- "My Tasks" widget: tasks assigned to current user across all teams, sorted by due date
- "Team Activity" widget: recent workflow transitions (from WebSocket + initial fetch)
- Empty state: if no tasks assigned, show "Contact your project leader to get assigned" CTA

### 4.2 `/tasks`

- Full list of "my tasks", filterable by team, status, priority
- Each task card: chapter info, page range, due date, priority badge
- Complete flow: click task → upload asset (if applicable) → mark done, in a single modal/drawer (no separate screens)
- After completing → immediately show next task or empty state

### 4.3 `/teams/[teamId]/releases` (Workflow Board)

- Kanban-style board: columns = WorkflowDefinition stages (dynamic per team)
- Cards = ChapterReleases, draggable between stages (drag triggers `advance-workflow-stage` — only if user has permission)
- Real-time updates via WebSocket: cards move when other users advance stages
- Presence indicators: avatars of users currently viewing/editing a card
- "+ New Release" button (project_leader for that Serie or team_admin) → modal: select chapter, language, optional reading layout override

### 4.4 `/releases/[releaseId]` (Release Workspace)

- Header: chapter info, current status badge, version/correction indicator
- Tabs: "Tasks", "Assets", "QA Review" (if `in_review` or has history)
- Tasks tab: list of tasks per stage, assign/reassign (project_leader for that Serie or team_admin)
- Assets tab: grid by page number, columns per asset type (raw/cleaned/typeset/final), upload button per cell
- QA Review tab: for `qa` role — approve/reject form with page annotations; for others — read-only history of past reviews

### 4.5 `/releases/[releaseId]/publish` (team_admin only)

- Visible only when `status = approved`
- Form: visibility (private/public radio), schedule (immediate or date/time picker, UTC)
- Confirmation modal before publish
- After scheduling: shows countdown to scheduled time, "publish now" override button

---

## 5. Team Pages

### 5.1 `/teams/[teamId]` (Public Profile)

- Team avatar, name, description, member count
- List of published releases by this team (links to reader)

### 5.2 `/teams/[teamId]/settings/members` (team_admin)

- Member list with role badges
- "Invite" button → email input → sends invite
- Per-member: change team role (team_admin/member), assign Project Leader per Serie, assign Serie-scoped roles per Serie, remove (with impact modal showing affected open tasks)

### 5.3 `/teams/[teamId]/settings/partnerships` (team_admin)

- Active partnerships: team name, serie, since date, "revoke" button (impact modal)
- Pending (sent): status, "cancel" option
- Pending (received): "accept" / "decline" buttons
- "+ Propose Partnership": select serie + search for team

### 5.4 `/teams/[teamId]/settings/workflows` (team_admin)

- List of WorkflowDefinitions, mark one as default
- Stage editor: add/remove/rename/reorder stages
- QA stage is visually locked (cannot be removed) — shown with a lock icon and tooltip explaining why
- Changes apply only to releases created after saving — UI shows this warning before save

---

## 6. Admin Pages

All require `platform_admin` (or `community_moderator` for moderation-only sections).

### 6.1 `/admin/series`

- All series (public + unpublished), search/filter
- "+ New Serie" form (full metadata fields from `prd.md` §7.1)
- Per serie: "Publish" toggle (sets `isPublic`), edit metadata, manage relationships

### 6.2 `/admin/series/[serieId]/relationships`

- Current relationships (grouped by type), "+ Add Relationship" (select target serie + type)
- Both series must be public — UI disables target selection for non-public series with tooltip

### 6.3 `/admin/queue`

Tabbed queue:
- Serie suggestions
- Serie relationship suggestions
- Correction requests
- Scanlator applications
- Team creation requests
- Content reports

Each item: review detail, approve/reject (reject requires reason textarea, min chars enforced client-side)

### 6.4 `/admin/users`

- Search users, view profile, change `userType`, suspend/ban (modal with reason)

---

## 7. Reader Behavior by Reading Layout

### 7.1 `pages` (Japanese — Right-to-Left)

- One page at a time, fit-to-width or fit-to-height (user setting)
- Navigation: left side of screen = next page (RTL), right side = previous page
- Keyboard: Left arrow = next, Right arrow = previous (RTL convention)
- URL updates per page: `/chapter/{id}/{page}`
- Pre-load next 2 pages in background

### 7.2 `long_strip` (Korean Webtoon — Vertical Scroll)

- Continuous vertical scroll, images stacked with no gap (or minimal gap per team preference — V2)
- No page number in URL — scroll position tracked in component state only
- Infinite scroll: load next batch of images as user approaches bottom
- "Jump to page" control available but doesn't change URL

### 7.3 `western` (Left-to-Right)

- Same as `pages` but navigation reversed: right side = next, left side = previous
- Keyboard: Right arrow = next, Left arrow = previous
- URL updates per page

### 7.4 Full Color (Orthogonal — Applies Across All Layouts)

`isFullColor` is a Serie-level flag, independent of reading layout (`pages` / `long_strip` / `western`). It does not change navigation, click zones, keyboard bindings, or URL structure — it only affects image rendering: ensure color profile is preserved (no grayscale filters applied).

### 7.5 Reading Layout & Color Resolution (Client-Side)

```typescript
const readingLayout = chapterRelease.readingLayoutOverride ?? serie.readingLayout
const isFullColor = serie.isFullColor // no per-release override
```

Settings panel allows the reader to override direction for the current session only (does not persist, does not affect URL structure, and does not apply to `isFullColor`).

---

## 8. Realtime UI Behavior

### 8.1 Connection

- Socket.io client connects on entering any `(production)` route, disconnects on leaving
- JWT passed in connection handshake
- Reconnection: automatic, exponential backoff, max 5 attempts before showing "connection lost" banner

### 8.2 Workflow Board

- `task:updated` → update task card status without refetch
- `stage:advanced` → animate card moving to new column
- `presence:update` → show/hide avatar on card

### 8.3 Notifications

- `notification` event → toast (bottom-right) + increment badge on notification bell icon
- Notification center: `/notifications` — list of past notifications, mark as read

---

## 9. State Management

| Concern | Tool |
|---------|------|
| Server data (releases, tasks, series) | React Query (TanStack Query) |
| Auth state | React Context + httpOnly cookie (refresh) + in-memory access token |
| WebSocket connection | Custom hook `useSocket()`, Context provider |
| Form state | React Hook Form + Zod schemas (mirroring API DTOs) |
| UI-only state (modals, theme) | Local component state / Zustand for cross-cutting (theme) |

### 9.1 Auth Token Handling

- Access token stored in memory only (not localStorage) — mitigates XSS token theft
- On 401 response → attempt `/v1/auth/refresh` once → retry original request → if still 401, redirect to `/login`
- Refresh token in httpOnly cookie, never accessible to JS

---

## 10. Design System

- **Dark mode primary** — all components designed dark-first, then verified in light mode
- Tailwind + Shadcn/ui components
- Color tokens defined as CSS variables, themed via `data-theme` attribute on `<html>`
- Typography: system font stack for performance (no custom font loading blocking render)
- Spacing scale: Tailwind defaults (4px base unit)
- All interactive components from Shadcn/ui are accessible by default — do not override focus styles without replacement
