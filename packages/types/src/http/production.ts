import { z } from 'zod'

export const createReleaseBodySchema = z.strictObject({
  chapterId: z.uuid(),
  teamId: z.uuid(),
  language: z.string().regex(/^[A-Za-z]{2}$/),
})

export type CreateReleaseBody = z.infer<typeof createReleaseBodySchema>

const releaseStatusSchema = z.enum([
  'draft',
  'in_progress',
  'in_review',
  'approved',
  'published',
  'archived',
])

const releaseSummarySchema = z.object({
  id: z.uuid(),
  chapterId: z.uuid(),
  teamId: z.uuid(),
  language: z.string(),
  status: releaseStatusSchema,
  workflowDefinitionId: z.uuid(),
  currentWorkflowStageId: z.uuid().nullable(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
})

const releaseViewSchema = releaseSummarySchema.partial({ workflowDefinitionId: true })

export const pilotBoardResponseSchema = z.object({
  teamId: z.uuid(),
  columns: z
    .array(
      z.object({
        stageId: z.uuid(),
        name: z.string(),
        order: z.number().int().nonnegative(),
        releases: z.array(releaseSummarySchema),
      })
    )
    .length(7),
})

export type PilotBoardResponse = z.infer<typeof pilotBoardResponseSchema>

export const pilotBoardParamsSchema = z.object({
  teamId: z.union([z.uuid(), z.literal('solo-pilot')]),
})

export type PilotBoardParams = z.infer<typeof pilotBoardParamsSchema>

export const createReleaseResponseSchema = z.object({
  release: releaseSummarySchema.extend({
    id: z.uuidv7(),
    language: z.string().regex(/^[a-z]{2}$/),
    status: z.literal('draft'),
    currentWorkflowStageId: z.uuid(),
  }),
})

export type CreateReleaseResponse = z.infer<typeof createReleaseResponseSchema>

export const listReleasesQuerySchema = z.object({
  teamId: z.uuid().optional(),
  privatePublication: z.literal('live').optional(),
  status: releaseStatusSchema.optional(),
  stage: z.uuid().optional(),
  page: z
    .string()
    .regex(/^[0-9]+$/)
    .pipe(z.coerce.number<string>().int().min(1).max(2147483647))
    .default(1),
  limit: z
    .string()
    .regex(/^[0-9]+$/)
    .pipe(z.coerce.number<string>().int().min(1).max(100))
    .default(20),
})

export type ListReleasesQuery = z.infer<typeof listReleasesQuerySchema>

export const listReleasesResponseSchema = z.object({
  data: z.array(releaseViewSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
  }),
})

export type ListReleasesResponse = z.infer<typeof listReleasesResponseSchema>

export const releaseIdParamsSchema = z.object({ id: z.uuid() })

export type ReleaseIdParams = z.infer<typeof releaseIdParamsSchema>

const taskSummarySchema = z.object({
  id: z.uuid(),
  workflowStageId: z.uuid(),
  type: z.string(),
  assignees: z.array(z.uuid()),
  startPage: z.number().int().nullable(),
  endPage: z.number().int().nullable(),
  status: z.enum(['todo', 'in_progress', 'done', 'reopened', 'cancelled']),
  priority: z.enum(['low', 'normal', 'high', 'urgent']),
})

const assetTypeSchema = z.enum(['raw', 'cleaned', 'redraw', 'translated_text', 'typeset', 'final'])
const assetSummarySchema = z.object({
  id: z.uuid(),
  type: assetTypeSchema,
  pageNumber: z.number().int(),
  fileSizeBytes: z.number().int(),
  mimeType: z.string(),
  width: z.number().int().nullable(),
  height: z.number().int().nullable(),
  uploadedAt: z.iso.datetime(),
})

export const releaseDetailResponseSchema = z.object({
  release: releaseViewSchema,
  tasks: z.array(taskSummarySchema),
  assets: z.array(assetSummarySchema),
  currentStage: z
    .object({
      id: z.uuid(),
      name: z.string(),
      order: z.number().int(),
      isQaStage: z.boolean(),
    })
    .nullable(),
})

export type ReleaseDetailResponse = z.infer<typeof releaseDetailResponseSchema>

export const createTaskParamsSchema = z.object({ releaseId: z.uuid() })
export type CreateTaskParams = z.infer<typeof createTaskParamsSchema>

