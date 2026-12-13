import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import type { Session } from '@/domains/identity/enterprise/entities/session.entity'
import { SessionRevokedEvent } from '@/domains/identity/enterprise/events/identity-events'

export class SessionRevokedPublisher {
  constructor(private readonly emit: PublishDomainEvent<SessionRevokedEvent>) {}

  async publish(session: Session, reason: SessionRevokedEvent['reason']): Promise<void> {
    try {
      await this.emit(
        new SessionRevokedEvent(session.id, { userId: session.userId.toString(), reason })
      )
    } catch {
      // The revocation has committed. A failed notification must not fail logout or revoke-all.
    }
  }
}
