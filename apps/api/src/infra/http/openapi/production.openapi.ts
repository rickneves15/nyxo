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