export const createTaskBodySchema = z.strictObject({
  workflowStageId: z.uuid(),
  assigneeId: z.uuid().optional().describe('Defaults to the authenticated operator'),
  pageRange: z.string().max(21).optional().describe('Inclusive range, e.g. 1-10'),
  priority: z.enum(['low', 'normal', 'high']).optional().describe('Defaults to normal'),
})
export type CreateTaskBody = z.infer<typeof createTaskBodySchema>

export const createTaskResponseSchema = z.object({
  task: taskSummarySchema.extend({
    id: z.uuidv7(),
    assignees: z.array(z.uuid()).length(1),
    status: z.literal('todo'),
    priority: z.enum(['low', 'normal', 'high']),
  }),
})
export type CreateTaskResponse = z.infer<typeof createTaskResponseSchema>

export const taskIdParamsSchema = z.object({ id: z.uuid() })
export type TaskIdParams = z.infer<typeof taskIdParamsSchema>

export const taskProgressResponseSchema = z.object({ task: taskSummarySchema })
export type TaskProgressResponse = z.infer<typeof taskProgressResponseSchema>

export const advanceReleaseBodySchema = z.strictObject({ targetStageId: z.uuid() })
export type AdvanceReleaseBody = z.infer<typeof advanceReleaseBodySchema>

export const advanceReleaseResponseSchema = z.object({ release: releaseSummarySchema })
export type AdvanceReleaseResponse = z.infer<typeof advanceReleaseResponseSchema>

const qaPageNoteSchema = z.strictObject({
  pageNumber: z.number().int().min(1).max(2147483647),
  text: z.string().trim().min(1),
})

export const qaReviewBodySchema = z.strictObject({
  correctionAssetId: z.uuid().optional(),
  notes: z.string().trim().min(20),
  pageAnnotations: z
    .array(
      z.union([
        qaPageNoteSchema,
        qaPageNoteSchema.extend({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) }),
      ])
    )
    .optional(),
})
export type QaReviewBody = z.infer<typeof qaReviewBodySchema>

export const qaReviewResponseSchema = advanceReleaseResponseSchema
export type QaReviewResponse = z.infer<typeof qaReviewResponseSchema>

const assetImageTypeSchema = z.enum(['raw', 'cleaned', 'redraw', 'typeset', 'final'])
const assetImageMimeTypeSchema = z.enum(['image/jpeg', 'image/png', 'image/webp'])

export const assetUploadParamsSchema = z.object({ releaseId: z.uuid() })
export type AssetUploadParams = z.infer<typeof assetUploadParamsSchema>

export const assetIdParamsSchema = z.object({ id: z.uuid() })
export type AssetIdParams = z.infer<typeof assetIdParamsSchema>

const assetPageNumberSchema = z
  .string()
  .regex(/^[1-9][0-9]*$/)
  .pipe(z.coerce.number<string>().int().min(1).max(2147483647))

export const assetUploadFieldsSchema = z
  .object({
    type: assetImageTypeSchema,
    pageNumber: assetPageNumberSchema,
    correction: z.literal('true').optional(),
    correctsAssetId: z.uuid().optional(),
  })
  .refine(
    ({ correction, correctsAssetId }) =>
      (correction === 'true') === (correctsAssetId !== undefined),
    { error: 'Correction uploads require both correction=true and correctsAssetId' }
  )

export const listAssetsQuerySchema = z.object({
  type: assetTypeSchema.optional(),
  pageNumber: assetPageNumberSchema.optional(),
})
export type ListAssetsQuery = z.infer<typeof listAssetsQuerySchema>

export const listAssetsResponseSchema = z.object({ data: z.array(assetSummarySchema) })
export type ListAssetsResponse = z.infer<typeof listAssetsResponseSchema>

export const pendingCorrectionParamsSchema = z.object({ releaseId: z.uuid() })
export type PendingCorrectionParams = z.infer<typeof pendingCorrectionParamsSchema>

export const pendingCorrectionResponseSchema = z.object({
  pending: z
    .object({
      asset: assetSummarySchema,
      correctsAssetId: z.uuid(),
    })
    .nullable(),
})
export type PendingCorrectionResponse = z.infer<typeof pendingCorrectionResponseSchema>

export const assetPreviewResponseSchema = z.object({
  url: z.url(),
  expiresAt: z.iso.datetime(),
})
export type AssetPreviewResponse = z.infer<typeof assetPreviewResponseSchema>

const publicationSchema = z.object({
  id: z.uuidv7(),
  chapterReleaseId: z.uuid(),
  visibility: z.literal('private'),
  status: z.literal('live'),
  publishedAt: z.iso.datetime(),
})

