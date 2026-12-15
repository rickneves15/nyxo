import { applyDecorators, HttpStatus } from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  type ApiResponseSchemaHost,
  ApiTags,
} from '@nestjs/swagger'
import {
  advanceReleaseBodySchema,
  advanceReleaseResponseSchema,
  assetIdParamsSchema,
  assetPreviewResponseSchema,
  assetUploadFieldsSchema,
  assetUploadParamsSchema,
  assetUploadResponseSchema,
  createReleaseBodySchema,
  createReleaseResponseSchema,
  createTaskBodySchema,
  createTaskParamsSchema,
  createTaskResponseSchema,
  createWorkflowDefinitionBodySchema,
  listAssetsQuerySchema,
  listAssetsResponseSchema,
  listReleasesQuerySchema,
  listReleasesResponseSchema,
  pendingCorrectionParamsSchema,
  pendingCorrectionResponseSchema,
  pilotBoardParamsSchema,
  pilotBoardResponseSchema,
  privateChapterParamsSchema,
  privateChapterResponseSchema,
  privatePublicationResponseSchema,
  publishReleaseResponseSchema,
  qaReviewBodySchema,
  qaReviewResponseSchema,
  releaseDetailResponseSchema,
  releaseIdParamsSchema,
  taskIdParamsSchema,
  taskProgressResponseSchema,
  teamIdParamsSchema,
  updateWorkflowDefinitionBodySchema,
  workflowDefinitionCreateResponseSchema,
  workflowDefinitionListResponseSchema,
  workflowDefinitionSingleResponseSchema,
} from '@nyxo/types/http/production'

type OpenApiSchemaOptions = { target: 'openapi-3.0'; io: 'input' | 'output' }

function openApiSchema(
  schema: { toJSONSchema(options: OpenApiSchemaOptions): object },
  io: OpenApiSchemaOptions['io'] = 'output'
) {
  return schema.toJSONSchema({ target: 'openapi-3.0', io }) as ApiResponseSchemaHost['schema']
}

// Operation IDs are stable even when the corresponding controller is renamed.
export function UploadAssetOpenApi() {
  return applyDecorators(
    ApiTags('Production - Assets'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'AssetsController_upload',
      summary: 'Upload a validated production image to a release',
    }),
    ApiParam({ name: 'releaseId', schema: openApiSchema(assetUploadParamsSchema.shape.releaseId) }),
    ApiConsumes('multipart/form-data'),
    ApiBody({
      schema: {
        type: 'object',
        required: ['file', 'type', 'pageNumber'],
        properties: {
          file: { type: 'string', format: 'binary' },
          type: openApiSchema(assetUploadFieldsSchema.shape.type),
          pageNumber: openApiSchema(assetUploadFieldsSchema.shape.pageNumber),
          correction: openApiSchema(assetUploadFieldsSchema.shape.correction),
          correctsAssetId: openApiSchema(assetUploadFieldsSchema.shape.correctsAssetId),
        },
      },
    }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Asset metadata and a one-hour preview URL',
      schema: openApiSchema(assetUploadResponseSchema),
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid asset upload fields or release UUID',
    }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Release not found in the pilot team',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'An asset of this type already exists on the page or the release is locked',
    }),
    ApiResponse({ status: HttpStatus.PAYLOAD_TOO_LARGE, description: 'Image exceeds 50 MiB' }),
    ApiResponse({
      status: HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      description: 'Unsupported image format or MIME mismatch',
    }),
    ApiResponse({
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      description: 'Invalid image or dimensions below 800 pixels',
    }),
    ApiResponse({
      status: HttpStatus.SERVICE_UNAVAILABLE,
      description: 'Asset storage is unavailable',
    })
  )
}

export function ListAssetsOpenApi() {
  return applyDecorators(
    ApiTags('Production - Assets'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'AssetsController_findAll',
      summary: 'List non-deleted assets for a release',
    }),
    ApiParam({ name: 'releaseId', schema: openApiSchema(assetUploadParamsSchema.shape.releaseId) }),
    ApiQuery({
      name: 'type',
      required: false,
      schema: openApiSchema(listAssetsQuerySchema.shape.type),
    }),
    ApiQuery({
      name: 'pageNumber',
      required: false,
      schema: openApiSchema(listAssetsQuerySchema.shape.pageNumber),
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Release asset metadata ordered by page and asset type',
      schema: openApiSchema(listAssetsResponseSchema),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid release UUID or filters' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Release not found in the pilot team',
    })
  )
}

