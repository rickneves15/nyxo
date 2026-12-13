import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  type ApiResponseSchemaHost,
  ApiTags,
} from '@nestjs/swagger';
import {
  authBadRequestResponseSchema,
  authUnauthorizedResponseSchema,
  type LoginResponse,
  loginRequestSchema,
  loginResponseSchema,
  type RefreshResponse,
  refreshResponseSchema,
  type UserPublic,
  userPublicSchema,
} from '@nyxo/types';
import type { FastifyReply, FastifyRequest } from 'fastify';
import { IdentityService } from '../../application/services/identity.service';
import type { SessionOutput } from '../../application/services/session-issuer';
import { Email } from '../../enterprise/value-objects/email.vo';
import type { AuthenticatedRequest } from '../guards/auth.guard';
import { SkipBearerAuth } from '../guards/skip-bearer-auth.decorator';
import { clearRefreshCookie, getRefreshCookie, setRefreshCookie } from '../refresh-cookie';

type OpenApiSchemaOptions = { target: 'openapi-3.0'; io: 'input' | 'output' };

const refreshCookieHeader = {
  'Set-Cookie': {
    description: 'Sets, replaces, or clears the HTTP-only refresh cookie.',
    schema: { type: 'string' },
  },
};

function openApiSchema(
  schema: { toJSONSchema(options: OpenApiSchemaOptions): object },
  io: OpenApiSchemaOptions['io'] = 'output'
) {
  // Zod's return type spans multiple dialects; the target selects Nest Swagger's dialect.
  return schema.toJSONSchema({ target: 'openapi-3.0', io }) as ApiResponseSchemaHost['schema'];
}

const unauthorizedResponse = {
  status: HttpStatus.UNAUTHORIZED,
  schema: openApiSchema(authUnauthorizedResponseSchema),
};

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(@Inject(IdentityService) private readonly identity: IdentityService) {}

  @Post('login')
  @SkipBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({ summary: 'Sign in and start a session' })
  @ApiBody({ schema: openApiSchema(loginRequestSchema, 'input') })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Access token and public user; sets the refresh cookie.',
    schema: openApiSchema(loginResponseSchema),
    headers: refreshCookieHeader,
  })
  @ApiResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'Invalid login request.',
    schema: openApiSchema(authBadRequestResponseSchema),
  })
  @ApiResponse({ ...unauthorizedResponse, description: 'Invalid credentials.' })
  async login(
    @Body() body: unknown,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<LoginResponse> {
    const input = loginRequestSchema.safeParse(body);
    if (!input.success) {
      throw new BadRequestException('Invalid login request');
    }

    let email: Email;
    try {
      email = Email.create(input.data.email);
    } catch {
      throw new BadRequestException('Invalid login request');
    }
    const result = await this.identity.login(
      { email, password: input.data.password },
      {
        deviceInfo: {
          browser: 'unknown',
          os: 'unknown',
          userAgent: request.headers['user-agent'] ?? '',
        },
        ipAddress: request.ip,
      }
    );
    if (result.isLeft()) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.respondWithSession(reply, result.value);
  }

  @Post('refresh')
  @SkipBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth('refreshCookie')
  @ApiOperation({ summary: 'Rotate the session and issue a new access token' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'New access token; replaces the refresh cookie.',
    schema: openApiSchema(refreshResponseSchema),
    headers: refreshCookieHeader,
  })
  @ApiResponse({ ...unauthorizedResponse, description: 'Invalid or unavailable session.' })
  async refresh(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<RefreshResponse> {
    const result = await this.identity.refresh(getRefreshCookie(request));
    if (result.isLeft()) {
      throw new UnauthorizedException('Invalid session');
    }
    return this.respondWithSession(reply, result.value);
  }

  @Get('me')
  @SkipBearerAuth()
  @Header('Cache-Control', 'no-store')
  @ApiCookieAuth('refreshCookie')
  @ApiOperation({ summary: 'Read the current session without rotating it' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Public user for the current session.',
    schema: openApiSchema(userPublicSchema),
  })
  @ApiResponse({ ...unauthorizedResponse, description: 'Invalid or unavailable session.' })
  async me(@Req() request: FastifyRequest): Promise<UserPublic> {
    const result = await this.identity.getMe(getRefreshCookie(request));
    if (result.isLeft()) {
      throw new UnauthorizedException('Invalid session');
    }
    return result.value;
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke the current session and clear the refresh cookie' })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'Signed out of the current session.',
    headers: refreshCookieHeader,
  })
  @ApiResponse({ ...unauthorizedResponse, description: 'Invalid access token or session.' })
  async logout(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<void> {
    await this.identity.logout(request.sessionId);
    clearRefreshCookie(reply);
  }

  @Post('revoke-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Revoke all sessions for the current user and clear the refresh cookie',
  })
  @ApiResponse({
    status: HttpStatus.NO_CONTENT,
    description: 'All sessions revoked.',
    headers: refreshCookieHeader,
  })
  @ApiResponse({ ...unauthorizedResponse, description: 'Invalid access token or session.' })
  async revokeAll(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<void> {
    await this.identity.revokeSession(
      { sessionId: null },
      { sessionId: request.sessionId, userId: request.user.id }
    );
    clearRefreshCookie(reply);
  }

  private respondWithSession<Body>(reply: FastifyReply, session: SessionOutput<Body>): Body {
    const maxAge = Math.max(0, Math.ceil((session.refreshExpiresAt.getTime() - Date.now()) / 1000));
    setRefreshCookie(reply, session.refreshToken, maxAge);
    return session.body;
  }
}
