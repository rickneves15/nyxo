import type { Session } from '../../enterprise/entities/session.entity';
import { SessionRevokedEvent } from '../../enterprise/events/identity-events';
import type { PublishIdentityEvent } from '../ports/publish-identity-event';

export class SessionRevokedHandler {
  constructor(private readonly publish: PublishIdentityEvent) {}

  handle(session: Session, reason: SessionRevokedEvent['reason']): void {
    this.publish(
      new SessionRevokedEvent(session.id, { userId: session.userId.toString(), reason })
    );
  }
}
