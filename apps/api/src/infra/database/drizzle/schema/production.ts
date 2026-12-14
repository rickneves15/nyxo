import { isNotNull, relations, sql } from 'drizzle-orm'
import {
  type AnyPgColumn,
  boolean,
  check,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { QaPageAnnotation } from '@/domains/production/enterprise/entities/qa-review'
import { chapters } from './catalog'
import { serieRoleEnum, teams } from './collaboration'
import { users } from './identity'

const generateId = () => UniqueEntityID.create().value

export const releaseStatusEnum = pgEnum('release_status', [
  'draft',
  'in_progress',
  'in_review',
  'approved',
  'published',
  'archived',
])

export const taskStatusEnum = pgEnum('task_status', [
  'todo',
  'in_progress',
  'done',
  'reopened',
  'cancelled',
])

export const priorityEnum = pgEnum('priority', ['low', 'normal', 'high', 'urgent'])

export const assetTypeEnum = pgEnum('asset_type', [
  'raw',
  'cleaned',
  'redraw',
  'translated_text',
  'typeset',
  'final',
])

export const qaDecisionEnum = pgEnum('qa_decision', ['approved', 'rejected'])
export const publicationVisibilityEnum = pgEnum('publication_visibility', ['private'])
export const publicationStatusEnum = pgEnum('publication_status', ['live'])

export const workflowDefinitions = pgTable('workflow_definitions', {
  id: uuid('id').primaryKey().$defaultFn(generateId),
  teamId: uuid('team_id')
    .notNull()
    .references(() => teams.id, { onDelete: 'cascade' }),
  name: varchar('name', { length: 100 }).notNull(),
  isDefault: boolean('is_default').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  version: integer('version').notNull().default(1),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const workflowStages = pgTable(
  'workflow_stages',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    workflowDefinitionId: uuid('workflow_definition_id')
      .notNull()
      .references(() => workflowDefinitions.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 100 }).notNull(),
    order: integer('order').notNull(),
    requiredRole: serieRoleEnum('required_role'),
    isSkippable: boolean('is_skippable').notNull().default(false),
    isQaStage: boolean('is_qa_stage').notNull().default(false),
  },
  (t) => ({
    uniqueOrder: unique().on(t.workflowDefinitionId, t.order),
  })
)

export const chapterReleases = pgTable(
  'chapter_releases',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    chapterId: uuid('chapter_id')
      .notNull()
      .references(() => chapters.id, { onDelete: 'restrict' }),
    teamId: uuid('team_id')
      .notNull()
      .references(() => teams.id, { onDelete: 'restrict' }),
    language: varchar('language', { length: 10 }).notNull(),
    readingLayoutOverride: varchar('reading_layout_override', { length: 20 }),
    status: releaseStatusEnum('status').notNull().default('draft'),
    currentWorkflowStageId: uuid('current_workflow_stage_id').references(() => workflowStages.id),
    workflowDefinitionId: uuid('workflow_definition_id')
      .notNull()
      .references(() => workflowDefinitions.id, { onDelete: 'restrict' }),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    uniqueRelease: unique().on(t.chapterId, t.teamId, t.language),
  })
)

