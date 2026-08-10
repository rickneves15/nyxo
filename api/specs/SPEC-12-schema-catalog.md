# SPEC-12: Database schema — Catalog tables

**Status:** Ready
**Context:** `catalog`
**Related ClickUp task:** https://app.clickup.com/t/868jj87d1
**Related docs:** `docs/domain-model.md` §3 (Catalog Context), `docs/decisions-log.md`

---

## 1. Context

Drizzle schema for the Catalog bounded context: `series`, `chapters`, `serie_relationships`, `serie_relationship_suggestions`, `correction_requests`, `serie_suggestions`.

**⚠️ Important correction:** ClickUp task `[13] DB-003` is **pre-rename** — it uses `works`/`workId`/`WorkMetadataCorrectionRequests` (the abandoned `Work` terminology) and has no `SerieRelationship`, `SerieRelationshipSuggestion`, `SerieSuggestion`, nor the `readingLayout`/`isFullColor`/`isPublic` fields of the current `Serie`. This spec uses the **current, complete** model from `domain-model.md` §3, not the content of the ClickUp task. **The task needs to be rewritten** — the gap is large enough that it isn't a simple naming fix; the whole schema is out of date.

## 2. Out of Scope

- `ChapterRelease` and the other Production tables (SPEC-14)
- Full-text search index: the *strategy* (trigger + `tsvector`) carries over from the original task, adapted to `series.title`/`alternativeTitles`/`author`

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given the Catalog schema has been migrated
When `SELECT * FROM series WHERE search_vector @@ plainto_tsquery('english', 'one piece')` is run
Then it returns the matching series, ordered by relevance
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Deleting a `Serie` with an associated `Chapter` | FK `chapters.serie_id` referencing it | `DELETE FROM series` | blocked (`onDelete: 'restrict'`) |
| Duplicate chapter | `(serieId, chapterNumber, language)` already exists | `INSERT` into `chapters` | unique constraint violation |
| `CorrectionRequest` with neither `serieId` nor `chapterId` | both null | `INSERT` | `CHECK` constraint violation |

### 3.3 Edge Cases

- `chapterNumber` is `varchar`, not numeric — needs to support `"47.5"`, `"extra"`, `"omake"`; ordering uses `CAST(chapter_number AS FLOAT)` for standard chapters and `sortOrder` for specials (`isSpecial = true`)
- `Serie` has no `slug` field (only `Team` has one — see decision 0011)
- `SerieRelationship` requires both series to have `isPublic = true`; this isn't enforced at the schema level (it's an application rule), but the index on `isPublic` helps the query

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

- [ ] `series` includes `readingLayout` (enum `pages|long_strip|western`, NOT NULL) and `isFullColor` (boolean, default false) — fields the original ClickUp task didn't have
- [ ] `series.isPublic` defaults to `false`; only changeable to `true` by the application layer (`platform_admin`)
- [ ] `chapters` unique on `(serie_id, chapter_number, language)`
- [ ] `chapters.serie_id` with `onDelete: 'restrict'` — doesn't delete a series that has chapters
- [ ] `serie_relationships` has no duplicate `(from_serie_id, to_serie_id)`
- [ ] `correction_requests`: a CHECK guarantees `serie_id IS NOT NULL OR chapter_id IS NOT NULL`
- [ ] `serie_suggestions` and `serie_relationship_suggestions` have `status` (`pending|approved|rejected`) and a required `reviewReason` when `rejected` (validated in the application, not the schema)
- [ ] FTS trigger populates `series.search_vector` on INSERT/UPDATE, with weights: title (A) > alternative titles (B) > author (C)
- [ ] `SELECT ... WHERE search_vector @@ plainto_tsquery(...)` returns correct results
- [ ] Drizzle relations: `series` → `chapters`, `series` → `serie_relationships` (from/to), `series`/`chapters` → `correction_requests`
- [ ] Unit tests cover all scenarios in §3 — N/A (pure schema)
- [ ] Integration test for repository (if applicable) — real insert/query against the test database, including the FTS trigger
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

```typescript
export const serieStatusEnum = pgEnum('serie_status', ['ongoing', 'completed', 'hiatus', 'cancelled'])
export const demographicsEnum = pgEnum('demographics', ['shounen', 'shoujo', 'seinen', 'josei', 'kodomomuke'])
export const readingLayoutEnum = pgEnum('reading_layout', ['pages', 'long_strip', 'western'])
export const suggestionStatusEnum = pgEnum('suggestion_status', ['pending', 'approved', 'rejected'])
export const relationshipTypeEnum = pgEnum('relationship_type', ['continuation', 'sequel', 'prequel', 'spin_off', 'related'])

export const series = pgTable('series', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 300 }).notNull(),
  alternativeTitles: varchar('alternative_titles', { length: 300 }).array().default([]),
  author: varchar('author', { length: 200 }).notNull(),
  artist: varchar('artist', { length: 200 }),
  publisher: varchar('publisher', { length: 200 }),
  status: serieStatusEnum('status').notNull().default('ongoing'),
  demographics: demographicsEnum('demographics'),
  genres: varchar('genres', { length: 50 }).array().default([]),
  synopsis: text('synopsis'),
  coverImageUrl: varchar('cover_image_url', { length: 500 }),
  readingLayout: readingLayoutEnum('reading_layout').notNull(),
  isFullColor: boolean('is_full_color').notNull().default(false),
  isPublic: boolean('is_public').notNull().default(false),
  isOfficial: boolean('is_official').notNull().default(false),
  searchVector: sql<string>`tsvector`.as('search_vector'),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const chapters = pgTable('chapters', {
  id: uuid('id').defaultRandom().primaryKey(),
  serieId: uuid('serie_id').notNull().references(() => series.id, { onDelete: 'restrict' }),
  chapterNumber: varchar('chapter_number', { length: 20 }).notNull(),
  title: varchar('title', { length: 200 }),
  volumeNumber: integer('volume_number'),
  language: varchar('language', { length: 10 }).notNull(),
  pageCount: integer('page_count'),
  publishedDate: date('published_date'),
  isSpecial: boolean('is_special').notNull().default(false),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({ uniqueChapter: unique().on(t.serieId, t.chapterNumber, t.language) }))

export const serieRelationships = pgTable('serie_relationships', {
  id: uuid('id').defaultRandom().primaryKey(),
  fromSerieId: uuid('from_serie_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  toSerieId: uuid('to_serie_id').notNull().references(() => series.id, { onDelete: 'cascade' }),
  type: relationshipTypeEnum('type').notNull(),
  note: varchar('note', { length: 300 }),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({ uniquePair: unique().on(t.fromSerieId, t.toSerieId) }))
```

- `correction_requests` and `serie_relationship_suggestions`/`serie_suggestions` follow the same `pending/approved/rejected` + `reviewedBy`/`reviewReason`/`canResubmitAt` pattern already used in `scanlator_applications` (SPEC-11) — reuse the same column style
- FTS trigger: same approach as the original task (a `plpgsql` function + `CREATE TRIGGER ... BEFORE INSERT OR UPDATE`), but on `series` with the current fields
