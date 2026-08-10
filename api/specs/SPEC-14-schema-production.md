# SPEC-14: Database schema — Production tables

**Status:** Ready
**Context:** `production`
**Related ClickUp task:** https://app.clickup.com/t/868jj87dw
**Related docs:** `docs/domain-model.md` §4 (Production Context)

---

## 1. Context

Drizzle schema for Production: `workflow_definitions`, `workflow_stages`, `chapter_releases`, `tasks`, `assets`, `qa_reviews`, `workflow_state_history` (append-only).

**⚠️ Important correction:** ClickUp task `[15] DB-005` describes a **versioning** model (`chapter_versions`, `versionNumber`, `currentVersionId`, "immutable once published") that **no longer exists** in the current model — corrections reopen the same `ChapterRelease` (they don't create a new version), per `domain-model.md` §4.1 and the decision on PROD-006 ("no v1/v2/v3 versioning"). The original task's `chapters` table (at the production level, with `canonicalChapterId`) corresponds to what is now `ChapterRelease` — renamed here to avoid a name collision with `catalog.chapters` (the canonical chapter). This spec removes `chapter_versions` entirely and moves `tasks`/`assets`/`qa_reviews` to reference `chapterReleaseId` directly. It also fixes `workRoleEnum` → `serieRoleEnum` (see SPEC-13).

## 2. Out of Scope

- Catalog schema (canonical `chapters`) — SPEC-12
- Collaboration schema (`serie_scoped_roles`, where `requiredRole` comes from) — SPEC-13
- Upload/workflow endpoints — Build Sequence Phase 5 ([40]-[46])

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a ChapterRelease was created with status 'draft'
When the first task is assigned
Then currentWorkflowStageId is set to the first stage (order=0) and status changes to 'in_progress'
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Second release for the same team+chapter+language | `(chapterId, teamId, language)` already exists | `INSERT` | unique constraint violation |
| Deleting a canonical Chapter that has releases | FK `chapter_releases.chapter_id` | `DELETE FROM chapters` (catalog) | blocked (`onDelete: 'restrict'`) |
| Duplicate asset | `(chapterReleaseId, pageNumber, type)` already exists | a new upload of the same one | overwrites (not an error — this is the expected behavior before publishing) |

### 3.3 Edge Cases

- `chapter_releases.currentWorkflowStageId` is null only while `status = 'draft'` (before the first task)
- `workflow_state_history` never gets UPDATE/DELETE — revoke those privileges from the application role in the migration if Neon allows it (otherwise, document it as an application-level invariant)
- Post-publication correction: `qa_reviews` gets a new row on each cycle — the full review history lives across multiple rows, not a single updated row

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

- [ ] **No `chapter_versions` table** — removed relative to the original ClickUp task
- [ ] `chapter_releases` unique on `(chapter_id, team_id, language)`
- [ ] `chapter_releases.reading_layout_override` (nullable enum) present — a field the original task was missing
- [ ] `chapter_releases.current_workflow_stage_id` references `workflow_stages.id`, nullable only when `status = 'draft'`
- [ ] `tasks`/`assets`/`qa_reviews` reference `chapter_release_id` directly (not `chapter_version_id`)
- [ ] `assets` unique on `(chapter_release_id, page_number, type)`
- [ ] `tasks.assignees` is a UUID array with a GIN index
- [ ] `workflow_stages.required_role` uses the `serie_role` enum (from Collaboration, SPEC-13), not `work_role`
- [ ] `workflow_stages` unique on `(workflow_definition_id, order)`
- [ ] Only one `is_default = true` per `team_id` in `workflow_definitions` (partial index)
- [ ] `workflow_state_history` is append-only (documented, UPDATE/DELETE revoked if supported)
- [ ] Migration applies to an empty database with no errors
- [ ] Complete Drizzle relations across all tables
- [ ] Unit tests cover all scenarios in §3 — N/A (pure schema)
- [ ] Integration test for repository (if applicable) — real insert/query, including a test of the GIN index on `assignees`
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

```typescript
export const releaseStatusEnum = pgEnum('release_status', [
  'draft', 'in_progress', 'in_review', 'approved', 'published', 'archived'
])
export const taskStatusEnum = pgEnum('task_status', ['todo', 'in_progress', 'done', 'reopened', 'cancelled'])
export const priorityEnum = pgEnum('priority', ['low', 'normal', 'high', 'urgent'])
export const assetTypeEnum = pgEnum('asset_type', ['raw', 'cleaned', 'redraw', 'translated_text', 'typeset', 'final'])
export const qaDecisionEnum = pgEnum('qa_decision', ['approved', 'rejected'])

export const workflowDefinitions = pgTable('workflow_definitions', {
  id: uuid('id').defaultRandom().primaryKey(),
  teamId: uuid('team_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  isDefault: boolean('is_default').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const workflowStages = pgTable('workflow_stages', {
  id: uuid('id').defaultRandom().primaryKey(),
  workflowDefinitionId: uuid('workflow_definition_id').notNull().references(() => workflowDefinitions.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  order: integer('order').notNull(),
  requiredRole: serieRoleEnum('required_role'),
  isSkippable: boolean('is_skippable').notNull().default(false),
  isQaStage: boolean('is_qa_stage').notNull().default(false),
}, (t) => ({ uniqueOrder: unique().on(t.workflowDefinitionId, t.order) }))

export const chapterReleases = pgTable('chapter_releases', {
  id: uuid('id').defaultRandom().primaryKey(),
  chapterId: uuid('chapter_id').notNull().references(() => chapters.id, { onDelete: 'restrict' }), // catalog.chapters (canonical)
  teamId: uuid('team_id').notNull().references(() => teams.id, { onDelete: 'restrict' }),
  language: varchar('language', { length: 10 }).notNull(),
  readingLayoutOverride: readingLayoutEnum('reading_layout_override'),
  status: releaseStatusEnum('status').notNull().default('draft'),
  currentWorkflowStageId: uuid('current_workflow_stage_id').references(() => workflowStages.id),
  workflowDefinitionId: uuid('workflow_definition_id').notNull().references(() => workflowDefinitions.id, { onDelete: 'restrict' }),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (t) => ({ uniqueRelease: unique().on(t.chapterId, t.teamId, t.language) }))

export const tasks = pgTable('tasks', {
  id: uuid('id').defaultRandom().primaryKey(),
  chapterReleaseId: uuid('chapter_release_id').notNull().references(() => chapterReleases.id, { onDelete: 'cascade' }),
  workflowStageId: uuid('workflow_stage_id').notNull().references(() => workflowStages.id, { onDelete: 'restrict' }),
  type: varchar('type', { length: 100 }).notNull(),
  assignees: uuid('assignees').array().notNull().default([]),
  startPage: integer('start_page'),
  endPage: integer('end_page'),
  status: taskStatusEnum('status').notNull().default('todo'),
  priority: priorityEnum('priority').notNull().default('normal'),
  dueDate: timestamp('due_date'),
  rejectionReason: text('rejection_reason'),
  createdBy: uuid('created_by').notNull().references(() => users.id),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
// GIN index on assignees for "my tasks" queries (@> [userId])

export const assets = pgTable('assets', {
  id: uuid('id').defaultRandom().primaryKey(),
  chapterReleaseId: uuid('chapter_release_id').notNull().references(() => chapterReleases.id, { onDelete: 'cascade' }),
  type: assetTypeEnum('type').notNull(),
  pageNumber: integer('page_number').notNull(),
  fileUrl: varchar('file_url', { length: 1000 }).notNull(),
  fileKey: varchar('file_key', { length: 500 }).notNull(),
  fileSizeBytes: integer('file_size_bytes').notNull(),
  mimeType: varchar('mime_type', { length: 100 }).notNull(),
  width: integer('width'),
  height: integer('height'),
  isDeleted: boolean('is_deleted').notNull().default(false),
  uploadedBy: uuid('uploaded_by').notNull().references(() => users.id),
  uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
}, (t) => ({ uniqueAsset: unique().on(t.chapterReleaseId, t.pageNumber, t.type) }))

export const qaReviews = pgTable('qa_reviews', {
  id: uuid('id').defaultRandom().primaryKey(),
  chapterReleaseId: uuid('chapter_release_id').notNull().references(() => chapterReleases.id, { onDelete: 'cascade' }),
  reviewedBy: uuid('reviewed_by').notNull().references(() => users.id),
  decision: qaDecisionEnum('decision').notNull(),
  comments: text('comments'),
  pageAnnotations: jsonb('page_annotations').default([]),
  reviewedAt: timestamp('reviewed_at').defaultNow().notNull(),
})

export const workflowStateHistory = pgTable('workflow_state_history', {
  id: uuid('id').defaultRandom().primaryKey(),
  chapterReleaseId: uuid('chapter_release_id').notNull().references(() => chapterReleases.id),
  fromStageId: uuid('from_stage_id').references(() => workflowStages.id),
  toStageId: uuid('to_stage_id').notNull().references(() => workflowStages.id),
  transitionedBy: uuid('transitioned_by').notNull().references(() => users.id),
  reason: text('reason'),
  transitionedAt: timestamp('transitioned_at').defaultNow().notNull(),
})
// Append-only — never UPDATE/DELETE
```
