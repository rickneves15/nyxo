import type { Session } from '../../enterprise/entities/session.entity';
import { SessionRevokedEvent } from '../../enterprise/events/identity-events';
import type { PublishIdentityEvent } from '../ports/publish-identity-event';

export class SessionRevokedHandler {
  constructor(private readonly publish: PublishIdentityEvent) {}

  async handle(session: Session, reason: SessionRevokedEvent['reason']): Promise<void> {
    try {
      await this.publish(
        new SessionRevokedEvent(session.id, { userId: session.userId.toString(), reason })
      );
    } catch {
      // The revocation has committed. A failed notification must not fail logout or revoke-all.
    }
  }
}
