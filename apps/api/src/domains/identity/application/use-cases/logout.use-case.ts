import type { UniqueEntityID } from '@nyxo/types';
import { type Either, right } from '../../../../core/either';
import type { SessionRevokedHandler } from '../handlers/session-revoked.handler';
import type { IdentitySessionRepository } from '../ports/identity-session.repository';

export class LogoutUseCase {
  constructor(
    private readonly sessions: IdentitySessionRepository,
    private readonly sessionRevoked: SessionRevokedHandler
  ) {}

  async execute(sessionId: UniqueEntityID): Promise<Either<never, void>> {
    const revoked = await this.sessions.revokeOnce(sessionId);
    if (revoked) {
      await this.sessionRevoked.handle(revoked, 'logout');
    }
    return right(undefined);
  }
}
