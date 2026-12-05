# NYXO API — Product Requirements
## nyxo-api/docs/prd-api.md

**Version:** 1.0
**Last updated:** May 2026

> This document defines the API contracts, endpoints, auth rules, and validation rules.
> For business rules and domain model, see `nyxo/docs/prd.md` and `nyxo/docs/domain-model.md`.
> For technical architecture, see `spec-api.md`.

---

## Table of Contents

1. [API Conventions](#1-api-conventions)
2. [Authentication & Sessions](#2-authentication--sessions)
3. [Identity Endpoints](#3-identity-endpoints)
4. [Catalog Endpoints](#4-catalog-endpoints)
5. [Production Endpoints](#5-production-endpoints)
6. [Collaboration Endpoints](#6-collaboration-endpoints)
7. [Publishing Endpoints](#7-publishing-endpoints)
8. [Reading Endpoints](#8-reading-endpoints)
9. [WebSocket Events](#9-websocket-events)
10. [Error Format](#10-error-format)
11. [Rate Limiting](#11-rate-limiting)

---

## 1. API Conventions

- Base path: `/v1`
- All responses: JSON
- All timestamps: ISO 8601 UTC
- Pagination: cursor-based — `?cursor={id}&limit={n}` (default limit 20, max 100)
- IDs: UUID v4
- Every response includes `X-Request-Id` header
- All list endpoints return:
```json
{
  "data": [...],
  "pagination": { "nextCursor": "uuid|null", "hasMore": true }
}
```

---

## 2. Authentication & Sessions

### 2.1 JWT Strategy

- **Access token**: 15 minutes, sent in `Authorization: Bearer {token}` header
- **Refresh token**: HTTP-only cookie, `7d` if `rememberMe=true`, `24h` otherwise
- Refresh rotates the refresh token (old one invalidated)

### 2.2 Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/auth/register` | Public | Register reader account |
| POST | `/v1/auth/login` | Public | Email/password login |
| GET | `/v1/auth/google` | Public | Initiates OAuth: 302 redirect to Google's consent screen |
| GET | `/v1/auth/google/callback` | Public | Google redirects here with `?code=`. API exchanges code for tokens, creates/links User, sets refresh cookie, then 302 redirects browser to `{APP_URL}/dashboard` (or `?next=` if present) |
| POST | `/v1/auth/refresh` | Refresh cookie | Rotate access token (old refresh token invalidated) |
| GET | `/v1/auth/me` | Refresh cookie (read-only) | Validate session and return current user. Does **not** rotate the refresh token — safe to call on every server-rendered request. Used by Next.js Server Component route guards, which never have the in-memory access token |
| POST | `/v1/auth/logout` | Authenticated | Revoke current session |
| POST | `/v1/auth/verify-email` | Public | Verify email via token |
| POST | `/v1/auth/resend-verification` | Public | Resend verification email (60s cooldown) |
| POST | `/v1/auth/forgot-password` | Public | Request password reset link |
| POST | `/v1/auth/reset-password` | Public | Reset password via token |
| GET | `/v1/auth/sessions` | Authenticated | List active sessions |
| DELETE | `/v1/auth/sessions/:id` | Authenticated | Revoke a specific session |
| DELETE | `/v1/auth/sessions` | Authenticated | Revoke all sessions except current |

### 2.3 Login Brute-Force Protection

- 5 failed attempts per IP within 15 minutes → IP locked for 15 minutes
- Returns `429 Too Many Requests` with `Retry-After` header during lockout

---

## 3. Identity Endpoints

### 3.1 Scanlator Applications

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/scanlator-applications` | reader | Submit application |
| GET | `/v1/scanlator-applications/me` | reader | View own application status |
| GET | `/v1/admin/scanlator-applications` | platform_admin | List pending applications |
| POST | `/v1/admin/scanlator-applications/:id/approve` | platform_admin | Approve |
| POST | `/v1/admin/scanlator-applications/:id/reject` | platform_admin | Reject (requires `reason`) |

**Request body — POST `/v1/scanlator-applications`:**
```json
{
  "experience": "string, min 20 chars",
  "languages": ["en", "pt-BR"],
  "roles": ["translator", "typesetter"],
  "portfolioUrl": "string, optional, URL"
}
```

### 3.2 Team Creation Requests

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/team-requests` | scanlator | Request team creation |
| GET | `/v1/admin/team-requests` | platform_admin | List pending requests |
| POST | `/v1/admin/team-requests/:id/approve` | platform_admin | Approve — creates Team, requestor becomes team_admin |
| POST | `/v1/admin/team-requests/:id/reject` | platform_admin | Reject (requires `reason`) |

**Request body — POST `/v1/team-requests`:**
```json
{
  "teamName": "string, 3-60 chars",
  "description": "string, optional",
  "motivation": "string, min 10 chars"
}
```
Returns `409` if the user already has a pending request.

---

## 4. Catalog Endpoints

### 4.1 Series

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/v1/series` | Public | List/search public series |
| GET | `/v1/series/:id` | Public | Serie detail (only if `isPublic=true`, unless admin) |
| GET | `/v1/series/:id/chapters` | Public | List chapters for a serie |
| POST | `/v1/admin/series` | platform_admin | Create serie |
| PATCH | `/v1/admin/series/:id` | platform_admin | Update serie metadata |
| POST | `/v1/admin/series/:id/publish` | platform_admin | Set `isPublic = true` |
| POST | `/v1/series/suggestions` | team_admin | Suggest new serie |
| GET | `/v1/admin/series/suggestions` | platform_admin | List pending suggestions |
| POST | `/v1/admin/series/suggestions/:id/approve` | platform_admin | Approve → creates + publishes serie |
| POST | `/v1/admin/series/suggestions/:id/reject` | platform_admin | Reject (requires `reason`) |

**Serie creation body:**
```json
{
  "title": "string, 1-300 chars",
  "alternativeTitles": ["string"],
  "author": "string, 1-200 chars",
  "artist": "string, optional",
  "publisher": "string, optional",
  "status": "ongoing | completed | hiatus | cancelled",
  "demographics": "shounen | shoujo | seinen | josei | kodomomuke",
  "genres": ["action", "fantasy"],
  "synopsis": "string, max 2000 chars",
  "readingLayout": "pages | long_strip | western",
  "isFullColor": "boolean, optional, default false"
}
```

### 4.2 Serie Relationships

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/v1/series/:id/relationships` | Public | List relationships for a serie |
| POST | `/v1/admin/series/relationships` | platform_admin | Create relationship directly |
| POST | `/v1/series/relationships/suggestions` | team_admin | Suggest a relationship |
| GET | `/v1/admin/series/relationships/suggestions` | platform_admin | List pending suggestions |
| POST | `/v1/admin/series/relationships/suggestions/:id/approve` | platform_admin | Approve → creates relationship |
| POST | `/v1/admin/series/relationships/suggestions/:id/reject` | platform_admin | Reject (requires `reason`) |

**Relationship suggestion body:**
```json
{
  "fromSerieId": "uuid",
  "toSerieId": "uuid",
  "type": "continuation | sequel | prequel | spin_off | related",
  "evidence": "string, min 10 chars"
}
```
Returns `409` if either serie has `isPublic = false`.

**Serie suggestion body — POST `/v1/series/suggestions`:**
```json
{
  "title": "string, 1-300 chars",
  "alternativeTitles": ["string"],
  "author": "string, 1-200 chars",
  "artist": "string, optional",
  "publisher": "string, optional",
  "serieStatus": "ongoing | completed | hiatus | cancelled",
  "demographics": "shounen | shoujo | seinen | josei | kodomomuke, optional",
  "genres": ["action", "fantasy"],
  "synopsis": "string, max 2000 chars, optional",
  "readingLayout": "pages | long_strip | western",
  "isFullColor": "boolean, optional, default false",
  "evidence": "string, min 10 chars"
}
```
On approval, creates the Serie with `isPublic = true` immediately.

### 4.3 Chapters (Canonical)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/admin/series/:serieId/chapters` | platform_admin | Create canonical chapter |
| PATCH | `/v1/admin/chapters/:id` | platform_admin | Update chapter metadata |

### 4.4 Correction Requests

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/correction-requests` | team member | Submit correction |
| GET | `/v1/admin/correction-requests` | platform_admin | List pending |
| POST | `/v1/admin/correction-requests/:id/approve` | platform_admin | Approve and apply |
| POST | `/v1/admin/correction-requests/:id/reject` | platform_admin | Reject (requires `reason`) |

---

## 5. Production Endpoints

### 5.1 Chapter Releases

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/teams/:teamId/releases` | project_leader+ | Create draft release |
| GET | `/v1/teams/:teamId/releases` | team member | List team's releases |
| GET | `/v1/releases/:id` | team member or partner | Release detail |
| PATCH | `/v1/releases/:id/advance-stage` | project_leader+ | Advance workflow stage |
| POST | `/v1/releases/:id/qa-review` | qa role / project_leader+ | Submit QA decision |
| POST | `/v1/releases/:id/corrections` | team member | Upload correction assets → triggers re-review |

**Create release body:**
```json
{
  "chapterId": "uuid",
  "language": "en",
  "readingLayoutOverride": "pages | long_strip | western | null",
  "workflowDefinitionId": "uuid, optional (defaults to team default)"
}
```
Returns `409 Conflict` if `(teamId, chapterId, language)` already exists.

**Advance stage body:**
```json
{
  "targetWorkflowStageId": "uuid"
}
```
Sets `ChapterRelease.currentWorkflowStageId`. Returns `422` if `targetWorkflowStageId` does not belong to the release's `workflowDefinitionId`, is not the next stage by `order` (or the caller lacks `requiredRole` for it), or `409` if the release's `status` doesn't allow advancing (e.g. already `published`/`archived`).

**QA review body:**
```json
{
  "decision": "approved | rejected",
  "comments": "string, required if rejected, min 20 chars",
  "pageAnnotations": [{ "pageNumber": 5, "comment": "string" }]
}
```

### 5.2 Tasks

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/releases/:releaseId/tasks` | project_leader+ | Create task |
| GET | `/v1/releases/:releaseId/tasks` | team member | List tasks |
| GET | `/v1/tasks/me` | scanlator | List own assigned tasks |
| PATCH | `/v1/tasks/:id/start` | assignee | Move to `in_progress` |
| PATCH | `/v1/tasks/:id/complete` | assignee | Move to `done` |
| PATCH | `/v1/tasks/:id/cancel` | project_leader+ | Move to `cancelled` |

**Create task body:**
```json
{
  "workflowStageId": "uuid",
  "type": "translation | cleaning | typesetting | redraw | qa",
  "assignees": ["uuid"],
  "startPage": 1,
  "endPage": 10,
  "priority": "low | normal | high | urgent",
  "dueDate": "2026-06-01T00:00:00Z"
}
```

### 5.3 Assets

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/releases/:releaseId/assets/upload-url` | serie role+ | Get pre-signed upload URL |
| POST | `/v1/releases/:releaseId/assets` | serie role+ | Confirm asset after upload |
| GET | `/v1/releases/:releaseId/assets` | team member or partner | List assets |
| DELETE | `/v1/assets/:id` | project_leader+ | Soft-delete asset |

**Upload URL request:**
```json
{
  "type": "raw | cleaned | redraw | translated_text | typeset | final",
  "pageNumber": 1,
  "mimeType": "image/jpeg | image/png | image/webp",
  "fileSizeBytes": 2500000
}
```
Returns `422` if `fileSizeBytes > 50MB` or `mimeType` not allowed.

### 5.4 Workflow Definitions

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/v1/teams/:teamId/workflows` | team member | List team workflows |
| POST | `/v1/teams/:teamId/workflows` | team_admin | Create workflow definition |
| PATCH | `/v1/workflows/:id` | team_admin | Update stages (future releases only) |

**Workflow body:**
```json
{
  "name": "string",
  "isDefault": true,
  "stages": [
    { "name": "Translation", "order": 1, "requiredRole": "translator", "isQaStage": false },
    { "name": "QA", "order": 2, "requiredRole": "qa", "isQaStage": true }
  ]
}
```
Returns `422` if no stage has `isQaStage = true`, or more than one does.

---

## 6. Collaboration Endpoints

### 6.1 Teams

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/v1/teams/:id` | Public | Team public profile |
| PATCH | `/v1/teams/:id` | team_admin | Update team info |
| POST | `/v1/teams/:id/members/invite` | team_admin | Invite scanlator by email |
| DELETE | `/v1/teams/:id/members/:userId` | team_admin | Remove member |
| POST | `/v1/teams/:id/project-leaders` | team_admin | Assign project leader for a Serie |
| DELETE | `/v1/teams/:id/project-leaders/:id` | team_admin | Remove project leader assignment |
| POST | `/v1/teams/:id/serie-scoped-roles` | project_leader+ | Assign serie-scoped role for the same Serie |
| DELETE | `/v1/teams/:id/serie-scoped-roles/:id` | project_leader+ | Remove serie-scoped role for the same Serie |

`project_leader+` means either `team_admin` or a `ProjectLeaderAssignment` for the Serie involved in the release, task, asset, or serie-scoped role.

### 6.2 Partnerships

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/teams/:teamId/partnerships` | team_admin | Propose partnership |
| GET | `/v1/teams/:teamId/partnerships` | team member | List partnerships |
| POST | `/v1/partnerships/:id/accept` | team_admin (receiving team) | Accept |
| POST | `/v1/partnerships/:id/decline` | team_admin (receiving team) | Decline |
| POST | `/v1/partnerships/:id/revoke` | team_admin (either team) | Revoke |

**Propose body:**
```json
{
  "receivingTeamId": "uuid",
  "serieId": "uuid"
}
```
Returns `409` if a non-declined/non-revoked partnership already exists for this triple, or `429` if within cooldown period.

---

## 7. Publishing Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/v1/releases/:id/publish` | team_admin | Publish (immediate or scheduled) |
| POST | `/v1/releases/:id/unpublish` | team_admin | Unpublish |
| DELETE | `/v1/releases/:id` | team_admin | Permanent delete (24h undo) |
| POST | `/v1/releases/:id/restore` | team_admin | Undo deletion within 24h window |
| GET | `/v1/teams/:teamId/webhooks` | team_admin | List webhook configs |
| POST | `/v1/teams/:teamId/webhooks` | team_admin | Create webhook config |
| DELETE | `/v1/webhooks/:id` | team_admin | Delete webhook config |

**Publish body:**
```json
{
  "visibility": "private | public",
  "scheduledFor": "2026-06-01T00:00:00Z, optional — omit for immediate"
}
```
Returns `409` if `ChapterRelease.status != approved`.

---

## 8. Reading Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/v1/series/:serieId/chapters/:chapterNumber/releases` | Public | List available releases for a chapter (grouped by language/team) |
| GET | `/v1/chapter/:releaseId` | Public/conditional | Release metadata + reader config |
| GET | `/v1/chapter/:releaseId/pages` | Public/conditional | Signed URLs for all pages |
| GET | `/v1/chapter/:releaseId/pages/:pageNumber` | Public/conditional | Signed URL for one page |
| POST | `/v1/reading-history` | reader (opt-in) | Upsert progress — keyed by canonical `chapterId`, counts as read across every team/language release of that chapter (see `domain-model.md` §7.1) |
| GET | `/v1/reading-history` | reader | List reading history |
| GET | `/v1/series/:serieId/continue-reading` | reader (opt-in) | Next unread chapter for this Serie, or the resume point if the last one read isn't finished — powers "Start Reading" / "Continue Reading" |
| PUT | `/v1/series/:serieId/library` | reader | Upsert reading `status` for a Serie. `none` clears it |
| PUT | `/v1/series/:serieId/favorite` | reader | Toggle `isFavorite` for a Serie — independent of `status` |
| GET | `/v1/library` | reader | List current user's library entries, filterable by `?status=` and `?favorite=true` |
| POST | `/v1/reports` | reader | Report a release |

**"Public/conditional"** means: follows the Reader Access Algorithm (`prd.md` §12.2) — returns `404` for guests/non-members if `visibility=private`.

**Reading history body — POST `/v1/reading-history`:**
```json
{
  "chapterReleaseId": "uuid",
  "pageNumber": 12
}
```
Server resolves `chapterReleaseId → chapterId` internally and upserts by `(userId, chapterId)` — not by `chapterReleaseId`. See `domain-model.md` §7.1.

**Library status body — PUT `/v1/series/:serieId/library`:**
```json
{
  "status": "reading | on_hold | plan_to_read | dropped | completed | re_reading | none"
}
```

**Favorite body — PUT `/v1/series/:serieId/favorite`:**
```json
{
  "isFavorite": true
}
```

**Library model (decision 0012):** inspired by MangaDex's classic reading-status + follow model — not the newer CustomList system, which is out of scope for V1.

---

## 9. WebSocket Events

**Namespace:** `/realtime`
**Auth:** JWT in connection handshake

### 9.1 Rooms

| Room | Joined by |
|------|-----------|
| `release:{chapterReleaseId}` | Team members viewing the workflow board |
| `team:{teamId}` | All team members (notifications) |
| `user:{userId}` | The user themselves (personal notifications) |

### 9.2 Server → Client Events

| Event | Payload | Room |
|-------|---------|------|
| `task:updated` | `{ taskId, status, assignees }` | `release:{id}` |
| `stage:advanced` | `{ chapterReleaseId, newStage }` | `release:{id}` |
| `release:approved` | `{ chapterReleaseId }` | `release:{id}`, `team:{teamId}` |
| `release:rejected` | `{ chapterReleaseId, reason }` | `release:{id}`, `team:{teamId}` |
| `notification` | `{ type, message, link }` | `user:{userId}` |
| `presence:update` | `{ userId, status: 'viewing'|'editing' }` | `release:{id}` |

---

## 10. Error Format

```json
{
  "error": {
    "code": "RELEASE_ALREADY_EXISTS",
    "message": "A release for this team, chapter, and language already exists.",
    "details": {}
  },
  "requestId": "uuid"
}
```

### Common Error Codes

| HTTP | Code | Meaning |
|------|------|---------|
| 400 | `VALIDATION_ERROR` | Request body failed validation |
| 401 | `UNAUTHENTICATED` | Missing/invalid access token |
| 403 | `FORBIDDEN` | Authenticated but lacks permission |
| 404 | `NOT_FOUND` | Resource doesn't exist OR access denied (private resources return 404, not 403) |
| 409 | `CONFLICT` | Uniqueness violation (e.g., duplicate ChapterRelease) |
| 422 | `UNPROCESSABLE_ENTITY` | Semantically invalid (e.g., file too large, invalid state transition) |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unexpected server error (logged to Sentry) |

---

## 11. Rate Limiting

| Endpoint group | Limit |
|----------------|-------|
| `/v1/auth/login` | 5 / IP / 15min |
| `/v1/auth/forgot-password` | 3 / email / hour |
| `/v1/auth/resend-verification` | 1 / 60s |
| All authenticated endpoints | 100 / user / minute |
| All public endpoints | 60 / IP / minute |
| Webhook delivery | 3 retries with backoff (2s, 4s, 8s) |
