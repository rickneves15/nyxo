import type { Session } from '../../enterprise/entities/session.entity';
import { SessionRevokedEvent } from '../../enterprise/events/identity-events';
import type { PublishIdentityEvent } from './publish-identity-event';

export class SessionRevokedPublisher {
  constructor(private readonly emit: PublishIdentityEvent) {}

  async publish(session: Session, reason: SessionRevokedEvent['reason']): Promise<void> {
    try {
      await this.emit(
        new SessionRevokedEvent(session.id, { userId: session.userId.toString(), reason })
      );
    } catch {
      // The revocation has committed. A failed notification must not fail logout or revoke-all.
    }
  }
}
