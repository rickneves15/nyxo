import { and, eq, gt, isNull } from 'drizzle-orm';
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id';
import { UniqueEntityID as UID } from '@/core/value-objects/unique-entity-id';
import { db } from '@/infra/database/drizzle/client';
import {
  type NewSession,
  type Session as SessionRow,
  sessions,
} from '@/infra/database/drizzle/schema/identity';
import type { IdentitySessionRepository } from '../../application/repositories/identity-session.repository';
import { Session as SessionEntity } from '../../enterprise/entities/session.entity';

function mapRowToEntity(row: SessionRow): SessionEntity {
  return SessionEntity.reconstitute({
    id: UID.createFromString(row.id),
    userId: UID.createFromString(row.userId),
    refreshTokenHash: row.refreshTokenHash,
    deviceInfo: {
      browser: row.deviceBrowser,
      os: row.deviceOs,
      userAgent: row.userAgent,
    },
    ipAddress: row.ipAddress,
    lastSeenAt: row.lastSeenAt,
    expiresAt: row.expiresAt,
    revokedAt: row.revokedAt ?? null,
    createdAt: row.createdAt,
  });
}

function mapEntityToRow(entity: SessionEntity): NewSession {
  return {
    id: entity.id.value,
    userId: entity.userId.value,
    refreshTokenHash: entity.refreshTokenHash,
    deviceBrowser: entity.deviceInfo.browser,
    deviceOs: entity.deviceInfo.os,
    userAgent: entity.userAgent,
    ipAddress: entity.ipAddress,
    lastSeenAt: entity.lastSeenAt,
    expiresAt: entity.expiresAt,
    revokedAt: entity.revokedAt,
    createdAt: entity.createdAt,
  };
}

function toEntityOrNull(row: SessionRow | undefined): SessionEntity | null {
  if (!row) return null;
  return mapRowToEntity(row);
}

function toEntityArray(rows: SessionRow[]): SessionEntity[] {
  return rows.map(mapRowToEntity);
}

export class DrizzleSessionRepository implements IdentitySessionRepository {
  async create(session: SessionEntity): Promise<void> {
    const row = mapEntityToRow(session);
    await db.insert(sessions).values(row);
  }

  async findByRefreshTokenHash(refreshTokenHash: string): Promise<SessionEntity | null> {
    const row = await db
      .select()
      .from(sessions)
      .where(eq(sessions.refreshTokenHash, refreshTokenHash))
      .limit(1)
      .then((r) => r[0]);
    return toEntityOrNull(row);
  }

  async findValidByRefreshTokenHash(refreshTokenHash: string): Promise<SessionEntity | null> {
    const now = new Date();
    const row = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.refreshTokenHash, refreshTokenHash),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, now)
        )
      )
      .limit(1)
      .then((r) => r[0]);
    return toEntityOrNull(row);
  }

  async findByUserId(userId: UniqueEntityID): Promise<SessionEntity[]> {
    const rows = await db
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId.value))
      .orderBy(sessions.createdAt);
    return toEntityArray(rows);
  }

  async findValidByUserId(userId: UniqueEntityID): Promise<SessionEntity[]> {
    const now = new Date();
    const rows = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId.value),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, now)
        )
      )
      .orderBy(sessions.createdAt);
    return toEntityArray(rows);
  }

  async revoke(sessionId: UniqueEntityID): Promise<void> {
    const now = new Date();
    await db.update(sessions).set({ revokedAt: now }).where(eq(sessions.id, sessionId.value));
  }

  async revokeAllForUser(userId: UniqueEntityID): Promise<void> {
    const now = new Date();
    await db
      .update(sessions)
      .set({ revokedAt: now })
      .where(and(eq(sessions.userId, userId.value), isNull(sessions.revokedAt)));
  }

  async save(session: SessionEntity): Promise<void> {
    const row = mapEntityToRow(session);
    await db
      .insert(sessions)
      .values(row)
      .onConflictDoUpdate({
        target: sessions.id,
        set: {
          refreshTokenHash: row.refreshTokenHash,
          deviceBrowser: row.deviceBrowser,
          deviceOs: row.deviceOs,
          userAgent: row.userAgent,
          ipAddress: row.ipAddress,
          lastSeenAt: row.lastSeenAt,
          expiresAt: row.expiresAt,
          revokedAt: row.revokedAt,
        },
      });
  }

  async rotate(currentSessionId: UniqueEntityID, replacement: SessionEntity): Promise<boolean> {
    const now = new Date();
    const currentSession = await this.findById(currentSessionId);

    if (!currentSession || currentSession.isRevoked() || currentSession.isExpired()) {
      return false;
    }

    const result = await db.transaction(async (tx) => {
      const updated = await tx
        .update(sessions)
        .set({ revokedAt: now })
        .where(
          and(
            eq(sessions.id, currentSessionId.value),
            isNull(sessions.revokedAt),
            gt(sessions.expiresAt, now)
          )
        )
        .returning({ id: sessions.id });

      if (updated.length === 0) {
        tx.rollback();
        return false;
      }

      await tx.insert(sessions).values(mapEntityToRow(replacement));
      return true;
    });

    return result;
  }

  async revokeOnce(
    sessionId: UniqueEntityID,
    ownerId?: UniqueEntityID
  ): Promise<SessionEntity | null> {
    const now = new Date();
    const conditions = [
      eq(sessions.id, sessionId.value),
      isNull(sessions.revokedAt),
      gt(sessions.expiresAt, now),
    ];

    if (ownerId) {
      conditions.push(eq(sessions.userId, ownerId.value));
    }

    const rows = await db
      .update(sessions)
      .set({ revokedAt: now })
      .where(and(...conditions))
      .returning();

    if (rows.length === 0) return null;
    const row = rows[0];
    if (!row) return null;
    return mapRowToEntity(row);
  }

  async revokeAllOnce(userId: UniqueEntityID): Promise<SessionEntity[]> {
    const now = new Date();
    const rows = await db
      .update(sessions)
      .set({ revokedAt: now })
      .where(and(eq(sessions.userId, userId.value), isNull(sessions.revokedAt)))
      .returning();

    return rows.map(mapRowToEntity);
  }

  private async findById(id: UniqueEntityID): Promise<SessionEntity | null> {
    const row = await db
      .select()
      .from(sessions)
      .where(eq(sessions.id, id.value))
      .limit(1)
      .then((r) => r[0]);
    return toEntityOrNull(row);
  }
}
