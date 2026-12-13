import { Controller, HttpCode, HttpStatus, Inject, Post, Req, Res } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { IdentityService } from '@/domains/identity/application/services/identity.service';
import type { AuthenticatedRequest } from '../../../auth/auth.guard';
import { clearRefreshCookie } from '../../cookies/refresh-cookie';
import { LogoutOpenApi } from '../../openapi/identity.openapi';

@Controller('auth')
export class LogoutController {
  constructor(@Inject(IdentityService) private readonly identity: IdentityService) {}

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @LogoutOpenApi()
  async handle(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<void> {
    await this.identity.logout(request.sessionId);
    clearRefreshCookie(reply);
  }
}