export function DeleteAssetOpenApi() {
  return applyDecorators(
    ApiTags('Production - Assets'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'AssetsController_remove',
      summary: 'Remove an asset from an editable release while retaining its stored object',
    }),
    ApiParam({ name: 'id', schema: openApiSchema(assetIdParamsSchema.shape.id) }),
    ApiResponse({ status: HttpStatus.NO_CONTENT, description: 'Asset removed or already removed' }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid asset UUID' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration',
    }),
    ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Asset not found in the pilot team' }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'The release status does not allow changes to assets',
    })
  )
}

export function GetAssetPreviewOpenApi() {
  return applyDecorators(
    ApiTags('Production - Assets'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'AssetsController_getPreview',
      summary: 'Get a fresh signed preview URL for a production asset',
    }),
    ApiParam({ name: 'id', schema: openApiSchema(assetIdParamsSchema.shape.id) }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'One-hour signed S3 URL',
      schema: openApiSchema(assetPreviewResponseSchema),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid asset UUID' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration',
    }),
    ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Asset not found in the pilot team' }),
    ApiResponse({
      status: HttpStatus.SERVICE_UNAVAILABLE,
      description: 'Asset storage is unavailable',
    })
  )
}

export function CreateReleaseOpenApi() {
  return applyDecorators(
    ApiTags('Production - Releases'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'ReleasesController_create',
      summary: 'Create a draft chapter release in the pilot team',
    }),
    ApiBody({ schema: openApiSchema(createReleaseBodySchema, 'input') }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Draft release created successfully',
      schema: openApiSchema(createReleaseResponseSchema),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request body' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration',
    }),
    ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Chapter not found' }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'A release already exists for this team, chapter, and language',
    }),
    ApiResponse({
      status: HttpStatus.SERVICE_UNAVAILABLE,
      description: 'The fixed pilot workflow has not been provisioned',
    })
  )
}

export function CreateTaskOpenApi() {
  return applyDecorators(
    ApiTags('Production - Tasks'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'TasksController_create',
      summary: 'Create a task assigned to the pilot operator',
    }),
    ApiParam({ name: 'releaseId', schema: openApiSchema(createTaskParamsSchema.shape.releaseId) }),
    ApiBody({ schema: openApiSchema(createTaskBodySchema, 'input') }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Task created in todo',
      schema: openApiSchema(createTaskResponseSchema),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid release ID or task body' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration and self-assignment',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Release not found in the pilot team',
    }),
    ApiResponse({
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      description: 'Stage does not belong to the release workflow',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'The release has already passed this stage',
    })
  )
}

export function StartTaskOpenApi() {
  return taskProgressOpenApi('TasksController_start', 'Start a task in the current stage')
}

export function CompleteTaskOpenApi() {
  return taskProgressOpenApi(
    'TasksController_complete',
    'Complete a task and advance when the current production stage is finished'
  )
}

function taskProgressOpenApi(operationId: string, summary: string) {
  return applyDecorators(
    ApiTags('Production - Tasks'),
    ApiBearerAuth(),
    ApiOperation({ operationId, summary }),
    ApiParam({ name: 'id', schema: openApiSchema(taskIdParamsSchema.shape.id) }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Task progress',
      schema: openApiSchema(taskProgressResponseSchema),
    }),
    ...pilotProgressErrors('Task')
  )
}

export function AdvanceReleaseOpenApi() {
  return applyDecorators(
    ApiTags('Production - Releases'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'ReleasesController_advance',
      summary: 'Advance to the next production stage or enter QA',
    }),
    ApiParam({ name: 'id', schema: openApiSchema(releaseIdParamsSchema.shape.id) }),
    ApiBody({ schema: openApiSchema(advanceReleaseBodySchema, 'input') }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Release advanced to the requested stage',
      schema: openApiSchema(advanceReleaseResponseSchema),
    }),
    ...pilotProgressErrors('Release')
  )
}

export function ApproveReleaseOpenApi() {
  return qaReviewOpenApi('ReleasesController_approveQa', 'Approve a release in QA')
}

