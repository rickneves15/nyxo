import { relations, sql } from 'drizzle-orm'
import {
  boolean,
  date,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

export const serieStatusEnum = pgEnum('serie_status', [
  'ongoing',
  'completed',
  'hiatus',
  'cancelled',
])

export const demographicsEnum = pgEnum('demographics', [
  'shounen',
  'shoujo',
  'seinen',
  'josei',
  'kodomomuke',
])

export const readingLayoutEnum = pgEnum('reading_layout', ['pages', 'long_strip', 'western'])

export const suggestionStatusEnum = pgEnum('suggestion_status', ['pending', 'approved', 'rejected'])

export const relationshipTypeEnum = pgEnum('relationship_type', [
  'continuation',
  'sequel',
  'prequel',
  'spin_off',
  'related',
])

const generateId = () => UniqueEntityID.create().value

export const series = pgTable(
  'series',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    title: varchar('title', { length: 300 }).notNull(),
    alternativeTitles: varchar('alternative_titles', { length: 300 }).array().default([]),
    author: varchar('author', { length: 200 }).notNull(),
    artist: varchar('artist', { length: 200 }),
    publisher: varchar('publisher', { length: 200 }),
    status: serieStatusEnum('status').notNull().default('ongoing'),
    demographics: demographicsEnum('demographics').array().default([]),
    genres: varchar('genres', { length: 50 }).array().default([]),
    synopsis: text('synopsis'),
    coverImageUrl: varchar('cover_image_url', { length: 500 }),
    readingLayout: readingLayoutEnum('reading_layout').notNull(),
    isFullColor: boolean('is_full_color').notNull().default(false),
    isPublic: boolean('is_public').notNull().default(false),
    isOfficial: boolean('is_official').notNull().default(false),
    searchVector: text('search_vector'),
    createdBy: uuid('created_by').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    uniqueTitle: unique('series_title_unique').on(t.title),
  })
)

export const chapters = pgTable(
  'chapters',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    serieId: uuid('serie_id')
      .notNull()
      .references(() => series.id, { onDelete: 'restrict' }),
    chapterNumber: integer('chapter_number').notNull(),
    title: varchar('title', { length: 200 }),
    volumeNumber: integer('volume_number'),
    language: varchar('language', { length: 10 }).notNull(),
    pageCount: integer('page_count'),
    publishedDate: date('published_date'),
    isSpecial: boolean('is_special').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    readingLayoutOverride: readingLayoutEnum('reading_layout_override'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    uniqueChapter: unique().on(t.serieId, t.chapterNumber, t.language),
  })
)

export const serieRelationships = pgTable(
  'serie_relationships',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    fromSerieId: uuid('from_serie_id')
      .notNull()
      .references(() => series.id, { onDelete: 'cascade' }),
    toSerieId: uuid('to_serie_id')
      .notNull()
      .references(() => series.id, { onDelete: 'cascade' }),
    type: relationshipTypeEnum('type').notNull(),
    note: varchar('note', { length: 300 }),
    createdBy: uuid('created_by').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    uniquePair: unique().on(t.fromSerieId, t.toSerieId),
  })
)

export const serieSuggestions = pgTable('serie_suggestions', {
  id: uuid('id').primaryKey().$defaultFn(generateId),
  title: varchar('title', { length: 300 }).notNull(),
  alternativeTitles: varchar('alternative_titles', { length: 300 }).array().default([]),
  author: varchar('author', { length: 200 }).notNull(),
  artist: varchar('artist', { length: 200 }),
  publisher: varchar('publisher', { length: 200 }),
  serieStatus: serieStatusEnum('serie_status').notNull().default('ongoing'),
  demographics: demographicsEnum('demographics').array().default([]),
  genres: varchar('genres', { length: 50 }).array().default([]),
  synopsis: text('synopsis'),
  coverImageUrl: varchar('cover_image_url', { length: 500 }),
  readingLayout: readingLayoutEnum('reading_layout').notNull(),
  isFullColor: boolean('is_full_color').notNull().default(false),
  evidence: text('evidence').notNull(),
  suggestionStatus: suggestionStatusEnum('suggestion_status').notNull().default('pending'),
  submittedBy: uuid('submitted_by').notNull(),
  reviewedBy: uuid('reviewed_by'),
  reviewReason: text('review_reason'),
  reviewedAt: timestamp('reviewed_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const serieRelationshipSuggestions = pgTable(
  'serie_relationship_suggestions',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    fromSerieId: uuid('from_serie_id')
      .notNull()
      .references(() => series.id, { onDelete: 'cascade' }),
    toSerieId: uuid('to_serie_id')
      .notNull()
      .references(() => series.id, { onDelete: 'cascade' }),
    type: relationshipTypeEnum('type').notNull(),
    evidence: text('evidence').notNull(),
    suggestionStatus: suggestionStatusEnum('suggestion_status').notNull().default('pending'),
    submittedBy: uuid('submitted_by').notNull(),
    reviewedBy: uuid('reviewed_by'),
    reviewReason: text('review_reason'),
    reviewedAt: timestamp('reviewed_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    uniquePair: unique().on(t.fromSerieId, t.toSerieId, t.type),
  })
)

export const correctionRequests = pgTable(
  'correction_requests',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    serieId: uuid('serie_id').references(() => series.id, { onDelete: 'cascade' }),
    chapterId: uuid('chapter_id').references(() => chapters.id, { onDelete: 'cascade' }),
    field: varchar('field', { length: 100 }).notNull(),
    currentValue: text('current_value').notNull(),
    proposedValue: text('proposed_value').notNull(),
    evidence: text('evidence').notNull(),
    suggestionStatus: suggestionStatusEnum('suggestion_status').notNull().default('pending'),
    submittedBy: uuid('submitted_by').notNull(),
    reviewedBy: uuid('reviewed_by'),
    reviewReason: text('review_reason'),
    reviewedAt: timestamp('reviewed_at'),
    canResubmitAt: timestamp('can_resubmit_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    oneEntityRequired: sql`CHECK (${t.serieId} IS NOT NULL OR ${t.chapterId} IS NOT NULL)`,
    noDuplicatePending: sql`EXCLUDE USING gist (
      ${t.serieId} WITH =,
      ${t.chapterId} WITH =,
      ${t.field} WITH =,
      ${t.suggestionStatus} WITH =
    ) WHERE (${t.suggestionStatus} = 'pending')`,
  })
)

