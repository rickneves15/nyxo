import {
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
import type { RefreshResponse } from '@nyxo/types/http/identity'
import type { FastifyReply, FastifyRequest } from 'fastify'
import { IdentityService } from '@/domains/identity/application/services/identity.service'
import { SkipBearerAuth } from '@/infra/auth/skip-bearer-auth.decorator'
import { getRefreshCookie, setRefreshCookie } from '@/infra/http/cookies/refresh-cookie'
import { RefreshOpenApi } from '@/infra/http/openapi/identity.openapi'
import { AUTH_ROUTE } from '@/infra/http/routes'

@Controller(AUTH_ROUTE)
export class RefreshController {
  constructor(@Inject(IdentityService) private readonly identity: IdentityService) {}

  @Post('refresh')
  @SkipBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @RefreshOpenApi()
  async handle(
    @Req() request: FastifyRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<RefreshResponse> {
    const result = await this.identity.refresh(getRefreshCookie(request))
    if (result.isLeft()) {
      throw new UnauthorizedException('Invalid session')
    }

    const { body, refreshToken, refreshExpiresAt } = result.value
    setRefreshCookie(reply, refreshToken, refreshExpiresAt)
    return body
  }
}