export function RejectReleaseOpenApi() {
  return qaReviewOpenApi(
    'ReleasesController_rejectQa',
    'Reject a release and reopen completed QA tasks'
  )
}

function qaReviewOpenApi(operationId: string, summary: string) {
  return applyDecorators(
    ApiTags('Production - QA'),
    ApiBearerAuth(),
    ApiOperation({ operationId, summary }),
    ApiParam({ name: 'id', schema: openApiSchema(releaseIdParamsSchema.shape.id) }),
    ApiBody({ schema: openApiSchema(qaReviewBodySchema, 'input') }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Review recorded and release state returned',
      schema: openApiSchema(qaReviewResponseSchema),
    }),
    ...pilotProgressErrors('Release')
  )
}

function pilotProgressErrors(resource: string) {
  return [
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid request' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: `${resource} not found in the pilot team`,
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'The requested transition cannot be made',
    }),
  ]
}

export function GetPilotBoardOpenApi() {
  return applyDecorators(
    ApiTags('Production - Board'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'BoardController_findOne',
      summary: 'View the fixed pilot workflow with releases grouped by current stage',
    }),
    ApiParam({ name: 'teamId', schema: openApiSchema(pilotBoardParamsSchema.shape.teamId) }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Seven workflow columns in order, including empty columns',
      schema: openApiSchema(pilotBoardResponseSchema),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid team UUID' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration',
    }),
    ApiResponse({
      status: HttpStatus.SERVICE_UNAVAILABLE,
      description: 'The fixed pilot workflow has not been provisioned',
    })
  )
}

export function PublishReleaseOpenApi() {
  return applyDecorators(
    ApiTags('Production - Publication'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'ReleasesController_publish',
      summary: 'Publish an approved release privately',
    }),
    ApiParam({ name: 'id', schema: openApiSchema(releaseIdParamsSchema.shape.id) }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Live private publication',
      schema: openApiSchema(publishReleaseResponseSchema),
    }),
    ...pilotProgressErrors('Release')
  )
}

export function GetPublicationOpenApi() {
  return privatePublicationOpenApi(
    'ReleasesController_getPublication',
    'Read the private publication and its signed final pages',
    'id',
    releaseIdParamsSchema.shape.id,
    privatePublicationResponseSchema
  )
}

export function GetPrivateChapterOpenApi() {
  return privatePublicationOpenApi(
    'ChaptersController_getPrivateChapter',
    'Get the private reader data for a published chapter',
    'chapterReleaseId',
    privateChapterParamsSchema.shape.chapterReleaseId,
    privateChapterResponseSchema
  )
}

function privatePublicationOpenApi(
  operationId: string,
  summary: string,
  param: 'id' | 'chapterReleaseId',
  idSchema: Parameters<typeof openApiSchema>[0],
  responseSchema: Parameters<typeof openApiSchema>[0]
) {
  return applyDecorators(
    ApiTags('Production - Publication'),
    ApiBearerAuth(),
    ApiOperation({ operationId, summary }),
    ApiParam({ name: param, schema: openApiSchema(idSchema) }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Published content with short-lived page URLs',
      schema: openApiSchema(responseSchema),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid release UUID' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Private publication not found for the operator',
    }),
    ApiResponse({
      status: HttpStatus.SERVICE_UNAVAILABLE,
      description: 'Asset signing is unavailable',
    })
  )
}

export function ListReleasesOpenApi() {
  const { status, stage, page, limit, privatePublication } = listReleasesQuerySchema.shape
  return applyDecorators(
    ApiTags('Production - Releases'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'ReleasesController_findAll',
      summary: 'List chapter releases in the pilot team',
    }),
    ApiQuery({ name: 'status', required: false, schema: openApiSchema(status) }),
    ApiQuery({
      name: 'privatePublication',
      required: false,
      schema: openApiSchema(privatePublication),
      description: 'Show this operator’s live private publications, including corrections in QA',
    }),
    ApiQuery({
      name: 'stage',
      required: false,
      description: 'Workflow stage UUID',
      schema: openApiSchema(stage),
    }),
    ApiQuery({ name: 'page', required: false, schema: openApiSchema(page) }),
    ApiQuery({ name: 'limit', required: false, schema: openApiSchema(limit) }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Page of releases ordered newest first',
      schema: openApiSchema(listReleasesResponseSchema),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid query parameters' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Requires pilot team administration' })
  )
}

