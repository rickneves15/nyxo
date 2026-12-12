import { relations } from 'drizzle-orm';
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
} from 'drizzle-orm/pg-core';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';

export const serieStatusEnum = pgEnum('serie_status', [
  'ongoing',
  'completed',
  'hiatus',
  'cancelled',
]);

export const demographicsEnum = pgEnum('demographics', [
  'shounen',
  'shoujo',
  'seinen',
  'josei',
  'kodomomuke',
]);

export const readingLayoutEnum = pgEnum('reading_layout', ['pages', 'long_strip', 'western']);

const generateId = () => UniqueEntityID.create().value;

export const series = pgTable('series', {
  id: uuid('id').primaryKey().$defaultFn(generateId),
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
  searchVector: text('search_vector'),
  createdBy: uuid('created_by').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const chapters = pgTable(
  'chapters',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    serieId: uuid('serie_id')
      .notNull()
      .references(() => series.id, { onDelete: 'restrict' }),
    chapterNumber: varchar('chapter_number', { length: 20 }).notNull(),
    title: varchar('title', { length: 200 }),
    volumeNumber: integer('volume_number'),
    language: varchar('language', { length: 10 }).notNull(),
    pageCount: integer('page_count'),
    publishedDate: date('published_date'),
    isSpecial: boolean('is_special').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => ({
    uniqueChapter: unique().on(t.serieId, t.chapterNumber, t.language),
  })
);

export const seriesRelations = relations(series, ({ many }) => ({
  chapters: many(chapters),
}));

export const chaptersRelations = relations(chapters, ({ one }) => ({
  serie: one(series, {
    fields: [chapters.serieId],
    references: [series.id],
  }),
}));

export type Serie = typeof series.$inferSelect;
export type NewSerie = typeof series.$inferInsert;
export type Chapter = typeof chapters.$inferSelect;
export type NewChapter = typeof chapters.$inferInsert;
