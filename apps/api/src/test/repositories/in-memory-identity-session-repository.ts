import type { IdentitySessionRepository } from '@/domains/identity/application/repositories/identity-session.repository';
import type { Session } from '@/domains/identity/enterprise/entities/session.entity';
import type { UniqueEntityID } from '../../core/value-objects/unique-entity-id';
import { InMemorySessionRepository } from './in-memory-session-repository';

export class InMemoryIdentitySessionRepository
  extends InMemorySessionRepository
  implements IdentitySessionRepository
{
  async rotate(currentSessionId: UniqueEntityID, replacement: Session): Promise<boolean> {
    const current = this.items.find((session) => session.id.equals(currentSessionId));
    if (!current?.isValid()) {
      return false;
    }

    current.revoke();
    this.items.push(replacement);
    return true;
  }

  async revokeOnce(sessionId: UniqueEntityID, ownerId?: UniqueEntityID): Promise<Session | null> {
    const session = this.items.find((item) => item.id.equals(sessionId));
    if (!session || session.isRevoked() || (ownerId && !session.userId.equals(ownerId))) {
      return null;
    }

    session.revoke();
    return session;
  }

  async revokeAllOnce(userId: UniqueEntityID): Promise<Session[]> {
    const sessions = this.items.filter(
      (session) => session.userId.equals(userId) && !session.isRevoked()
    );
    for (const session of sessions) {
      session.revoke();
    }
    return sessions;
  }
}
