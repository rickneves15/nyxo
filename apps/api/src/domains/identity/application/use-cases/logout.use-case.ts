import type { UniqueEntityID } from '@nyxo/types';
import type { SessionRevokedHandler } from '../handlers/session-revoked.handler';
import type { IdentitySessionRepository } from '../ports/identity-session.repository';
import { type Result, success } from '../result';

export class LogoutUseCase {
  constructor(
    private readonly sessions: IdentitySessionRepository,
    private readonly sessionRevoked: SessionRevokedHandler
  ) {}

  async execute(sessionId: UniqueEntityID): Promise<Result<never, void>> {
    const revoked = await this.sessions.revokeOnce(sessionId);
    if (revoked) {
      await this.sessionRevoked.handle(revoked, 'logout');
    }
    return success(undefined);
  }
}
