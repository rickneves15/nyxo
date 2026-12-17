# NYXO — Domain Model
## nyxo/docs/domain-model.md

**Version:** 1.0
**Last updated:** May 2026

> Stack-independent description of entities, value objects, aggregates, invariants, and domain events.
> This is the broader domain reference from before the reconstruction. The [current PRD](product-baseline-before-consolidation.md#pilot-business-rules) identifies the approved subset and open rules for the solo pilot.
> NYXO generates new `UniqueEntityID` values as UUID v7 and preserves existing IDs. See [ADR-006](../adr/ADR-006-uuid-v7.md).

---

## Table of Contents

1. [Bounded Contexts](#1-bounded-contexts)
2. [Identity Context](#2-identity-context)
3. [Catalog Context](#3-catalog-context)
4. [Production Context](#4-production-context)
5. [Collaboration Context](#5-collaboration-context)
6. [Publishing Context](#6-publishing-context)
7. [Reading Context](#7-reading-context)
8. [Cross-Context Invariants](#8-cross-context-invariants)
9. [Domain Events Catalog](#9-domain-events-catalog)

---

## 1. Bounded Contexts

```
identity ──► catalog ──► production ──► publishing ──► reading
                │             │
                └─► collaboration ◄┘
```

| Context | Responsibility | Aggregate Roots |
|---------|----------------|-----------------|
| identity | Auth, sessions, applications | User |
| catalog | Canonical series/chapters/metadata | Serie, Chapter |
| production | Team production work | ChapterRelease |
| collaboration | Teams, roles, partnerships | Team, Partnership |
| publishing | Publication lifecycle | Publication |
| reading | Reader-facing state | ReadingHistory, LibraryEntry |

---

## 2. Identity Context

### 2.1 User (Aggregate Root)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| email | Email (VO) | Unique, normalized lowercase |
| passwordHash | PasswordHash (VO) | Nullable if OAuth-only |
| userType | enum | `reader` \| `scanlator` \| `community_moderator` \| `platform_admin` |
| status | enum | `pending_verification` \| `pending_approval` \| `active` \| `suspended` \| `banned` \| `deleted` |
| emailVerifiedAt | datetime? | |
| createdAt / updatedAt | datetime | |

### 2.2 UserProfile (Entity, owned by User)

| Field | Type | Notes |
|-------|------|-------|
| userId | UniqueEntityID | FK |
| username | string | Unique, auto-generated from displayName |
| displayName | string | 2–100 chars |
| avatarUrl | string? | |
| bio | text? | |
| isPublic | boolean | Default true |

### 2.3 Session (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| userId | UniqueEntityID | |
| refreshTokenHash | string | SHA-256 hash |
| deviceInfo | object | `{ browser, os, userAgent }` |
| ipAddress | string | |
| lastSeenAt | datetime | |
| expiresAt | datetime | 7d or 24h |
| revokedAt | datetime? | |

### 2.4 ScanlatorApplication (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| userId | UniqueEntityID | |
| status | enum | `pending` \| `approved` \| `rejected` |
| experience | text | |
| languages | string[] | ISO 639-1 |
| roles | string[] | translator, cleaner, typesetter, qa, redrawer |
| portfolioUrl | string? | |
| reviewedBy | UniqueEntityID? | platform_admin |
| reviewReason | text? | Required if rejected |
| canReapplyAt | datetime? | now() + 14 days if rejected |

### 2.5 Invariants

- Email is unique and normalized to lowercase before any operation
- Password hashed with bcrypt rounds=12, never stored plain
- `status` transitions: `pending_verification → active` only via email verification
- One pending `ScanlatorApplication` per user at a time
- Rejected application: `canReapplyAt = rejectedAt + 14 days`

---

## 3. Catalog Context

### 3.1 Serie (Aggregate Root)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| title | string | 1–300 chars |
| alternativeTitles | string[] | Max 10, each max 300 chars |
| author | string | 1–200 chars |
| artist | string? | |
| publisher | string? | |
| status | enum | `ongoing` \| `completed` \| `hiatus` \| `cancelled` |
| demographics | enum? | `shounen` \| `shoujo` \| `seinen` \| `josei` \| `kodomomuke` |
| genres | string[] | Max 10, controlled vocabulary |
| synopsis | text? | Max 2,000 chars |
| coverImageUrl | string? | |
| readingLayout | enum | `pages` \| `long_strip` \| `western` — required. Pagination/orientation only, independent of color |
| isFullColor | boolean | Default false. Orthogonal to `readingLayout` — any layout can be full color |
| isPublic | boolean | Default false |
| isOfficial | boolean | Default false |
| createdBy | UniqueEntityID | platform_admin |

**Invariants:**
- Only `platform_admin` can set `isPublic = true`
- `readingLayout` is required at creation — no default fallback at the entity level

### 3.2 Chapter (Entity, owned by Serie)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| serieId | UniqueEntityID | |
| chapterNumber | string | "1", "47.5", "extra", "omake" |
| title | string? | Max 200 chars |
| volumeNumber | integer? | |
| language | string | ISO 639-1 |
| pageCount | integer? | |
| publishedDate | date? | |
| isSpecial | boolean | Default false |
| sortOrder | integer | Default 0 |

**Invariants:**
- Unique `(serieId, chapterNumber, language)`
- Standard chapters ordered by `CAST(chapterNumber AS FLOAT)`
- Special chapters (`isSpecial=true`) ordered by `sortOrder`
- Cannot be deleted if a `ChapterRelease` references it

### 3.3 SerieRelationship (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| fromSerieId | UniqueEntityID | |
| toSerieId | UniqueEntityID | |
| type | enum | `continuation` \| `sequel` \| `prequel` \| `spin_off` \| `related` |
| note | string? | Max 300 chars |
| createdBy | UniqueEntityID | platform_admin |

**Invariants:**
- Both series must have `isPublic = true`
- No duplicate `(fromSerieId, toSerieId)` pairs
- Created directly by admin OR via approved `SerieRelationshipSuggestion`

### 3.4 SerieRelationshipSuggestion (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| fromSerieId | UniqueEntityID | |
| toSerieId | UniqueEntityID | |
| type | enum | Proposed type |
| evidence | text | Min 10 chars |
| status | enum | `pending` \| `approved` \| `rejected` |
| submittedBy | UniqueEntityID | team_admin |
| reviewedBy | UniqueEntityID? | platform_admin |
| reviewReason | text? | Required if rejected |

### 3.5 CorrectionRequest (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| serieId | UniqueEntityID? | One of these two required |
| chapterId | UniqueEntityID? | |
| field | string | Field being corrected |
| currentValue | text | |
| proposedValue | text | |
| evidence | text | Min 10 chars |
| status | enum | `pending` \| `approved` \| `rejected` |
| submittedBy | UniqueEntityID | Any team member |
| reviewedBy | UniqueEntityID? | platform_admin |
| canResubmitAt | datetime? | now() + 7 days if rejected |

**Invariants:**
- Exactly one of `serieId` or `chapterId` must be set
- No duplicate pending request for the same `(entity, field)`

### 3.6 SerieSuggestion (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| title | string | 1–300 chars |
| alternativeTitles | string[] | Max 10, each max 300 chars |
| author | string | 1–200 chars |
| artist | string? | |
| publisher | string? | |
| serieStatus | enum | `ongoing` \| `completed` \| `hiatus` \| `cancelled` — proposed `Serie.status` |
| demographics | enum? | `shounen` \| `shoujo` \| `seinen` \| `josei` \| `kodomomuke` |
| genres | string[] | Max 10, controlled vocabulary |
| synopsis | text? | Max 2,000 chars |
| coverImageUrl | string? | |
| readingLayout | enum | `pages` \| `long_strip` \| `western` — proposed `Serie.readingLayout` |
| isFullColor | boolean | Default false — proposed `Serie.isFullColor` |
| evidence | text | Min 10 chars — sourcing/justification for the suggestion |
| status | enum | `pending` \| `approved` \| `rejected` |
| submittedBy | UniqueEntityID | team_admin |
| reviewedBy | UniqueEntityID? | platform_admin |
| reviewReason | text? | Required if rejected |

**Invariants:**
- On approval: creates a `Serie` from the proposed fields with `isPublic = true` immediately (admin approval is itself the publish decision)
- `submittedBy` must be a `team_admin` of at least one active team

---

## 4. Production Context

### 4.1 ChapterRelease (Aggregate Root)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | Used in reader URL |
| chapterId | UniqueEntityID | FK → Catalog.Chapter |
| teamId | UniqueEntityID | FK → Collaboration.Team |
| language | string | ISO 639-1, target language |
| readingLayoutOverride | enum? | Overrides Serie.readingLayout (layout only — color is not overridable per release) |
| status | enum | `draft` \| `in_progress` \| `in_review` \| `approved` \| `published` \| `archived` |
| currentWorkflowStageId | UniqueEntityID? | FK → WorkflowStage. The exact column/stage within `workflowDefinitionId` the release currently sits in. Null only while `status = draft` |
| workflowDefinitionId | UniqueEntityID | |
| createdBy | UniqueEntityID | project_leader for the Serie or team_admin |

**Invariants:**
- Unique `(teamId, chapterId, language)` — system-wide
- The broader ChapterRelease state machine is documented in [legacy PRD v6 §11.1](prd-v6.md#111-chapterrelease-states). Reconcile it with the pilot workflow before specifying transitions.
- `published` assets are immutable — replacement triggers correction cycle
- Correction cycle: `published → in_review → approved → published` (same release)
- `status` is the macro lifecycle (visible across the whole platform); `currentWorkflowStageId` is the exact Kanban column within the team's `WorkflowDefinition` — both are needed because a team's workflow can have many stages mapped to a single `status` (e.g. multiple `in_progress` stages)
- `currentWorkflowStageId` must reference a stage belonging to `workflowDefinitionId`
- Set on first task assignment (`draft → in_progress`); advanced only via the `advance-workflow-stage` use case, validated against stage `order`
- On QA approval, remains pointing at the `isQaStage = true` stage (workflow is complete, not cleared)
- On correction (re-review cycle), resets to the `isQaStage = true` stage again — corrections re-enter at QA, not at stage 1

### 4.2 Task (Entity, owned by ChapterRelease)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| chapterReleaseId | UniqueEntityID | |
| workflowStageId | UniqueEntityID | |
| type | string | translation, cleaning, typesetting, etc. |
| assignees | UniqueEntityID[] | One or more users |
| startPage / endPage | integer? | Page range split |
| status | enum | `todo` \| `in_progress` \| `done` \| `reopened` \| `cancelled` |
| priority | enum | `low` \| `normal` \| `high` \| `urgent` |
| dueDate | datetime? | |
| rejectionReason | text? | Set when reopened by QA |

**Invariants:**
- `cancelled` is terminal — cannot transition out
- `reopened` only reachable from `done` via QA rejection
- Task completion triggers `production.task.completed` event

### 4.3 Asset (Entity, owned by ChapterRelease)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| chapterReleaseId | UniqueEntityID | |
| type | enum | `raw` \| `cleaned` \| `redraw` \| `translated_text` \| `typeset` \| `final` |
| pageNumber | integer | |
| fileUrl | string | |
| fileKey | string | Storage key |
| fileSizeBytes | integer | Max 50MB |
| mimeType | string | jpg, png, webp |
| width / height | integer? | Min 800px short side |
| isDeleted | boolean | Soft delete |

**Invariants:**
- Unique `(chapterReleaseId, pageNumber, type)`
- Cannot be re-parented to a different release
- Once `ChapterRelease.status = published`, new uploads of the same `(pageNumber, type)` trigger a correction cycle rather than overwrite

### 4.4 WorkflowDefinition (Entity, owned by Team)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| teamId | UniqueEntityID | |
| name | string | |
| isDefault | boolean | One default per team |
| isActive | boolean | |
| version | integer | |

### 4.5 WorkflowStage (Entity, owned by WorkflowDefinition)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| workflowDefinitionId | UniqueEntityID | |
| name | string | |
| order | integer | |
| requiredRole | enum? | Serie-scoped role required to complete tasks here |
| isSkippable | boolean | |
| isQaStage | boolean | **If true, cannot be removed** |

**Invariants:**
- Exactly one stage with `isQaStage = true` per workflow — platform invariant
- Stage `order` unique within a workflow
- Changing a `WorkflowDefinition` only affects releases created after the change

### 4.6 QAReview (Entity, owned by ChapterRelease)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| chapterReleaseId | UniqueEntityID | |
| reviewedBy | UniqueEntityID | qa role, project_leader for the Serie, or team_admin |
| decision | enum | `approved` \| `rejected` |
| comments | text? | |
| pageAnnotations | json | `[{ pageNumber, comment }]` |
| reviewedAt | datetime | |

**Invariants:**
- `decision = rejected` requires `comments` with min 20 chars
- A new QAReview is created for each review cycle (including corrections)

---

## 5. Collaboration Context

### 5.1 Team (Aggregate Root)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| name | string | Unique, 3–60 chars |
| slug | string | Unique, auto-generated |
| description | text? | |
| avatarUrl | string? | |
| status | enum | `pending` \| `active` \| `suspended` \| `disbanded` |
| createdBy | UniqueEntityID | |

**Invariants:**
- Must always have ≥ 1 member with `teamRole = team_admin`
- Cannot remove the last `team_admin`

### 5.2 TeamMembership (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| teamId | UniqueEntityID | |
| userId | UniqueEntityID | |
| teamRole | enum | `team_admin` \| `member` |
| status | enum | `active` \| `removed` |
| invitedBy | UniqueEntityID? | |

**Invariants:**
- Unique `(teamId, userId)`
- On removal: open tasks unassigned; admin notified

### 5.3 ProjectLeaderAssignment (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| teamId | UniqueEntityID | |
| userId | UniqueEntityID | Must be an active TeamMembership |
| serieId | UniqueEntityID | |
| assignedBy | UniqueEntityID | team_admin |

**Invariants:**
- Unique `(teamId, userId, serieId)`
- Grants project leader permissions only for the assigned Serie
- Does not grant permissions over other Series owned by the same team
- Removed or disabled when the user's TeamMembership is removed

### 5.4 SerieScopedRole (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| teamId | UniqueEntityID | |
| userId | UniqueEntityID | |
| serieId | UniqueEntityID | |
| role | enum | `translator` \| `cleaner` \| `typesetter` \| `qa` \| `redrawer` |
| assignedBy | UniqueEntityID | |

**Invariants:**
- Unique `(teamId, userId, serieId, role)` — a user can have multiple roles on the same serie (e.g., translator AND typesetter = 2 rows), but not the same role twice

### 5.5 Partnership (Aggregate Root)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| initiatingTeamId | UniqueEntityID | |
| receivingTeamId | UniqueEntityID | |
| serieId | UniqueEntityID | |
| status | enum | `pending` \| `active` \| `declined` \| `revoked` |
| permissions | json | `{ canViewInProgress: true }` (V1) |
| acceptedAt | datetime? | |
| revokedAt | datetime? | |
| canReinviteAt | datetime? | |

**Invariants:**
- Unique `(initiatingTeamId, receivingTeamId, serieId)`
- Access from `acceptedAt` forward only — never retroactive
- Draft releases always excluded regardless of partnership status
- Decline → 14 day cooldown; Revoke → 7 day cooldown before re-invite

### 5.6 TeamCreationRequest (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| requestedBy | UniqueEntityID | scanlator |
| teamName | string | 3–60 chars — proposed `Team.name` |
| description | text? | — proposed `Team.description` |
| motivation | text | Min 10 chars — why this user is starting a new team |
| status | enum | `pending` \| `approved` \| `rejected` |
| reviewedBy | UniqueEntityID? | platform_admin |
| reviewReason | text? | Required if rejected |

**Invariants:**
- On approval: creates a `Team` with `teamName`; `requestedBy` becomes `team_admin` via a new `TeamMembership`
- One pending `TeamCreationRequest` per user at a time (mirrors `ScanlatorApplication`)

---

## 6. Publishing Context

### 6.1 Publication (Aggregate Root)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| chapterReleaseId | UniqueEntityID | |
| visibility | enum | `private` \| `public` |
| status | enum | `scheduled` \| `live` \| `unpublished` \| `failed` |
| scheduledFor | datetime? | |
| publishedAt | datetime? | |
| publishedBy | UniqueEntityID | team_admin |
| unpublishedAt | datetime? | |

**Invariants:**
- Partial unique: only one `status='live'` per `chapterReleaseId`
- Scheduled publish executes within 60s of `scheduledFor` (cron)
- Failed scheduled publish: retry every 60s for 15min, then `status='failed'`

### 6.2 WebhookConfiguration (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| teamId | UniqueEntityID | |
| url | string | |
| secretHash | string | Never store raw secret |
| events | string[] | Subscribed event names |
| isActive | boolean | |

### 6.3 WebhookDeliveryLog (Entity, append-only)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| webhookConfigId | UniqueEntityID | |
| event | string | |
| payload | json | |
| status | enum | `success` \| `failed` \| `retrying` |
| attempts | integer | Max 3 |

**Invariants:**
- Retry: 3 attempts, exponential backoff (2s, 4s, 8s)
- Never deleted — permanent audit log

---

## 7. Reading Context

### 7.1 ReadingHistory (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| userId | UniqueEntityID | |
| chapterId | UniqueEntityID | FK → Catalog.Chapter (the canonical chapter, not the release) |
| chapterReleaseId | UniqueEntityID | FK → Production.ChapterRelease. The specific team/language release last read — used only to resume at the exact release + page |
| lastPageRead | integer | Default 1 |
| totalPages | integer | From `chapterReleaseId` at the time of reading |
| completedAt | datetime? | |

**Invariants:**
- Unique `(userId, chapterId)` — upsert on conflict. Keyed by the **canonical** chapter, not the release: reading Chapter 7 via Team A's English release marks Chapter 7 as read for Team B's Spanish release too (MangaDex-inspired, but intentionally more aggressive than MangaDex's own per-release read markers — see `decisions-log.md` #0012)
- `chapterReleaseId` records which specific release was last read, purely to resume at the right place; it does not participate in the uniqueness key
- Opt-in only — not recorded unless user enables reading history
- Powers "Continue Reading": the highest-numbered `Chapter.chapterNumber` with a `ReadingHistory` row for a given `(userId, serieId)` — joined via `Chapter.serieId` — determines the next chapter to suggest

### 7.2 LibraryEntry (Entity) — *renamed from `Bookmark`, decision 0012*

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| userId | UniqueEntityID | |
| serieId | UniqueEntityID | Scoped to the Serie — not a specific release or page |
| status | enum? | `reading` \| `on_hold` \| `plan_to_read` \| `dropped` \| `completed` \| `re_reading` \| `null`. `null` means no active status |
| isFavorite | boolean | Default false. Independent of `status` — a Serie can be favorited without an active reading status |
| createdAt / updatedAt | datetime | |

**Invariants:**
- Unique `(userId, serieId)` — upsert on conflict
- Row is deleted entirely once both `status IS NULL` and `isFavorite = false` — no reason to keep an empty entry
- MangaDex-inspired: classic reading-status + follow model, not the newer CustomList system (out of scope for V1)

### 7.3 ContentReport (Entity)

| Field | Type | Notes |
|-------|------|-------|
| id | UniqueEntityID | |
| reportedBy | UniqueEntityID | |
| chapterReleaseId | UniqueEntityID? | |
| reason | enum | `inappropriate_content` \| `copyright` \| `quality` \| `other` |
| description | text? | |
| status | enum | `pending` \| `reviewed` \| `dismissed` |
| reviewedBy | UniqueEntityID? | moderator or admin |
| resolution | text? | |

---

## 8. Cross-Context Invariants

These rules span multiple bounded contexts and must be enforced consistently:

| # | Invariant | Enforced By |
|---|-----------|-------------|
| 1 | Only `platform_admin` sets `Serie.isPublic = true` | catalog use cases |
| 2 | One `ChapterRelease` per `(teamId, chapterId, language)` | production DB constraint |
| 3 | Corrections update the same release, no new release | production use cases |
| 4 | Every workflow has exactly one `isQaStage = true` | production use cases |
| 5 | Team always has ≥ 1 `team_admin` | collaboration use cases |
| 6 | Partnership access never retroactive | production + collaboration |
| 7 | Draft releases excluded from partner visibility | production access checks |
| 8 | Published assets immutable — replacement = correction cycle | production use cases |
| 9 | `workflow_state_history` append-only | infra (no UPDATE/DELETE grants) |
| 10 | Reader cannot see in-progress work of unrelated teams | reading + production access checks |
| 11 | `ChapterRelease.currentWorkflowStageId` always belongs to `ChapterRelease.workflowDefinitionId` | production use cases |
| 12 | `ReadingHistory` is keyed by canonical `chapterId`, not `chapterReleaseId` — read status is shared across every team/language release of the same chapter | reading + catalog |

---

## 9. Domain Events Catalog

See [legacy PRD v6 §13](prd-v6.md#13-system-events) for the previous event catalog. Pilot event contracts are still to be specified.

**Naming convention:** `<context>.<entity>.<past-tense-verb>`

Examples:
- `identity.user.registered`
- `catalog.serie.published`
- `production.release.approved`
- `publishing.release.published`
- `collaboration.partnership.accepted`

All events:
- Are immutable once emitted
- Include `occurredAt: Date`
- Are dispatched after successful persistence (not before)
