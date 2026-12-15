import { applyDecorators, HttpStatus } from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiResponse,
  type ApiResponseSchemaHost,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger'
import {
  catalogChaptersResponseSchema,
  catalogSerieSchema,
  correctionRequestSchema,
  correctionRequestsResponseSchema,
  createCorrectionRequestSchema,
  createSerieRelationshipSuggestionRequestSchema,
  createSerieSuggestionRequestSchema,
  reviewRequestSchema,
  serieRelationshipSuggestionSchema,
  serieRelationshipSuggestionsResponseSchema,
  serieRelationshipsResponseSchema,
  serieSuggestionSchema,
  serieSuggestionsResponseSchema,
} from '@nyxo/types/http/catalog'

type OpenApiSchemaOptions = { target: 'openapi-3.0'; io: 'input' | 'output' }

function openApiSchema(
  schema: { toJSONSchema(options: OpenApiSchemaOptions): object },
  io: OpenApiSchemaOptions['io'] = 'output'
) {
  return schema.toJSONSchema({ target: 'openapi-3.0', io }) as ApiResponseSchemaHost['schema']
}

// Catalog Series
export function ListCatalogSeriesOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_listSeries',
      summary: 'List public catalog series',
    }),
    ApiOkResponse({
      description: 'Public series with display metadata',
      schema: {
        type: 'object',
        properties: {
          data: { type: 'array', items: openApiSchema(catalogSerieSchema) },
        },
      },
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

export function GetCatalogSerieOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_getSerie',
      summary: 'Get a catalog series by ID',
    }),
    ApiParam({ name: 'id', description: 'Serie UUID', format: 'uuid' }),
    ApiOkResponse({
      description: 'Serie with full metadata',
      schema: openApiSchema(catalogSerieSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

// Catalog Chapters
export function ListCatalogChaptersOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_listChapters',
      summary: 'List catalogued chapters',
    }),
    ApiOkResponse({
      description: 'Chapters with canonical identifiers and display metadata',
      schema: openApiSchema(catalogChaptersResponseSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

// Serie Relationships
export function ListSerieRelationshipsOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_listSerieRelationships',
      summary: 'List relationships for a series',
    }),
    ApiParam({ name: 'serieId', description: 'Serie UUID', format: 'uuid' }),
    ApiOkResponse({
      description: 'Series relationships (continuation, sequel, prequel, spin-off, related)',
      schema: openApiSchema(serieRelationshipsResponseSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

// Serie Suggestions
export function ListSerieSuggestionsOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_listSerieSuggestions',
      summary: 'List suggestions for a series',
    }),
    ApiParam({ name: 'serieId', description: 'Serie UUID', format: 'uuid' }),
    ApiOkResponse({
      description: 'Serie suggestions pending review',
      schema: openApiSchema(serieSuggestionsResponseSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

export function CreateSerieSuggestionOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_createSerieSuggestion',
      summary: 'Submit a new series suggestion for catalog inclusion',
    }),
    ApiBody({ schema: openApiSchema(createSerieSuggestionRequestSchema, 'input') }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Serie suggestion created and pending review',
      schema: openApiSchema(serieSuggestionSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

// Serie Relationship Suggestions
export function ListSerieRelationshipSuggestionsOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_listSerieRelationshipSuggestions',
      summary: 'List relationship suggestions for a series',
    }),
    ApiParam({ name: 'serieId', description: 'Serie UUID', format: 'uuid' }),
    ApiOkResponse({
      description: 'Serie relationship suggestions pending review',
      schema: openApiSchema(serieRelationshipSuggestionsResponseSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

export function CreateSerieRelationshipSuggestionOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_createSerieRelationshipSuggestion',
      summary: 'Submit a new series relationship suggestion',
    }),
    ApiBody({ schema: openApiSchema(createSerieRelationshipSuggestionRequestSchema, 'input') }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Serie relationship suggestion created and pending review',
      schema: openApiSchema(serieRelationshipSuggestionSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

// Correction Requests
export function ListCorrectionRequestsOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_listCorrectionRequests',
      summary: 'List correction requests',
    }),
    ApiOkResponse({
      description: 'Correction requests for series and chapters',
      schema: openApiSchema(correctionRequestsResponseSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

export function CreateCorrectionRequestOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_createCorrectionRequest',
      summary: 'Submit a correction request for a series or chapter',
    }),
    ApiBody({ schema: openApiSchema(createCorrectionRequestSchema, 'input') }),
    ApiResponse({
      status: HttpStatus.CREATED,
      description: 'Correction request created and pending review',
      schema: openApiSchema(correctionRequestSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}

export function ReviewCorrectionRequestOpenApi() {
  return applyDecorators(
    ApiTags('Catalog'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'CatalogController_reviewCorrectionRequest',
      summary: 'Review (approve/reject) a correction request',
    }),
    ApiParam({ name: 'id', description: 'Correction request UUID', format: 'uuid' }),
    ApiBody({ schema: openApiSchema(reviewRequestSchema, 'input') }),
    ApiOkResponse({
      description: 'Correction request reviewed',
      schema: openApiSchema(correctionRequestSchema),
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}
