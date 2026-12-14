import { applyDecorators, HttpStatus } from '@nestjs/common'
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger'
import {
  privateChapterParamsSchema,
  privateChapterResponseSchema,
  privatePublicationResponseSchema,
  publishReleaseResponseSchema,
  releaseIdParamsSchema,
} from '@nyxo/types'

type OpenApiSchemaOptions = { target: 'openapi-3.0'; io: 'input' | 'output' }

function openApiSchema(
  schema: { toJSONSchema(options: OpenApiSchemaOptions): object },
  io: OpenApiSchemaOptions['io'] = 'output'
) {
  return schema.toJSONSchema({ target: 'openapi-3.0', io }) as unknown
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
  return applyDecorators(
    ApiTags('Production - Publication'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'ReleasesController_getPublication',
      summary: 'Read the private publication and its signed final pages',
    }),
    ApiParam({ name: 'id', schema: openApiSchema(releaseIdParamsSchema.shape.id) }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Published content with short-lived page URLs',
      schema: openApiSchema(privatePublicationResponseSchema),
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

export function GetPrivateChapterOpenApi() {
  return applyDecorators(
    ApiTags('Production - Publication'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'ChaptersController_getPrivateChapter',
      summary: 'Get the private reader data for a published chapter',
    }),
    ApiParam({
      name: 'chapterReleaseId',
      schema: openApiSchema(privateChapterParamsSchema.shape.chapterReleaseId),
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Published content with short-lived page URLs',
      schema: openApiSchema(privateChapterResponseSchema),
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

// Existing OpenAPI functions would go here...
