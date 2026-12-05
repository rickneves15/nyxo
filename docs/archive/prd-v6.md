# NYXO — Product Requirements Document
**Version:** 6.0
**Last updated:** May 2026
**Status:** Historical snapshot

> This is the pre-reconstruction PRD. Its numbered sections are preserved for references in older specs and the decisions log. Read the [current PRD](../prd.md) for the reconstruction scope and approvals.

> Single source of truth for what NYXO is, what it does, and what it explicitly does not do.
> The corresponding historical implementation references are the [API PRD](api/docs/prd-api.md) and [web PRD](web/docs/prd-web.md).

---

## Table of Contents

1. [Vision & Positioning](#1-vision--positioning)
2. [Non-Goals](#2-non-goals)
3. [Target Users & Personas](#3-target-users--personas)
4. [MVP Scope V1](#4-mvp-scope-v1)
5. [Post-MVP Roadmap](#5-post-mvp-roadmap)
6. [Domain Concepts](#6-domain-concepts)
7. [Serie & Relationship Model](#7-serie--relationship-model)
8. [Chapter & Release Model](#8-chapter--release-model)
9. [Reading Experience Model](#9-reading-experience-model)
10. [Permission System](#10-permission-system)
11. [Workflow State Machines](#11-workflow-state-machines)
12. [Visibility & Access Rules](#12-visibility--access-rules)
13. [System Events](#13-system-events)
14. [Metrics with Targets](#14-metrics-with-targets)
15. [Risks & Edge Cases](#15-risks--edge-cases)
16. [UX Constraints](#16-ux-constraints)

---

## 1. Vision & Positioning

### 1.1 What NYXO Is

NYXO is a complete operating system for scanlation — a single integrated platform that unifies the entire manga content lifecycle from raw source ingestion through collaborative production workflows to publishing and reading.

NYXO is **not** a reading site. It is **not** a MangaDex clone. It is the production infrastructure that scanlation teams have never had: a centralized system replacing the fragmented toolchain of Discord, Google Drive, spreadsheets, and ad-hoc pipelines.

### 1.2 Four Pillars

| Pillar | Description |
|--------|-------------|
| **Production workflow management** | Replace Discord + Drive + Photoshop pipelines with a unified structured system |
| **High-quality reading experience** | Multi-team, multi-language, multi-format content discovery and consumption |
| **Team coordination and collaboration** | Flexible permissions, partnerships, and real-time workflow visibility |
| **AI-assisted production** (V3) | OCR, translation suggestions, QA automation — always assistive, never authoritative |

### 1.3 Core Principles

- **Production-first** — built around how work actually happens, not just what gets published
- **API-first** — all surfaces consume the same API
- **Version-controlled everything** — corrections update the same release; history is immutable
- **Human-in-the-loop AI** — AI suggests, humans decide (V3 only)
- **Explicit permissions** — no implicit access; all authorization is intentional and auditable
- **Immutable published releases** — once published, assets cannot be silently modified
- **Workflow-driven** — every production state has guards, permissions, hooks, and audit trails
- **Realtime collaboration** — workflow board and notifications are live, not polled

---

## 2. Non-Goals

| What | Why Not | Revisit |
|------|---------|---------|
| Real-time collaborative asset editing | CRDT/OT complexity disproportionate to gain | Never |
| Side-by-side translation comparison | Violates team isolation design | Never |
| Native iOS/Android app | API-first covers this; responsive web sufficient | V4 |
| Automated scraping pipeline | Legal liability + infra complexity | V3 |
| Built-in image editor / typesetting tool | Teams use Photoshop, Clip Studio Paint | Never |
| Social features (comments, ratings, forums) | Moderation overhead before trust established | V4 |
| Payment processing / monetization | Legal, fiscal, payment infra complexity | V3 |
| AI features (OCR, translation, QA) | Needs real production data to be useful | V3 |
| Recruiting system | Needs established user base | V3 |
| Workflow template sharing | Useful only after teams have proven workflows | V2 |
| Platform UI i18n | English-only V1; i18n architecture in place | V3 |
| Conditional/branching workflow logic | Linear + parallel covers 90% of cases | V2 |
| Discord OAuth | Email + Google OAuth sufficient for launch | V2 |
| Reputation & skill system | Needs months of activity data | V3 |
| Team analytics dashboards | Build product first | V2 |
| CBZ / PDF export | Not required for reading; adds infra work | V2 |
| Shared resource library | Needs partnerships to be proven first | V2 |
| Co-publishing across partner teams | Visibility alignment rules too complex for V1 | V2 |

---

## 3. Target Users & Personas

### 3.1 Reader
**Access:** Public (guest) or Registered (email verified)

Primary needs:
- Discover content across multiple teams and languages
- Track reading progress and library (opt-in)
- Switch between different team releases of the same chapter

Key behaviors:
- Can read as guest; creates account for history and library
- Cannot see which teams are working on unreleased content
- Sees latest published release by default; can switch teams via dropdown

---

### 3.2 Scanlator
**Access:** Requires application + platform admin approval

Primary needs:
- Clear task assignment and workflow visibility
- Access to raw materials and production assets
- Contribution tracking

Key behaviors:
- Can belong to multiple teams simultaneously
- Has serie-scoped roles — different role per serie
- Can hold multiple roles on the same chapter (e.g., translator + typesetter)
- Cannot see other teams' in-progress work unless partnered

---

### 3.3 Team Admin / Project Leader
**Access:** Scanlator with elevated team-specific permissions

Primary needs:
- Team and member management
- Workflow customization per serie
- Publishing configuration (scheduling, visibility)
- Partnership management

Key behaviors:
- Controls content ingestion and publishing
- Assigns work-scoped roles to team members
- Manages chapter releases and corrections

---

### 3.4 Platform Admin
**Access:** Full platform authority

Key behaviors:
- **Only role that can set `Serie.isPublic = true`**
- Approves scanlator applications and team creation requests
- Reviews and applies serie relationship suggestions
- Processes metadata correction requests

---

### 3.5 Community Moderator
**Access:** Delegated moderation scope

Key behaviors:
- Can review reports and issue warnings
- Cannot approve scanlators, teams, or series — admin-only

---

## 4. MVP Scope V1

### 4.1 Identity & Access Management

In scope:
- Email/password registration with email verification (24h link, resend after 60s)
- Google OAuth (links to existing account if email matches)
- Scanlator application + platform admin approval workflow
- Team creation request + platform admin approval workflow
- JWT auth: access token (15min) + refresh token (HTTP-only cookie — 7d/24h)
- Session management: list active sessions, revoke individual or all
- Password reset: request link (1h, single-use), revokes all sessions on use
- Login brute-force: 5 failed attempts → 15min lockout per IP
- Serie-scoped role assignment

Not in scope: MFA, Discord OAuth, reputation system

---

### 4.2 Serie Registry (Catalog)

In scope:
- Platform admin creates Series — **only admins set `isPublic = true`**
- Team admin can suggest a new serie → admin reviews and publishes
- Canonical serie metadata: title, alt titles, author, artist, publisher, status, demographics, genres, synopsis, cover image, reading type
- Serie relationship system:
  - Admin creates relationships directly
  - Team admin can suggest → admin approves
  - Types: `continuation`, `sequel`, `prequel`, `spin_off`, `related`
  - Both series must be `isPublic = true` before a relationship can be created
- Canonical chapter metadata: chapter number (integers, decimals, specials), title, volume, language, page count, published date, sort order for specials
- Metadata correction request workflow: team submits → admin approves/rejects
- Full-text search for series and chapters
- Cover image upload (JPG/PNG, max 5MB)
- Reading type at serie level with per-release override

Not in scope: Community voting, bulk import, automatic duplicate detection

---

### 4.3 Production (Core Workflow)

In scope:
- Create ChapterRelease linked to canonical chapter and team
- **One ChapterRelease per `(teamId, chapterId, language)`** — enforced at DB level
- Corrections applied to same release (no new release; triggers re-review)
- Default linear workflow: Draft → Translation → Cleaning → Typesetting → QA → Approved → Published
- Team-customizable workflow stages — applies to future releases only
- **QA stage mandatory and cannot be removed**
- Task creation: manual assignment, priority, due date, page range split
- Task completion triggers notification + WebSocket update to project leader
- Asset upload: raw, cleaned, redraw, translated_text, typeset, final
- Asset validation: JPG/PNG/WebP, max 50MB, min 800px short side
- Manual QA review: approve or reject (reason min 20 chars), per-page annotations
- Real-time workflow board via WebSocket

Not in scope: Parallel stages, AI QA, automated task assignment

---

### 4.4 Teams & Collaboration

In scope:
- Team creation and management
- Invite members by email (scanlators only)
- Remove members: open tasks unassigned, admin notified
- Serie-scoped role assignment (multiple roles per user per serie allowed)
- Default team isolation: teams cannot see each other's work
- Work-specific partnerships: propose → accept → active (read-only, from `acceptedAt` forward)
- Draft releases always excluded from partner visibility

Not in scope: Shared resource library, co-publishing, editing partner's work

---

### 4.5 Publishing

In scope:
- Publish to web reader (only target V1)
- Visibility: `private` and `public`
- Scheduled publishing (UTC, auto-publishes within 60s)
- Unpublish: public → private
- Permanent deletion: irreversible, 24h undo window
- Webhooks: `release.published`, `release.unpublished`, `release.deleted`
- Webhook retry: 3 attempts, exponential backoff (2s, 4s, 8s)

Not in scope: CBZ/PDF, Early Access, Premium, co-publishing

---

### 4.6 Reading Experience

Content types:

| Layout | Origin | Pagination | Direction |
|--------|--------|------------|-----------|
| `pages` | Japanese manga | Single pages | Right-to-left |
| `long_strip` | Korean webtoon | Continuous vertical scroll | Top-to-bottom |
| `western` | Western comics | Single pages | Left-to-right |

`isFullColor` (boolean) is an orthogonal flag on Serie — independent of the layout above. Any of the three layouts can be full color or black-and-white; it only affects image rendering (no grayscale filter applied), never navigation or URL structure.

- Reading layout: set at serie level, overridable per release (`readingLayoutOverride`)
- `isFullColor`: set at serie level only — not overridable per release
- URL: `/chapter/{chapterReleaseId}` (no version in URL)
  - Paginated modes: `/chapter/{chapterReleaseId}/{pageNumber}`
  - Long strip: scroll position tracked in JS memory
- Pre-load next 2 pages (paginated modes)
- Team/release switcher via dropdown within reader
- Language filtering as first-class UX
- Opt-in reading history and library (registered users)
- Reading history counts as read across every team/language release of the same canonical chapter — not scoped to one release (decision 0012)
- Library: per-serie reading status (`reading` / `on_hold` / `plan_to_read` / `dropped` / `completed` / `re_reading`) plus an independent favorite flag; "Start Reading" / "Continue Reading" derived from history (MangaDex-inspired, see decision 0012)
- Guest reading for public releases
- Shareable page links

Not in scope: Double-page view, offline reading

---

### 4.7 Observability (V1)

- Sentry error tracking (API + Web) from day one
- Pino structured JSON logs (API)
- `X-Request-Id` on every response
- Correlation IDs in all log entries
- `GET /v1/health`: `{ status, timestamp, version }`

Not in scope: OpenTelemetry, Prometheus, Grafana (V2)

---

### 4.8 Realtime (V1)

- WebSocket gateway (NestJS Gateway + Socket.io)
- Workflow board live updates
- In-platform notifications
- Online presence on workflow board

Not in scope: Redis pub/sub for multi-instance (V2), mobile push

---

### 4.9 Moderation (Minimal V1)

- Admin queue: serie suggestions, relationship suggestions, corrections, reports, applications, team creation requests
- Content reporting by registered users
- Report reasons: `inappropriate_content`, `copyright`, `quality`, `other`
- Admin actions: warning, suspension, ban, takedown

---

## 5. Post-MVP Roadmap

### V2 — Production Power
*After stable V1 with ≥ 15 active teams and ≥ 500 published releases*

| Feature | Rationale |
|---------|-----------|
| Early Access visibility | Revenue path; team engagement |
| CBZ export | Standard offline format |
| Discord webhook notifications | Teams live in Discord |
| Parallel workflow stages | Faster production |
| Workflow auto-progression | Reduces admin overhead |
| Team analytics (basic) | Bottleneck identification |
| Shared resource library | Eliminates Drive workarounds |
| MFA (authenticator app) | Security for unpublished content |
| OpenTelemetry + Prometheus | Full observability |
| Scalable realtime (Redis pub/sub) | Multi-instance support |
| Double-page view | Standard manga reading |

### V3 — Ecosystem
*After ≥ 50 active teams, ≥ 1,000 active scanlators*

| Feature | Rationale |
|---------|-----------|
| AI OCR pipeline | Baseline for all AI features |
| AI translation suggestions | 30–50% acceleration |
| AI QA automation | Systematic error detection |
| Conversational AI assistant | Context-aware productivity |
| Recruiting system | Community labor market |
| Reputation & skill system | Trust signal |
| Premium / paywalled content | Monetization |
| PDF export | Secondary format |
| Conditional workflow logic | Power teams |
| Platform UI i18n | Audience-driven |
| Automated scraping | Reduces manual upload |

---

## 6. Domain Concepts

### 6.1 Bounded Contexts

| Context | Owns | Depends On |
|---------|------|-----------|
| `identity` | User, Session, ScanlatorApplication | — |
| `catalog` | Serie, Chapter, SerieRelationship, SerieRelationshipSuggestion, SerieSuggestion, CorrectionRequest | identity |
| `production` | ChapterRelease, Task, Asset, WorkflowDefinition | catalog, identity, collaboration |
| `collaboration` | Team, TeamMembership, ProjectLeaderAssignment, SerieScopedRole, Partnership, TeamCreationRequest | identity, catalog |
| `publishing` | Publication, WebhookConfig, WebhookDeliveryLog | production, collaboration |
| `reading` | ReadingHistory, LibraryEntry, ContentReport | publishing, catalog |

### 6.2 Entity Relationships

```
Serie [Catalog — platform-owned]
  ├── readingLayout: pages | long_strip | western
  ├── isFullColor: boolean (orthogonal to readingLayout)
  ├── isPublic: boolean (only admin sets true)
  ├── Chapter (1:N)
  └── SerieRelationship (M:N self-referential, typed)

Chapter [Catalog — platform-owned]
  ├── belongs to Serie
  ├── chapterNumber: "1", "47.5", "omake", "extra"
  └── referenced by ChapterRelease

ChapterRelease [Production — team-owned]
  ├── references Chapter (canonical)
  ├── belongs to Team
  ├── language: target language
  ├── readingLayoutOverride?: overrides serie default (layout only, not color)
  ├── unique per (teamId, chapterId, language)
  ├── Task (1:N)
  ├── Asset (1:N) — immutable once published
  └── QAReview (0:1 per review cycle)

Team
  ├── TeamMembership → User (N:M)
  ├── ProjectLeaderAssignment → User + Serie (N:M)
  ├── SerieScopedRole → User + Serie (N:M)
  ├── WorkflowDefinition (1:N)
  ├── ChapterRelease (1:N)
  └── Partnership → Team + Serie (N:M)

Publication
  ├── belongs to ChapterRelease
  ├── visibility: private | public
  └── status: scheduled | live | unpublished | failed
```

### 6.3 Key Constraints

| Constraint | Rule |
|------------|------|
| ChapterRelease uniqueness | `(teamId, chapterId, language)` — DB enforced |
| Serie public visibility | Only `platform_admin` sets `isPublic = true` |
| Corrections | Same release — no new release created; triggers re-review |
| Published asset immutability | Replacement triggers re-review cycle |
| QA stage | Mandatory in every workflow — cannot be removed |
| Team admin invariant | Team must always have ≥ 1 `team_admin` |
| Partnership access | From `acceptedAt` forward only — never retroactive |
| Draft releases | Always excluded from partner visibility |
| Workflow change scope | Changes apply to future releases only |

---

## 7. Serie & Relationship Model

### 7.1 Serie Fields

| Field | Type | Constraints |
|-------|------|-------------|
| `id` | UUID | PK, system-generated |
| `title` | string | 1–300 chars, required |
| `alternativeTitles` | string[] | Max 10, each max 300 chars |
| `author` | string | 1–200 chars, required |
| `artist` | string | Optional |
| `publisher` | string | Optional |
| `status` | enum | `ongoing` \| `completed` \| `hiatus` \| `cancelled` |
| `demographics` | enum | `shounen` \| `shoujo` \| `seinen` \| `josei` \| `kodomomuke` |
| `genres` | string[] | Max 10, controlled vocabulary |
| `synopsis` | text | Max 2,000 chars |
| `coverImageUrl` | string | CDN URL, optional |
| `readingLayout` | enum | `pages` \| `long_strip` \| `western` — required |
| `isFullColor` | boolean | Default `false`. Orthogonal to `readingLayout` |
| `isPublic` | boolean | Default `false`; only admin sets `true` |
| `isOfficial` | boolean | Content from original author/publisher |
| `createdBy` | UUID | platform_admin userId |

### 7.2 Controlled Genre Vocabulary

`action`, `adventure`, `comedy`, `drama`, `fantasy`, `horror`, `mystery`, `romance`, `sci-fi`, `slice-of-life`, `sports`, `supernatural`, `thriller`, `historical`, `isekai`

### 7.3 Serie Relationships (Inspired by AniList)

| Type | Description | Example |
|------|-------------|---------|
| `continuation` | Same story, direct continuation | Naruto → Naruto Shippuden |
| `sequel` | Continuation with different focus | Dragon Ball → Dragon Ball Z |
| `prequel` | Story set before | — |
| `spin_off` | Same universe, different characters | Naruto → Rock Lee no Seishun |
| `related` | Loosely connected, separate story | — |

Rules:
- Both series must be `isPublic = true`
- No duplicate `(fromSerieId, toSerieId)` pairs
- Directional relationship; UI shows bidirectionally
- Admin creates directly; team admin can suggest → admin approves

---

## 8. Chapter & Release Model

### 8.1 Chapter (Canonical)

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | PK |
| `serieId` | UUID | FK → Serie, onDelete: restrict |
| `chapterNumber` | string | "1", "47", "47.5", "extra", "omake", "oneshot" |
| `title` | string | Optional, max 200 chars |
| `volumeNumber` | integer | Optional |
| `language` | ISO 639-1 | Language of original source |
| `pageCount` | integer | Optional |
| `publishedDate` | date | Optional |
| `isSpecial` | boolean | Non-standard chapter |
| `sortOrder` | integer | Admin-controlled position for specials |

Uniqueness: `(serieId, chapterNumber, language)`

Ordering:
- Standard: `ORDER BY CAST(chapterNumber AS FLOAT) ASC`
- Special: `ORDER BY sortOrder ASC`

### 8.2 ChapterRelease

| Field | Type | Notes |
|-------|------|-------|
| `id` | UUID | PK — used in `/chapter/{id}` |
| `chapterId` | UUID | FK → Chapter, onDelete: restrict |
| `teamId` | UUID | FK → Team, onDelete: restrict |
| `language` | ISO 639-1 | Target language |
| `readingLayoutOverride` | enum | Optional override (layout only, not color) |
| `status` | enum | `draft` \| `in_progress` \| `in_review` \| `approved` \| `published` \| `archived` |
| `currentWorkflowStageId` | UUID? | FK → WorkflowStage. Exact Kanban column within `workflowDefinitionId`. Null only while `status = draft` |
| `workflowDefinitionId` | UUID | FK → WorkflowDefinition |
| `createdBy` | UUID | project_leader for the Serie or team_admin |

Uniqueness: `(teamId, chapterId, language)` — DB enforced.

Correction model:
- New/replacement assets uploaded to the **same release**
- Triggers new QA cycle: `published → in_review → approved → published`
- Reader URL `/chapter/{id}` never changes
- One canonical record per team+chapter+language always

### 8.3 Reader URL (MangaDex Model)

```
/chapter/{chapterReleaseId}
/chapter/{chapterReleaseId}/{pageNumber}
```

| Reading Layout | URL changes per page? |
|---------------|----------------------|
| `pages` (Japanese) | Yes |
| `long_strip` (Korean) | No — scroll in JS |
| `western` | Yes |

`isFullColor` never affects URL structure — it's purely a rendering hint (see §4.6).

---

## 9. Reading Experience Model

### 9.1 Type Determination

```
1. Reading layout (navigation/URL behavior):
   ChapterRelease.readingLayoutOverride set? → use it
   Fall back to Serie.readingLayout (always set)

2. Full color (rendering hint only, no override):
   Always Serie.isFullColor
```

### 9.2 Multi-Release Discovery

```
/series/{serieId}/chapter/{chapterNumber}
  → List releases grouped by: Language → Team
  → Reader selects release → /chapter/{chapterReleaseId}
  → Team switcher dropdown available within reader
  → Switching reloads from page 1
```

### 9.3 What Readers Can and Cannot See

| Information | Visible |
|-------------|---------|
| Published releases (public) | ✅ All teams |
| Which teams have published | ✅ Via selector |
| Teams working on unreleased chapters | ❌ |
| Internal correction/review history | ❌ |

---

## 10. Permission System

### 10.1 Role Hierarchy

```
platform_admin
  └── community_moderator (cannot approve users/teams/series)

[per team]
team_admin
  └── member

[per team + Serie]
project_leader
  └── [work-scoped: translator | cleaner | typesetter | qa | redrawer]

[platform-wide]
scanlator → approved; can join teams
reader    → default on registration
guest     → unauthenticated; public content only
```

### 10.2 Permission Matrix

| Action | Guest | Reader | Scanlator | Member | Serie Role | Project Leader | Team Admin | Mod | Admin |
|--------|:-----:|:------:|:---------:|:------:|:---------:|:--------------:|:----------:|:---:|:-----:|
| Browse public series | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Suggest new serie | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Create/publish serie | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Suggest serie relationship | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Create serie relationship | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Submit correction | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Approve correction | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Read public release | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Read team private release | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| View partner in-progress¹ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |
| Report a release | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create chapter release | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| Assign task | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| Complete own task | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ✅ |
| Upload asset | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ✅ |
| Approve release (QA) | ❌ | ❌ | ❌ | ❌ | `qa` | ✅ | ✅ | ❌ | ✅ |
| Advance workflow stage | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| Apply correction | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ✅ |
| Publish release | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Unpublish / delete release | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Invite scanlator | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Assign project leader | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Assign serie-scoped role | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ✅ |
| Propose/manage partnership | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Configure workflow | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Review report queue | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| Suspend / ban / approve | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

¹ Only for Serie covered by active partnership, from `acceptedAt` forward, draft releases always excluded.

Project Leader permissions apply only to the Serie covered by that user's `ProjectLeaderAssignment`.

---

## 11. Workflow State Machines

### 11.1 ChapterRelease States

| State | Description | Reader-visible? |
|-------|-------------|-----------------|
| `draft` | Created; no tasks started | ❌ |
| `in_progress` | At least one task active | ❌ |
| `in_review` | All stage tasks done; awaiting QA | ❌ |
| `approved` | QA passed; ready to publish | ❌ |
| `published` | Live for readers | ✅ if public |
| `archived` | Manually archived | ❌ |

```
draft ──[first task assigned]──► in_progress
                                      │
                     [all tasks done; project_leader for the Serie advances]
                                      │
                                 in_review
                                /         \
                   [QA approves]           [QA rejects (reason ≥20 chars)]
                        │                         │
                    approved                [tasks reopened]
                        │                         │
           [team_admin publishes]            in_progress
                        │
                    published ◄── [correction: assets replaced → re-review]
                        │
           [team_admin archives]
                        │
                    archived
```

Rules:
- Published assets not silently replaceable — replacement triggers re-review
- Only one release per `(teamId, chapterId, language)` ever exists
- QA rejection requires written reason (min 20 chars)
- Workflow changes apply to future releases only

### 11.2 Task States

```
todo ──[starts]──► in_progress ──[completes]──► done
  ▲                                               │
  └──── reopened ◄── [QA rejects release] ────────┘

any ──[admin/leader]──► cancelled  (terminal)
```

### 11.3 Partnership States

```
pending ──[Team B accepts]──► active ──[revoked]──► revoked
   └──[Team B declines]──► declined
```

Cooldown: 14 days after decline, 7 days after revoke before re-invite.

### 11.4 Publication States

```
[approved] → [team_admin publishes]
  ├── immediate → live
  └── scheduled → live (cron within 60s)

live → [unpublish] → unpublished
live → [delete] → [24h undo] → permanently deleted
```

---

## 12. Visibility & Access Rules

### 12.1 Reader Access Algorithm

```
Request: userId (null = guest), chapterReleaseId

1. ChapterRelease exists? No → 404
2. Publication status='live'? No → 404
3. visibility='public'? Yes → ALLOW
4. userId null? Yes → 404 (not 403)
5. User is team member? Yes → ALLOW
6. User is platform_admin? Yes → ALLOW
7. → 404
```

### 12.2 Partner Access Algorithm

```
Request: userId, requestingTeamId, targetChapterReleaseId

1. Active partnership for (requestingTeamId, owningTeamId, serieId)? No → 404
2. ChapterRelease.createdAt >= partnership.acceptedAt? No → 404
3. status = 'draft'? Yes → 404
4. canViewInProgress = true? No → 404
5. → ALLOW (read-only)
```

### 12.3 Team Isolation Matrix

| Information | Isolated | Partnered (V1) |
|-------------|:--------:|:--------------:|
| Published releases | ✅ via reader | ✅ via reader |
| In-progress releases | ❌ | ✅ from acceptedAt |
| Draft releases | ❌ | ❌ always |
| Task assignments | ❌ | ✅ read-only |
| Asset files | ❌ | ✅ read-only |
| Workflow definition | ❌ | ❌ |

---

## 13. System Events

| Event | Trigger | Subscribers |
|-------|---------|-------------|
| `identity.user.registered` | Account created | Send verification email |
| `identity.user.email_verified` | Link clicked | Activate account |
| `identity.scanlator.approved` | Admin approves | Email, unlock team joining |
| `identity.scanlator.rejected` | Admin rejects | Email with reason |
| `identity.team.created` | Admin approves | Email, set requestor as team_admin |
| `catalog.serie.published` | isPublic=true | Search index update |
| `catalog.correction.approved` | Admin approves | Update metadata, notify teams |
| `catalog.relationship.created` | Admin creates | Cache invalidation |
| `production.release.created` | Draft created | Analytics |
| `production.task.assigned` | Task assigned | WebSocket → assignee |
| `production.task.completed` | Task done | Stage check; WebSocket |
| `production.task.reopened` | QA rejects | WebSocket → assignee |
| `production.release.approved` | QA approves | Unlock publish; WebSocket |
| `production.release.rejected` | QA rejects | Reopen tasks; WebSocket |
| `production.asset.uploaded` | File validated | V3: OCR trigger |
| `production.correction.started` | Assets replaced | Trigger new review cycle |
| `publishing.release.published` | Release live | Cache; webhook; WebSocket |
| `publishing.release.unpublished` | Release pulled | Cache; webhook |
| `publishing.release.deleted` | Permanent deletion | CDN purge; webhook |
| `collaboration.partnership.accepted` | Team B accepts | Enable cross-team read |
| `collaboration.partnership.revoked` | Either team | Revoke access immediately |

**Webhook payload example:**
```json
{
  "id": "delivery-uuid",
  "event": "publishing.release.published",
  "timestamp": "2026-05-01T00:01:03Z",
  "signature": "sha256=<hmac-sha256-of-body>",
  "data": {
    "chapterReleaseId": "uuid",
    "serieId": "uuid",
    "serieTitle": "Manga X",
    "teamId": "uuid",
    "teamName": "Team Scans",
    "chapterNumber": "50",
    "language": "en",
    "visibility": "public",
    "publishedAt": "2026-05-01T00:01:03Z"
  }
}
```

---

## 14. Metrics with Targets

### 14.1 Platform Health

| Metric | Target | Warning | Critical |
|--------|--------|---------|---------|
| API uptime | ≥ 99.9% monthly | < 99.7% in 24h | < 99.0% in 1h |
| API P95 latency | < 500ms | > 800ms 15min | > 1,500ms 5min |
| API 5xx error rate | < 0.1% | > 0.3% in 5min | > 1% in 2min |
| Scheduled publish delay | < 60s | > 3min | > 10min |
| BullMQ queue depth | < 100 jobs | > 500 | > 2,000 |

### 14.2 Reader Experience

| Metric | Target | Warning |
|--------|--------|---------|
| First page P90 (4G) | < 1.0s | > 1.5s |
| Page turn latency | < 100ms | > 200ms |
| CDN cache hit rate | > 95% | < 90% |

### 14.3 Production

| Metric | Target (6mo) | Alert |
|--------|-------------|-------|
| Avg Draft → Published | < 7 days | Team avg > 21 days |
| Task completion rate | > 80% | Any team < 50% for 2 weeks |
| QA rejection rate | < 25% | Any team > 50% for 1 month |
| Release abandonment | < 15% | Platform > 30% |

### 14.4 Growth

| Metric | V1 Target | V2 Target |
|--------|-----------|-----------|
| Active teams | ≥ 20 | ≥ 75 |
| Active scanlators | ≥ 100 | ≥ 500 |
| Monthly active readers | ≥ 5,000 | ≥ 25,000 |
| Published releases | ≥ 500 | ≥ 3,000 |
| Active partnerships | ≥ 15 | ≥ 50 |

---

## 15. Risks & Edge Cases

### 15.1 Domain-Specific

| Case | Rule |
|------|------|
| Admin creates duplicate serie | System flags ≥ 70% title similarity; admin must confirm |
| Relationship suggestion to unpublished serie | Blocked — both must be isPublic = true |
| Correction: which tasks reopen? | Only tasks in stages where new assets uploaded |
| Two teams publish same (chapterId, language) | No conflict — separate releases, different IDs |
| Private URL shared before public | Returns 404 — no information leakage |

### 15.2 Operational

| Risk | Mitigation |
|------|-----------|
| Team abandons active release | Idle > 30d → warning; > 90d → archived |
| Core scanlator leaves mid-release | Tasks unassigned; admin notified within 5min |
| Only team_admin leaves | System blocks removal until successor designated |
| Admin queue backlog | SLA 5 business days; auto-reminder at day 3 |

### 15.3 Security

| Risk | Mitigation |
|------|-----------|
| Brute force login | 5 attempts/IP/15min → lockout |
| Private asset URL leaked | Signed URLs: HMAC-signed, 1h TTL |
| Webhook replay | Timestamp + HMAC-SHA256; reject if > 5min old |
| Mass deletion | 24h undo window; immutable audit log |

### 15.4 Workflow Edge Cases

| Case | Resolution |
|------|-----------|
| All QA members leave | project_leader for the Serie and team_admin retain QA authority |
| Scheduled publish fails | Retry every 60s for 15min; then publish_failed; alert admin |
| Correction while readers reading | Release stays live; updated assets live after re-approval |
| Partnership revoked mid-request | In-flight completes; next request returns 404 |

---

## 16. UX Constraints

### 16.1 Performance Budgets

| Surface | Metric | Requirement |
|---------|--------|-------------|
| Reader — pages | First page P90 (4G) | < 1.0s |
| Reader — long strip | Initial content visible | < 1.5s |
| Reader — any | Page turn / scroll | < 100ms |
| Reader — any | CLS | < 0.1 |
| Dashboard | Time to interactive | < 2.0s |
| Search | Results after debounce | < 500ms |
| Any button | Loading feedback | < 200ms |

### 16.2 Mobile

- Minimum viewport: 375px — no horizontal scroll
- Touch targets: minimum 44×44px
- Reader: pinch-to-zoom supported
- Bottom navigation on mobile

### 16.3 Destructive Actions

| Action | Confirmation | Undo |
|--------|-------------|------|
| Delete published release | Type release title | 24h |
| Disband team | Type team name | None |
| Unpublish release | Modal | None — re-publish anytime |
| Remove team member | Modal with impact | None |
| Revoke partnership | Modal with impact | None |

### 16.4 Accessibility (WCAG 2.1 AA)

- All elements keyboard-accessible
- Visible focus indicator (min 2px)
- Reader images: `alt="Chapter {N}, page {P}"`
- Never convey information by color alone
- Contrast: ≥ 4.5:1 body, ≥ 3:1 UI components

### 16.5 Design System

- **Dark mode is the primary experience**
- Light mode supported from V1
- System `prefers-color-scheme` on first visit
- Manual toggle persists in localStorage
