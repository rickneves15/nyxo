import { Controller, Get, Header, Inject, Req, UnauthorizedException } from '@nestjs/common'
import type { UserPublic } from '@nyxo/types/http/identity'
import type { FastifyRequest } from 'fastify'
import { IdentityService } from '@/domains/identity/application/services/identity.service'
import { SkipBearerAuth } from '@/infra/auth/skip-bearer-auth.decorator'
import { getRefreshCookie } from '@/infra/http/cookies/refresh-cookie'
import { GetMeOpenApi } from '@/infra/http/openapi/identity.openapi'
import { AUTH_ROUTE } from '@/infra/http/routes'

@Controller(AUTH_ROUTE)
export class GetMeController {
  constructor(@Inject(IdentityService) private readonly identity: IdentityService) {}

  @Get('me')
  @SkipBearerAuth()
  @Header('Cache-Control', 'no-store')
  @GetMeOpenApi()
  async handle(@Req() request: FastifyRequest): Promise<UserPublic> {
    const result = await this.identity.getMe(getRefreshCookie(request))
    if (result.isLeft()) {
      throw new UnauthorizedException('Invalid session')
    }
    return result.value
  }
}