export const tasks = pgTable('tasks', {
  id: uuid('id').primaryKey().$defaultFn(generateId),
  chapterReleaseId: uuid('chapter_release_id')
    .notNull()
    .references(() => chapterReleases.id, { onDelete: 'cascade' }),
  workflowStageId: uuid('workflow_stage_id')
    .notNull()
    .references(() => workflowStages.id, { onDelete: 'restrict' }),
  type: varchar('type', { length: 100 }).notNull(),
  assignees: uuid('assignees').array().notNull().default([]),
  startPage: integer('start_page'),
  endPage: integer('end_page'),
  status: taskStatusEnum('status').notNull().default('todo'),
  priority: priorityEnum('priority').notNull().default('normal'),
  dueDate: timestamp('due_date'),
  rejectionReason: text('rejection_reason'),
  createdBy: uuid('created_by')
    .notNull()
    .references(() => users.id),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

export const assets = pgTable(
  'assets',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    chapterReleaseId: uuid('chapter_release_id')
      .notNull()
      .references(() => chapterReleases.id, { onDelete: 'cascade' }),
    type: assetTypeEnum('type').notNull(),
    pageNumber: integer('page_number').notNull(),
    fileUrl: varchar('file_url', { length: 1000 }).notNull(),
    fileKey: varchar('file_key', { length: 500 }).notNull(),
    fileSizeBytes: integer('file_size_bytes').notNull(),
    mimeType: varchar('mime_type', { length: 100 }).notNull(),
    width: integer('width'),
    height: integer('height'),
    deletedAt: timestamp('deleted_at'),
    correctionOf: uuid('correction_of').references((): AnyPgColumn => assets.id),
    pendingCorrectionAt: timestamp('pending_correction_at'),
    uploadedBy: uuid('uploaded_by')
      .notNull()
      .references(() => users.id),
    uploadedAt: timestamp('uploaded_at').defaultNow().notNull(),
  },
  (t) => ({
    activeAssetSlot: uniqueIndex('assets_active_slot_unique')
      .on(t.chapterReleaseId, t.pageNumber, t.type)
      .where(sql`${t.deletedAt} is null and ${t.pendingCorrectionAt} is null`),
    pendingCorrection: uniqueIndex('assets_pending_correction_unique')
      .on(t.chapterReleaseId)
      .where(isNotNull(t.pendingCorrectionAt)),
    validPendingCorrection: check(
      'assets_valid_pending_correction',
      sql`${t.pendingCorrectionAt} is null or (${t.correctionOf} is not null and ${t.deletedAt} is null)`
    ),
  })
)

export const qaReviews = pgTable('qa_reviews', {
  id: uuid('id').primaryKey().$defaultFn(generateId),
  chapterReleaseId: uuid('chapter_release_id')
    .notNull()
    .references(() => chapterReleases.id, { onDelete: 'cascade' }),
  reviewedBy: uuid('reviewed_by')
    .notNull()
    .references(() => users.id),
  decision: qaDecisionEnum('decision').notNull(),
  comments: text('comments'),
  pageAnnotations: jsonb('page_annotations').$type<QaPageAnnotation[] | string>().default([]),
  correctionAssetId: uuid('correction_asset_id').references(() => assets.id),
  reviewedAt: timestamp('reviewed_at').defaultNow().notNull(),
})

export const workflowStateHistory = pgTable('workflow_state_history', {
  id: uuid('id').primaryKey().$defaultFn(generateId),
  chapterReleaseId: uuid('chapter_release_id')
    .notNull()
    .references(() => chapterReleases.id),
  fromStageId: uuid('from_stage_id').references(() => workflowStages.id),
  toStageId: uuid('to_stage_id')
    .notNull()
    .references(() => workflowStages.id),
  transitionedBy: uuid('transitioned_by')
    .notNull()
    .references(() => users.id),
  reason: text('reason'),
  transitionedAt: timestamp('transitioned_at').defaultNow().notNull(),
})

export const publications = pgTable(
  'publications',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    chapterReleaseId: uuid('chapter_release_id')
      .notNull()
      .references(() => chapterReleases.id, { onDelete: 'restrict' }),
    visibility: publicationVisibilityEnum('visibility').notNull().default('private'),
    status: publicationStatusEnum('status').notNull().default('live'),
    publishedBy: uuid('published_by')
      .notNull()
      .references(() => users.id),
    publishedAt: timestamp('published_at').notNull().defaultNow(),
  },
  (table) => ({ uniqueRelease: unique().on(table.chapterReleaseId) })
)

export const workflowDefinitionsRelations = relations(workflowDefinitions, ({ one, many }) => ({
  team: one(teams, {
    fields: [workflowDefinitions.teamId],
    references: [teams.id],
  }),
  stages: many(workflowStages),
  chapterReleases: many(chapterReleases),
}))

