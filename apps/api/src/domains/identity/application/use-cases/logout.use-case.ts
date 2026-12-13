import { type Either, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { SessionRevokedPublisher } from '@/domains/identity/application/events/session-revoked.publisher'
import type { IdentitySessionRepository } from '@/domains/identity/application/repositories/identity-session.repository'

export class LogoutUseCase {
  constructor(
    private readonly sessions: IdentitySessionRepository,
    private readonly sessionRevoked: SessionRevokedPublisher
  ) {}

  async execute(sessionId: UniqueEntityID): Promise<Either<never, void>> {
    const revoked = await this.sessions.revokeOnce(sessionId)
    if (revoked) {
      await this.sessionRevoked.publish(revoked, 'logout')
    }
    return right(undefined)
  }
}
