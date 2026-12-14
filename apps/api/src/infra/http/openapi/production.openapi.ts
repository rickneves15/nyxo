import { applyDecorators, HttpStatus } from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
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
  createReleaseBodySchema,
  createReleaseResponseSchema,
  createTaskBodySchema,
  createTaskParamsSchema,
  createTaskResponseSchema,
  listReleasesQuerySchema,
  listReleasesResponseSchema,
  pilotBoardResponseSchema,
  releaseDetailResponseSchema,
  releaseIdParamsSchema,
  taskIdParamsSchema,
  taskProgressResponseSchema,
  teamIdParamsSchema,
} from '@nyxo/types/http/production'

type OpenApiSchemaOptions = { target: 'openapi-3.0'; io: 'input' | 'output' }

function openApiSchema(
  schema: { toJSONSchema(options: OpenApiSchemaOptions): object },
  io: OpenApiSchemaOptions['io'] = 'output'
) {
  return schema.toJSONSchema({ target: 'openapi-3.0', io }) as ApiResponseSchemaHost['schema']
}

// Operation IDs are stable even when the corresponding controller is renamed.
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
    ApiParam({ name: 'teamId', schema: openApiSchema(teamIdParamsSchema.shape.teamId) }),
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

export function ListReleasesOpenApi() {
  const { status, stage, page, limit } = listReleasesQuerySchema.shape
  return applyDecorators(
    ApiTags('Production - Releases'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'ReleasesController_findAll',
      summary: 'List chapter releases in the pilot team',
    }),
    ApiQuery({ name: 'status', required: false, schema: openApiSchema(status) }),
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
