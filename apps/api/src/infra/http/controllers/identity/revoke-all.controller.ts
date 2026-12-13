import { Controller, HttpCode, HttpStatus, Inject, Post, Req, Res } from '@nestjs/common';
import type { FastifyReply } from 'fastify';
import { IdentityService } from '@/domains/identity/application/services/identity.service';
import type { AuthenticatedRequest } from '../../../auth/auth.guard';
import { clearRefreshCookie } from '../../cookies/refresh-cookie';
import { RevokeAllOpenApi } from '../../openapi/identity.openapi';

@Controller('auth')
export class RevokeAllController {
  constructor(@Inject(IdentityService) private readonly identity: IdentityService) {}

  @Post('revoke-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RevokeAllOpenApi()
  async handle(
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true }) reply: FastifyReply
  ): Promise<void> {
    await this.identity.revokeSession(
      { sessionId: null },
      { sessionId: request.sessionId, userId: request.user.id }
    );
    clearRefreshCookie(reply);
  }
}
