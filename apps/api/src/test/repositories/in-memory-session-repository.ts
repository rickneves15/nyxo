import type { Session } from '@/domains/identity/enterprise/entities/session.entity';
import type { SessionRepositoryInterface } from '@/domains/identity/enterprise/repositories/session.repository.interface';
import type { UniqueEntityID } from '../../core/value-objects/unique-entity-id';

export class InMemorySessionRepository implements SessionRepositoryInterface {
  public items: Session[] = [];

  async create(session: Session): Promise<void> {
    this.items.push(session);
  }

  async findByRefreshTokenHash(refreshTokenHash: string): Promise<Session | null> {
    const session = this.items.find((item) => item.refreshTokenHash === refreshTokenHash);

    if (!session) {
      return null;
    }

    return session;
  }

  async findValidByRefreshTokenHash(refreshTokenHash: string): Promise<Session | null> {
    const session = await this.findByRefreshTokenHash(refreshTokenHash);

    if (!session?.isValid()) {
      return null;
    }

    return session;
  }

  async findByUserId(userId: UniqueEntityID): Promise<Session[]> {
    return this.items.filter((item) => item.userId.equals(userId));
  }

  async findValidByUserId(userId: UniqueEntityID): Promise<Session[]> {
    const sessions = await this.findByUserId(userId);
    return sessions.filter((session) => session.isValid());
  }

  async revoke(sessionId: UniqueEntityID): Promise<void> {
    const session = this.items.find((item) => item.id.equals(sessionId));

    if (session) {
      session.revoke();
    }
  }

  async revokeAllForUser(userId: UniqueEntityID): Promise<void> {
    const sessions = await this.findByUserId(userId);

    for (const session of sessions) {
      session.revoke();
    }
  }

  async save(session: Session): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id.equals(session.id));

    if (itemIndex >= 0) {
      this.items[itemIndex] = session;
    } else {
      this.items.push(session);
    }
  }
}
