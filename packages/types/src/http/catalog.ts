import { z } from 'zod'

export const catalogSerieSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  alternativeTitles: z.array(z.string()).default([]),
  author: z.string(),
  artist: z.string().nullable(),
  publisher: z.string().nullable(),
  status: z.enum(['ongoing', 'completed', 'hiatus', 'cancelled']),
  demographics: z.enum(['shounen', 'shoujo', 'seinen', 'josei', 'kodomomuke']).nullable(),
  genres: z.array(z.string()).default([]),
  synopsis: z.string().nullable(),
  coverImageUrl: z.string().url().nullable(),
  readingLayout: z.enum(['pages', 'long_strip', 'western']),
  isFullColor: z.boolean(),
  isPublic: z.boolean(),
  isOfficial: z.boolean(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export type CatalogSerie = z.infer<typeof catalogSerieSchema>

export const catalogChapterSchema = z.object({
  id: z.uuid(),
  number: z.string(),
  title: z.string().nullable(),
  language: z.string(),
  pageCount: z.int().positive().nullable(),
  publishedDate: z.iso.date().nullable(),
  isSpecial: z.boolean(),
  sortOrder: z.int(),
  serie: z.object({
    id: z.uuid(),
    title: z.string(),
  }),
})

export type CatalogChapter = z.infer<typeof catalogChapterSchema>

export const catalogChaptersResponseSchema = z.object({
  data: z.array(catalogChapterSchema),
})

export type CatalogChaptersResponse = z.infer<typeof catalogChaptersResponseSchema>

export const serieRelationshipSchema = z.object({
  id: z.uuid(),
  fromSerie: z.object({
    id: z.uuid(),
    title: z.string(),
  }),
  toSerie: z.object({
    id: z.uuid(),
    title: z.string(),
  }),
  type: z.enum(['continuation', 'sequel', 'prequel', 'spin_off', 'related']),
  note: z.string().nullable(),
  createdAt: z.iso.datetime(),
})

export type SerieRelationship = z.infer<typeof serieRelationshipSchema>

export const serieRelationshipsResponseSchema = z.object({
  data: z.array(serieRelationshipSchema),
})

export type SerieRelationshipsResponse = z.infer<typeof serieRelationshipsResponseSchema>

export const serieSuggestionSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  alternativeTitles: z.array(z.string()).default([]),
  author: z.string(),
  artist: z.string().nullable(),
  publisher: z.string().nullable(),
  serieStatus: z.enum(['ongoing', 'completed', 'hiatus', 'cancelled']),
  demographics: z.enum(['shounen', 'shoujo', 'seinen', 'josei', 'kodomomuke']).nullable(),
  genres: z.array(z.string()).default([]),
  synopsis: z.string().nullable(),
  coverImageUrl: z.string().url().nullable(),
  readingLayout: z.enum(['pages', 'long_strip', 'western']),
  isFullColor: z.boolean(),
  evidence: z.string(),
  suggestionStatus: z.enum(['pending', 'approved', 'rejected']),
  submittedBy: z.uuid(),
  reviewedBy: z.uuid().nullable(),
  reviewReason: z.string().nullable(),
  reviewedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export type SerieSuggestion = z.infer<typeof serieSuggestionSchema>

export const serieSuggestionsResponseSchema = z.object({
  data: z.array(serieSuggestionSchema),
})

export type SerieSuggestionsResponse = z.infer<typeof serieSuggestionsResponseSchema>

export const serieRelationshipSuggestionSchema = z.object({
  id: z.uuid(),
  fromSerie: z.object({
    id: z.uuid(),
    title: z.string(),
  }),
  toSerie: z.object({
    id: z.uuid(),
    title: z.string(),
  }),
  type: z.enum(['continuation', 'sequel', 'prequel', 'spin_off', 'related']),
  evidence: z.string(),
  status: z.enum(['pending', 'approved', 'rejected']),
  submittedBy: z.uuid(),
  reviewedBy: z.uuid().nullable(),
  reviewReason: z.string().nullable(),
  reviewedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export type SerieRelationshipSuggestion = z.infer<typeof serieRelationshipSuggestionSchema>

export const serieRelationshipSuggestionsResponseSchema = z.object({
  data: z.array(serieRelationshipSuggestionSchema),
})

export type SerieRelationshipSuggestionsResponse = z.infer<
  typeof serieRelationshipSuggestionsResponseSchema
>

export const correctionRequestSchema = z.object({
  id: z.uuid(),
  serie: z.object({ id: z.uuid(), title: z.string() }).nullable(),
  chapter: z.object({ id: z.uuid(), number: z.string() }).nullable(),
  field: z.string(),
  currentValue: z.string(),
  proposedValue: z.string(),
  evidence: z.string(),
  status: z.enum(['pending', 'approved', 'rejected']),
  submittedBy: z.uuid(),
  reviewedBy: z.uuid().nullable(),
  reviewReason: z.string().nullable(),
  reviewedAt: z.iso.datetime().nullable(),
  canResubmitAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

export type CorrectionRequest = z.infer<typeof correctionRequestSchema>

export const correctionRequestsResponseSchema = z.object({
  data: z.array(correctionRequestSchema),
})

export type CorrectionRequestsResponse = z.infer<typeof correctionRequestsResponseSchema>

// Request schemas for mutations

export const createSerieSuggestionRequestSchema = z.object({
  title: z.string().min(1).max(300),
  alternativeTitles: z.array(z.string().max(300)).max(10).default([]),
  author: z.string().min(1).max(200),
  artist: z.string().max(200).nullable().optional(),
  publisher: z.string().max(200).nullable().optional(),
  serieStatus: z.enum(['ongoing', 'completed', 'hiatus', 'cancelled']).default('ongoing'),
  demographics: z
    .enum(['shounen', 'shoujo', 'seinen', 'josei', 'kodomomuke'])
    .nullable()
    .optional(),
  genres: z.array(z.string().max(50)).max(10).default([]),
  synopsis: z.string().max(2000).nullable().optional(),
  coverImageUrl: z.string().url().max(500).nullable().optional(),
  readingLayout: z.enum(['pages', 'long_strip', 'western']),
  isFullColor: z.boolean().default(false),
  evidence: z.string().min(10),
})

export type CreateSerieSuggestionRequest = z.infer<typeof createSerieSuggestionRequestSchema>

export const createSerieRelationshipSuggestionRequestSchema = z.object({
  fromSerieId: z.uuid(),
  toSerieId: z.uuid(),
  type: z.enum(['continuation', 'sequel', 'prequel', 'spin_off', 'related']),
  evidence: z.string().min(10),
})

export type CreateSerieRelationshipSuggestionRequest = z.infer<
  typeof createSerieRelationshipSuggestionRequestSchema
>

export const createCorrectionRequestSchema = z
  .object({
    serieId: z.uuid().optional(),
    chapterId: z.uuid().optional(),
    field: z.string().min(1).max(100),
    currentValue: z.string().min(1),
    proposedValue: z.string().min(1),
    evidence: z.string().min(10),
  })
  .refine((data) => data.serieId !== undefined || data.chapterId !== undefined, {
    message: 'Either serieId or chapterId must be provided',
    path: ['serieId'],
  })
  .refine((data) => !(data.serieId !== undefined && data.chapterId !== undefined), {
    message: 'Only one of serieId or chapterId can be provided',
    path: ['chapterId'],
  })

export type CreateCorrectionRequest = z.infer<typeof createCorrectionRequestSchema>

export const reviewRequestSchema = z
  .object({
    status: z.enum(['approved', 'rejected']),
    reviewReason: z.string().min(1).optional(),
  })
  .refine(
    (data) => data.status !== 'rejected' || (data.reviewReason && data.reviewReason.length > 0),
    { message: 'reviewReason is required when status is rejected', path: ['reviewReason'] }
  )

export type ReviewRequest = z.infer<typeof reviewRequestSchema>
