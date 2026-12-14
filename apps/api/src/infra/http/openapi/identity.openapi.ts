import { applyDecorators, HttpStatus } from '@nestjs/common'
import {
  ApiBearerAuth,
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  type ApiResponseSchemaHost,
  ApiTags,
} from '@nestjs/swagger'
import {
  authBadRequestResponseSchema,
  authUnauthorizedResponseSchema,
  loginRequestSchema,
  loginResponseSchema,
  refreshResponseSchema,
  userPublicSchema,
} from '@nyxo/types/http/identity'

type OpenApiSchemaOptions = { target: 'openapi-3.0'; io: 'input' | 'output' }

function openApiSchema(
  schema: { toJSONSchema(options: OpenApiSchemaOptions): object },
  io: OpenApiSchemaOptions['io'] = 'output'
) {
  // Zod's return type spans multiple dialects; the target selects Nest Swagger's dialect.
  return schema.toJSONSchema({ target: 'openapi-3.0', io }) as ApiResponseSchemaHost['schema']
}

const refreshCookieHeader = {
  'Set-Cookie': {
    description: 'Sets, replaces, or clears the HTTP-only refresh cookie.',
    schema: { type: 'string' },
  },
}

const unauthorizedResponse = {
  status: HttpStatus.UNAUTHORIZED,
  schema: openApiSchema(authUnauthorizedResponseSchema),
}

// Operation IDs are stable even when the corresponding controller is renamed.
export function LoginOpenApi() {
  return applyDecorators(
    ApiTags('Auth'),
    ApiOperation({ operationId: 'AuthController_login', summary: 'Sign in and start a session' }),
    ApiBody({ schema: openApiSchema(loginRequestSchema, 'input') }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Access token and public user; sets the refresh cookie.',
      schema: openApiSchema(loginResponseSchema),
      headers: refreshCookieHeader,
    }),
    ApiResponse({
      status: HttpStatus.BAD_REQUEST,
      description: 'Invalid login request.',
      schema: openApiSchema(authBadRequestResponseSchema),
    }),
    ApiResponse({ ...unauthorizedResponse, description: 'Invalid credentials.' })
  )
}

export function RefreshOpenApi() {
  return applyDecorators(
    ApiTags('Auth'),
    ApiCookieAuth('refreshCookie'),
    ApiOperation({
      operationId: 'AuthController_refresh',
      summary: 'Rotate the session and issue a new access token',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'New access token; replaces the refresh cookie.',
      schema: openApiSchema(refreshResponseSchema),
      headers: refreshCookieHeader,
    }),
    ApiResponse({ ...unauthorizedResponse, description: 'Invalid or unavailable session.' })
  )
}

export function GetMeOpenApi() {
  return applyDecorators(
    ApiTags('Auth'),
    ApiCookieAuth('refreshCookie'),
    ApiOperation({
      operationId: 'AuthController_me',
      summary: 'Read the current session without rotating it',
    }),
    ApiResponse({
      status: HttpStatus.OK,
      description: 'Public user for the current session.',
      schema: openApiSchema(userPublicSchema),
    }),
    ApiResponse({ ...unauthorizedResponse, description: 'Invalid or unavailable session.' })
  )
}

export function LogoutOpenApi() {
  return applyDecorators(
    ApiTags('Auth'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'AuthController_logout',
      summary: 'Revoke the current session and clear the refresh cookie',
    }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description: 'Signed out of the current session.',
      headers: refreshCookieHeader,
    }),
    ApiResponse({ ...unauthorizedResponse, description: 'Invalid access token or session.' })
  )
}

export function RevokeAllOpenApi() {
  return applyDecorators(
    ApiTags('Auth'),
    ApiBearerAuth(),
    ApiOperation({
      operationId: 'AuthController_revokeAll',
      summary: 'Revoke all sessions for the current user and clear the refresh cookie',
    }),
    ApiResponse({
      status: HttpStatus.NO_CONTENT,
      description: 'All sessions revoked.',
      headers: refreshCookieHeader,
    }),
    ApiResponse({ ...unauthorizedResponse, description: 'Invalid access token or session.' })
  )
}
