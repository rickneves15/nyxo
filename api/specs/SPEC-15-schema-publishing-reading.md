# SPEC-15: Database schema — Publishing and Reading tables

**Status:** Ready
**Context:** `publishing` + `reading`
**Related ClickUp task:** https://app.clickup.com/t/868jj87et
**Related docs:** `docs/domain-model.md` §6 (Publishing), §7 (Reading), `docs/decisions-log.md` #0012

---

## 1. Context

Drizzle schema for Publishing (`publications`, `webhook_configurations`, `webhook_delivery_logs`) and Reading (`reading_history`, `library_entries`, `content_reports`).

**⚠️ Important correction:** ClickUp task `[16] DB-006` has three problems: (1) `publications.chapterVersionId` — versioning no longer exists (see SPEC-14); fixed to `chapterReleaseId`; (2) `bookmarks` (page + note) was **replaced** by `library_entries` (reading status + favorite, per series) in decision 0012 — page-level bookmarks no longer exist; (3) `content_reports.chapterId` should be `chapterReleaseId` (a specific release is reported, not the canonical chapter) — `domain-model.md` §7.3 confirms the correct field.

## 2. Out of Scope

- Production schema (`chapter_releases`) — SPEC-14
- Webhook dispatch logic / scheduled-publishing cron — Build Sequence Phase 6

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a ChapterRelease was published with visibility='public'
When `GET /v1/series/:serieId/chapters/:chapterNumber/releases` is queried
Then the publication with status='live' appears, and no other 'live' publication exists for the same chapterReleaseId
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Two live publications | `chapterReleaseId` already has a `status='live'` publication | attempt to create another `live` one | partial unique index violation |
| `library_entries` with neither status nor favorite | `status IS NULL AND is_favorite = false` | any state | the row should have been deleted by the application (the schema allows it, but it's an application invariant — see decision 0012) |

### 3.3 Edge Cases

- `reading_history` now has **two** FKs: `chapter_id` (canonical, the uniqueness key) and `chapter_release_id` (which release was last read, only for resuming) — see decision 0012
- `library_entries.status` is nullable — `NULL` = no active status, but `is_favorite` can still be `true`
- `content_reports.chapterReleaseId` is nullable (a report may not be about a specific release, e.g., user-behavior reports)

## 4. Contract

### 4.1 Endpoint / Event

_N/A — schema definition._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A_

### 4.5 Response (Errors)

_N/A_

## 5. Acceptance Criteria

- [ ] `publications.chapter_release_id` (not `chapter_version_id`), references `chapter_releases.id`
- [ ] Partial unique index: only one `publications` row with `status='live'` per `chapter_release_id`
- [ ] **No `bookmarks` table** — replaced by `library_entries`
- [ ] `library_entries`: columns `user_id`, `serie_id`, `status` (nullable enum), `is_favorite` (boolean, default false), unique on `(user_id, serie_id)`
- [ ] `reading_history`: columns `chapter_id` (unique together with `user_id`) **and** `chapter_release_id` (not unique, informational only)
- [ ] `content_reports.chapter_release_id` (not `chapter_id`), nullable
- [ ] `webhook_delivery_logs`: no DELETE operation from the application (permanent log)
- [ ] `webhook_configurations.secret_hash` is a hash, never the raw secret
- [ ] Migration applies with no errors after SPEC-14
- [ ] Complete Drizzle relations
- [ ] Unit tests cover all scenarios in §3 — N/A (pure schema)
- [ ] Integration test for repository (if applicable) — upsert of `reading_history` and `library_entries` against a real test database
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

```typescript
export const visibilityEnum = pgEnum('visibility', ['private', 'public'])
export const publicationStatusEnum = pgEnum('publication_status', ['scheduled', 'live', 'unpublished', 'failed'])
export const reportReasonEnum = pgEnum('report_reason', ['inappropriate_content', 'copyright', 'quality', 'other'])
export const reportStatusEnum = pgEnum('report_status', ['pending', 'reviewed', 'dismissed'])
export const libraryStatusEnum = pgEnum('library_status', ['reading', 'on_hold', 'plan_to_read', 'dropped', 'completed', 're_reading'])

export const publications = pgTable('publications', {
  id: uuid('id').defaultRandom().primaryKey(),
  chapterReleaseId: uuid('chapter_release_id').notNull().references(() => chapterReleases.id),
  visibility: visibilityEnum('visibility').notNull().default('private'),
  status: publicationStatusEnum('status').notNull().default('scheduled'),
  scheduledFor: timestamp('scheduled_for'),
  publishedAt: timestamp('published_at'),
  publishedBy: uuid('published_by').notNull().references(() => users.id),
  unpublishedAt: timestamp('unpublished_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
// Partial unique index (raw SQL in the migration): WHERE status = 'live' ON (chapter_release_id)

export const readingHistory = pgTable('reading_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  chapterId: uuid('chapter_id').notNull().references(() => chapters.id, { onDelete: 'cascade' }), // canonical
  chapterReleaseId: uuid('chapter_release_id').notNull().references(() => chapterReleases.id),
  lastPageRead: integer('last_page_read').notNull().default(1),
  totalPages: integer('total_pages').notNull(),
  completedAt: timestamp('completed_at'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (t) => ({ uniqueHistory: unique().on(t.userId, t.chapterId) }))

export const libraryEntries = pgTable('library_entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  serieId: uuid('serie_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  status: libraryStatusEnum('status'),
  isFavorite: boolean('is_favorite').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (t) => ({ uniqueEntry: unique().on(t.userId, t.serieId) }))

export const contentReports = pgTable('content_reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  reportedBy: uuid('reported_by').notNull().references(() => users.id),
  chapterReleaseId: uuid('chapter_release_id').references(() => chapterReleases.id),
  reason: reportReasonEnum('reason').notNull(),
  description: text('description'),
  status: reportStatusEnum('status').notNull().default('pending'),
  reviewedBy: uuid('reviewed_by').references(() => users.id),
  resolution: text('resolution'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
```

- `webhook_configurations`/`webhook_delivery_logs` kept as in the original task (no naming issue there)