export const seriesRelations = relations(series, ({ many }) => ({
  chapters: many(chapters),
  relationshipsFrom: many(serieRelationships, { relationName: 'fromSerie' }),
  relationshipsTo: many(serieRelationships, { relationName: 'toSerie' }),
  relationshipSuggestionsFrom: many(serieRelationshipSuggestions, { relationName: 'fromSerie' }),
  relationshipSuggestionsTo: many(serieRelationshipSuggestions, { relationName: 'toSerie' }),
  correctionRequests: many(correctionRequests),
}))

export const chaptersRelations = relations(chapters, ({ one, many }) => ({
  serie: one(series, {
    fields: [chapters.serieId],
    references: [series.id],
  }),
  correctionRequests: many(correctionRequests),
}))

export const serieRelationshipsRelations = relations(serieRelationships, ({ one }) => ({
  fromSerie: one(series, {
    fields: [serieRelationships.fromSerieId],
    references: [series.id],
    relationName: 'fromSerie',
  }),
  toSerie: one(series, {
    fields: [serieRelationships.toSerieId],
    references: [series.id],
    relationName: 'toSerie',
  }),
  // createdBy references users (identity context) - FK enforced at DB level via migration
}))

export const serieSuggestionsRelations = relations(serieSuggestions, () => ({
  // submittedBy/reviewedBy reference users (identity context) - FKs enforced at DB level via migration
}))

export const serieRelationshipSuggestionsRelations = relations(
  serieRelationshipSuggestions,
  ({ one }) => ({
    fromSerie: one(series, {
      fields: [serieRelationshipSuggestions.fromSerieId],
      references: [series.id],
      relationName: 'fromSerie',
    }),
    toSerie: one(series, {
      fields: [serieRelationshipSuggestions.toSerieId],
      references: [series.id],
      relationName: 'toSerie',
    }),
    // submittedBy/reviewedBy reference users (identity context) - FKs enforced at DB level via migration
  })
)

export const correctionRequestsRelations = relations(correctionRequests, ({ one }) => ({
  serie: one(series, {
    fields: [correctionRequests.serieId],
    references: [series.id],
  }),
  chapter: one(chapters, {
    fields: [correctionRequests.chapterId],
    references: [chapters.id],
  }),
  // submittedBy/reviewedBy reference users (identity context) - FKs enforced at DB level via migration
}))

export type Serie = typeof series.$inferSelect
export type NewSerie = typeof series.$inferInsert
export type Chapter = typeof chapters.$inferSelect
export type NewChapter = typeof chapters.$inferInsert
export type SerieRelationship = typeof serieRelationships.$inferSelect
export type NewSerieRelationship = typeof serieRelationships.$inferInsert
export type SerieSuggestion = typeof serieSuggestions.$inferSelect
export type NewSerieSuggestion = typeof serieSuggestions.$inferInsert
export type SerieRelationshipSuggestion = typeof serieRelationshipSuggestions.$inferSelect
export type NewSerieRelationshipSuggestion = typeof serieRelationshipSuggestions.$inferInsert
export type CorrectionRequest = typeof correctionRequests.$inferSelect
export type NewCorrectionRequest = typeof correctionRequests.$inferInsert
