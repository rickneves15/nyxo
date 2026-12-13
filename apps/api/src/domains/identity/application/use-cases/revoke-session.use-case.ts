import { type Either, right } from '@/core/either'
import type {
  AuthenticatedSession,
  RevokeSessionInput,
} from '@/domains/identity/application/dtos/revoke-session.dto'
import type { SessionRevokedPublisher } from '@/domains/identity/application/events/session-revoked.publisher'
import type { IdentitySessionRepository } from '@/domains/identity/application/repositories/identity-session.repository'

export class RevokeSessionUseCase {
  constructor(
    private readonly sessions: IdentitySessionRepository,
    private readonly sessionRevoked: SessionRevokedPublisher
  ) {}

  async execute(
    input: RevokeSessionInput,
    actor: AuthenticatedSession
  ): Promise<Either<never, void>> {
    if (input.sessionId === null) {
      const revoked = await this.sessions.revokeAllOnce(actor.userId)
      for (const session of revoked) {
        await this.sessionRevoked.publish(session, 'revoke_all')
      }
    } else {
      const revoked = await this.sessions.revokeOnce(
        input.sessionId ?? actor.sessionId,
        actor.userId
      )
      if (revoked) {
        await this.sessionRevoked.publish(revoked, 'security')
      }
    }
    return right(undefined)
  }
}
