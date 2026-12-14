import {
  BadRequestException,
  Body,
  Controller,
  Header,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common'
import {
  type LoginRequest,
  type LoginResponse,
  loginRequestSchema,
} from '@nyxo/types/http/identity'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { IdentityService } from '@/domains/identity/application/services/identity.service'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { SkipBearerAuth } from '@/infra/auth/skip-bearer-auth.decorator'
import { setRefreshCookie } from '@/infra/http/cookies/refresh-cookie'
import { LoginOpenApi } from '@/infra/http/openapi/identity.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { AUTH_ROUTE, LOGIN_ROUTE } from '@/infra/http/routes'

const invalidLogin = 'Invalid login request'

@Controller(AUTH_ROUTE)
export class LoginController {
  constructor(@Inject(IdentityService) private readonly identity: IdentityService) {}

  @Post(LOGIN_ROUTE)
  @SkipBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @LoginOpenApi()
  async handle(
    @Body(new ZodValidationPipe(loginRequestSchema, invalidLogin)) body: LoginRequest,
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<LoginResponse> {
    let email: Email
    try {
      email = Email.create(body.email)
    } catch {
      throw new BadRequestException(invalidLogin)
    }
    const result = await this.identity.login(
      { email, password: body.password },
      {
        deviceInfo: {
          browser: 'unknown',
          os: 'unknown',
          userAgent: request.headers['user-agent'] ?? '',
        },
        ipAddress: request.ip,
      }
    )
    if (result.isLeft()) {
      throw new UnauthorizedException('Invalid credentials')
    }

    const { body: response, refreshToken, refreshExpiresAt } = result.value
    setRefreshCookie(reply, refreshToken, refreshExpiresAt)
    return response
  }
}
