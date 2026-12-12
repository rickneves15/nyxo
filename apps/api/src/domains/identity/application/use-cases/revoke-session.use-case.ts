import type { AuthenticatedSession, RevokeSessionInput } from '../dtos/revoke-session.dto';
import type { SessionRevokedHandler } from '../handlers/session-revoked.handler';
import type { IdentitySessionRepository } from '../ports/identity-session.repository';
import { type Result, success } from '../result';

export class RevokeSessionUseCase {
  constructor(
    private readonly sessions: IdentitySessionRepository,
    private readonly sessionRevoked: SessionRevokedHandler
  ) {}

  async execute(
    input: RevokeSessionInput,
    actor: AuthenticatedSession
  ): Promise<Result<never, void>> {
    if (input.sessionId === null) {
      const revoked = await this.sessions.revokeAllOnce(actor.userId);
      for (const session of revoked) {
        await this.sessionRevoked.handle(session, 'revoke_all');
      }
    } else {
      const revoked = await this.sessions.revokeOnce(
        input.sessionId ?? actor.sessionId,
        actor.userId
      );
      if (revoked) {
        await this.sessionRevoked.handle(revoked, 'security');
      }
    }
    return success(undefined);
  }
}
