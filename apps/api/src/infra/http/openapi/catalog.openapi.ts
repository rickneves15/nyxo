import { applyDecorators } from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  type ApiResponseSchemaHost,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger'
import { catalogChaptersResponseSchema } from '@nyxo/types/http/catalog'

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
      schema: catalogChaptersResponseSchema.toJSONSchema({
        target: 'openapi-3.0',
      }) as ApiResponseSchemaHost['schema'],
    }),
    ApiUnauthorizedResponse({ description: 'Invalid or missing access token' })
  )
}