export const workflowStagesRelations = relations(workflowStages, ({ one, many }) => ({
  workflowDefinition: one(workflowDefinitions, {
    fields: [workflowStages.workflowDefinitionId],
    references: [workflowDefinitions.id],
  }),
  tasks: many(tasks),
  chapterReleasesAsCurrent: many(chapterReleases, {
    relationName: 'currentStage',
  }),
  chapterReleasesAsDefinition: many(chapterReleases, {
    relationName: 'workflowDefinition',
  }),
  fromHistory: many(workflowStateHistory, { relationName: 'fromStage' }),
  toHistory: many(workflowStateHistory, { relationName: 'toStage' }),
}))

export const chapterReleasesRelations = relations(chapterReleases, ({ one, many }) => ({
  chapter: one(chapters, {
    fields: [chapterReleases.chapterId],
    references: [chapters.id],
  }),
  team: one(teams, {
    fields: [chapterReleases.teamId],
    references: [teams.id],
  }),
  workflowDefinition: one(workflowDefinitions, {
    fields: [chapterReleases.workflowDefinitionId],
    references: [workflowDefinitions.id],
    relationName: 'workflowDefinition',
  }),
  currentWorkflowStage: one(workflowStages, {
    fields: [chapterReleases.currentWorkflowStageId],
    references: [workflowStages.id],
    relationName: 'currentStage',
  }),
  tasks: many(tasks),
  assets: many(assets),
  qaReviews: many(qaReviews),
  workflowStateHistory: many(workflowStateHistory),
}))

export const tasksRelations = relations(tasks, ({ one }) => ({
  chapterRelease: one(chapterReleases, {
    fields: [tasks.chapterReleaseId],
    references: [chapterReleases.id],
  }),
  workflowStage: one(workflowStages, {
    fields: [tasks.workflowStageId],
    references: [workflowStages.id],
  }),
  createdByUser: one(users, {
    fields: [tasks.createdBy],
    references: [users.id],
  }),
}))

export const assetsRelations = relations(assets, ({ one }) => ({
  chapterRelease: one(chapterReleases, {
    fields: [assets.chapterReleaseId],
    references: [chapterReleases.id],
  }),
  uploadedByUser: one(users, {
    fields: [assets.uploadedBy],
    references: [users.id],
  }),
}))

export const qaReviewsRelations = relations(qaReviews, ({ one }) => ({
  chapterRelease: one(chapterReleases, {
    fields: [qaReviews.chapterReleaseId],
    references: [chapterReleases.id],
  }),
  reviewedByUser: one(users, {
    fields: [qaReviews.reviewedBy],
    references: [users.id],
  }),
}))

export const workflowStateHistoryRelations = relations(workflowStateHistory, ({ one }) => ({
  chapterRelease: one(chapterReleases, {
    fields: [workflowStateHistory.chapterReleaseId],
    references: [chapterReleases.id],
  }),
  fromStage: one(workflowStages, {
    fields: [workflowStateHistory.fromStageId],
    references: [workflowStages.id],
    relationName: 'fromStage',
  }),
  toStage: one(workflowStages, {
    fields: [workflowStateHistory.toStageId],
    references: [workflowStages.id],
    relationName: 'toStage',
  }),
  transitionedByUser: one(users, {
    fields: [workflowStateHistory.transitionedBy],
    references: [users.id],
  }),
}))

export type WorkflowDefinition = typeof workflowDefinitions.$inferSelect
export type NewWorkflowDefinition = typeof workflowDefinitions.$inferInsert
export type WorkflowStage = typeof workflowStages.$inferSelect
export type NewWorkflowStage = typeof workflowStages.$inferInsert
export type ChapterRelease = typeof chapterReleases.$inferSelect
export type NewChapterRelease = typeof chapterReleases.$inferInsert
export type Task = typeof tasks.$inferSelect
export type NewTask = typeof tasks.$inferInsert
export type Asset = typeof assets.$inferSelect
export type NewAsset = typeof assets.$inferInsert
export type QAReview = typeof qaReviews.$inferSelect
export type NewQAReview = typeof qaReviews.$inferInsert
export type WorkflowStateHistory = typeof workflowStateHistory.$inferSelect
export type Publication = typeof publications.$inferSelect
export type NewWorkflowStateHistory = typeof workflowStateHistory.$inferInsert