export function GetReleaseOpenApi() {
  return applyDecorators(
    ApiTags('Production - Releases'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'ReleasesController_findOne',
      summary: 'View a chapter release with its current stage, tasks, and asset metadata',
    }),
    ApiParam({ name: 'id', schema: openApiSchema(releaseIdParamsSchema.shape.id) }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Pilot release detail',
      schema: openApiSchema(releaseDetailResponseSchema),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid release UUID' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Release not found in the pilot team',
    })
  )
}

export function GetPendingCorrectionOpenApi() {
  return applyDecorators(
    ApiTags('Production - Assets'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'AssetsController_getPendingCorrection',
      summary: 'View the pending correction for a published release',
    }),
    ApiParam({
      name: 'releaseId',
      schema: openApiSchema(pendingCorrectionParamsSchema.shape.releaseId),
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Pending correction with the candidate asset and the original asset ID',
      schema: openApiSchema(pendingCorrectionResponseSchema),
    }),
    ApiResponse({ status: HttpStatus.BAD_REQUEST, description: 'Invalid release UUID' }),
    ApiResponse({
      status: HttpStatus.UNAUTHORIZED,
      description: 'Invalid or missing access token',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Requires pilot team administration',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Release not found in the pilot team',
    })
  )
}

export function CreateWorkflowDefinitionOpenApi() {
  return applyDecorators(
    ApiTags('Production - Workflow Definitions'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'WorkflowDefinitionsController_create',
      summary: 'Create a new workflow definition',
    }),
    ApiBody({ schema: openApiSchema(createWorkflowDefinitionBodySchema, 'input') }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Workflow created successfully',
      schema: openApiSchema(workflowDefinitionCreateResponseSchema),
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Only team administrators can create workflows',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'The pilot team uses a fixed workflow',
    }),
    ApiResponse({
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      description: 'Validation error',
    })
  )
}

export function GetWorkflowDefinitionsOpenApi() {
  return applyDecorators(
    ApiTags('Production - Workflow Definitions'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'WorkflowDefinitionsController_findAll',
      summary: 'List all workflow definitions for a team',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'List of workflows',
      schema: openApiSchema(workflowDefinitionListResponseSchema),
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Only team administrators can list workflows',
    })
  )
}

export function GetWorkflowDefinitionOpenApi() {
  return applyDecorators(
    ApiTags('Production - Workflow Definitions'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'WorkflowDefinitionController_findById',
      summary: 'Get a workflow definition by ID',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Workflow details',
      schema: openApiSchema(workflowDefinitionSingleResponseSchema),
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Only team administrators can view workflows',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Workflow not found',
    })
  )
}

export function UpdateWorkflowDefinitionOpenApi() {
  return applyDecorators(
    ApiTags('Production - Workflow Definitions'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'WorkflowDefinitionController_update',
      summary: 'Update a workflow definition',
    }),
    ApiBody({ schema: openApiSchema(updateWorkflowDefinitionBodySchema, 'input') }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Workflow updated successfully',
      schema: openApiSchema(workflowDefinitionSingleResponseSchema),
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Only team administrators can update workflows',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'The pilot team uses a fixed workflow',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Workflow not found',
    }),
    ApiResponse({
      status: HttpStatus.UNPROCESSABLE_ENTITY,
      description: 'Validation error',
    })
  )
}

export function DeleteWorkflowDefinitionOpenApi() {
  return applyDecorators(
    ApiTags('Production - Workflow Definitions'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'WorkflowDefinitionController_delete',
      summary: 'Delete a workflow definition',
    }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description: 'Workflow deleted successfully',
    }),
    ApiResponse({
      status: HttpStatus.FORBIDDEN,
      description: 'Only team administrators can delete workflows',
    }),
    ApiResponse({
      status: HttpStatus.NOT_FOUND,
      description: 'Workflow not found',
    }),
    ApiResponse({
      status: HttpStatus.CONFLICT,
      description: 'The team uses a fixed workflow or a non-archived release uses this workflow',
    })
  )
}