const publicationPageSchema = assetPreviewResponseSchema.extend({
  id: z.uuid(),
  pageNumber: z.number().int().positive(),
  width: z.number().int().positive().nullable(),
  height: z.number().int().positive().nullable(),
})

export const publishReleaseResponseSchema = z.object({ publication: publicationSchema })
export type PublishReleaseResponse = z.infer<typeof publishReleaseResponseSchema>

export const privatePublicationResponseSchema = publishReleaseResponseSchema.extend({
  pages: z.array(publicationPageSchema),
})
export type PrivatePublicationResponse = z.infer<typeof privatePublicationResponseSchema>

export const privateChapterParamsSchema = z.object({ chapterReleaseId: z.uuid() })
export type PrivateChapterParams = z.infer<typeof privateChapterParamsSchema>

export const privateChapterResponseSchema = privatePublicationResponseSchema.extend({
  chapter: z.object({ serieTitle: z.string(), number: z.string(), title: z.string().nullable() }),
  readingLayout: z.enum(['pages', 'long_strip', 'western']),
  isFullColor: z.boolean(),
})
export type PrivateChapterResponse = z.infer<typeof privateChapterResponseSchema>

export const assetUploadResponseSchema = z.object({
  asset: z.object({
    id: z.uuidv7(),
    type: assetImageTypeSchema,
    pageNumber: z.number().int().positive(),
    mimeType: assetImageMimeTypeSchema,
    fileSizeBytes: z.number().int().positive(),
    width: z.number().int().min(800),
    height: z.number().int().min(800),
    previewUrl: z.url(),
    expiresAt: z.iso.datetime(),
    correctionOf: z.uuid().nullable().optional(),
  }),
})
export type AssetUploadResponse = z.infer<typeof assetUploadResponseSchema>

export const teamIdParamsSchema = z.object({
  teamId: z.uuid(),
})

export type TeamIdParams = z.infer<typeof teamIdParamsSchema>

export const serieRoleSchema = z.enum(['translator', 'cleaner', 'typesetter', 'qa', 'redrawer'])

export type SerieRole = z.infer<typeof serieRoleSchema>

export const workflowStageBodySchema = z.object({
  name: z.string().min(1).max(50),
  order: z.number().int().positive(),
  requiredRole: serieRoleSchema.optional(),
  isQaStage: z.boolean(),
})

export type WorkflowStageBody = z.infer<typeof workflowStageBodySchema>

export const createWorkflowDefinitionBodySchema = z.object({
  name: z.string().min(1).max(100),
  stages: z.array(workflowStageBodySchema).min(2),
})

export type CreateWorkflowDefinitionBody = z.infer<typeof createWorkflowDefinitionBodySchema>

export const updateWorkflowDefinitionBodySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
  stages: z.array(workflowStageBodySchema).min(2).optional(),
})

export type UpdateWorkflowDefinitionBody = z.infer<typeof updateWorkflowDefinitionBodySchema>

export const workflowDefinitionParamsSchema = z.object({
  id: z.uuid(),
})

export type WorkflowDefinitionParams = z.infer<typeof workflowDefinitionParamsSchema>

export const workflowDefinitionViewModelSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  isDefault: z.boolean(),
  isActive: z.boolean(),
  version: z.number().int().positive(),
  stages: z.array(
    z.object({
      id: z.uuid(),
      name: z.string(),
      order: z.number().int().nonnegative(),
      requiredRole: serieRoleSchema.optional(),
      isSkippable: z.boolean(),
      isQaStage: z.boolean(),
    })
  ),
  createdAt: z.iso.datetime(),
})

export type WorkflowDefinitionViewModel = z.infer<typeof workflowDefinitionViewModelSchema>

export const workflowDefinitionListResponseSchema = z.object({
  data: z.array(workflowDefinitionViewModelSchema),
})

export type WorkflowDefinitionListResponse = z.infer<typeof workflowDefinitionListResponseSchema>

export const workflowDefinitionSingleResponseSchema = z.object({
  data: workflowDefinitionViewModelSchema,
})

export type WorkflowDefinitionSingleResponse = z.infer<
  typeof workflowDefinitionSingleResponseSchema
>

export const workflowDefinitionCreateResponseSchema = z.object({
  data: workflowDefinitionViewModelSchema,
})

export type WorkflowDefinitionCreateResponse = z.infer<
  typeof workflowDefinitionCreateResponseSchema
>
