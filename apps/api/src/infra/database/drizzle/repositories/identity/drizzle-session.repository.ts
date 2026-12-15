import { and, eq, gt, isNull } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { IdentitySessionRepository } from '@/domains/identity/application/repositories/identity-session.repository'
import type { Session } from '@/domains/identity/enterprise/entities/session.entity'
import { type DB, db } from '@/infra/database/drizzle/client'
import {
  toDomainSession,
  toDrizzleSession,
} from '@/infra/database/drizzle/mappers/identity/drizzle-session.mapper'
import { sessions, users } from '@/infra/database/drizzle/schema/identity'

type Transaction = Parameters<Parameters<DB['transaction']>[0]>[0]

async function lockSessionOwner(transaction: Transaction, userId: UniqueEntityID): Promise<void> {
  // Hold the same row lock in rotation and bulk revocation without blocking foreign-key checks.
  await transaction
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId.value))
    .for('no key update')
}

export class DrizzleSessionRepository implements IdentitySessionRepository {
  constructor(
    private readonly database: Pick<DB, 'insert' | 'select' | 'transaction' | 'update'> = db
  ) {}

  async create(session: Session): Promise<void> {
    const row = toDrizzleSession(session)
    await this.database.insert(sessions).values(row)
  }

  async findByRefreshTokenHash(refreshTokenHash: string): Promise<Session | null> {
    const row = await this.database
      .select()
      .from(sessions)
      .where(eq(sessions.refreshTokenHash, refreshTokenHash))
      .limit(1)
      .then((r) => r[0])
    return row ? toDomainSession(row) : null
  }

  async findValidByRefreshTokenHash(refreshTokenHash: string): Promise<Session | null> {
    const now = new Date()
    const row = await this.database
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
      .then((r) => r[0])
    return row ? toDomainSession(row) : null
  }

  async findByUserId(userId: UniqueEntityID): Promise<Session[]> {
    const rows = await this.database
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId.value))
      .orderBy(sessions.createdAt)
    return rows.map(toDomainSession)
  }

  async findValidByUserId(userId: UniqueEntityID): Promise<Session[]> {
    const now = new Date()
    const rows = await this.database
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.userId, userId.value),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, now)
        )
      )
      .orderBy(sessions.createdAt)
    return rows.map(toDomainSession)
  }

  async revoke(sessionId: UniqueEntityID): Promise<void> {
    const now = new Date()
    await this.database
      .update(sessions)
      .set({ revokedAt: now })
      .where(eq(sessions.id, sessionId.value))
  }

  async revokeAllForUser(userId: UniqueEntityID): Promise<void> {
    await this.revokeAllOnce(userId)
  }

  async save(session: Session): Promise<void> {
    const row = toDrizzleSession(session)
    await this.database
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
      })
  }

  async rotate(currentSessionId: UniqueEntityID, replacement: Session): Promise<boolean> {
    return this.database.transaction(
      async (tx) => {
        await lockSessionOwner(tx, replacement.userId)
        const now = new Date()
        const updated = await tx
          .update(sessions)
          .set({ revokedAt: now })
          .where(
            and(
              eq(sessions.id, currentSessionId.value),
              eq(sessions.userId, replacement.userId.value),
              isNull(sessions.revokedAt),
              gt(sessions.expiresAt, now)
            )
          )
          .returning({ id: sessions.id })

        if (updated.length === 0) {
          return false
        }

        await tx.insert(sessions).values(toDrizzleSession(replacement))
        return true
      },
      { isolationLevel: 'read committed' }
    )
  }

  async revokeOnce(sessionId: UniqueEntityID, ownerId?: UniqueEntityID): Promise<Session | null> {
    const conditions = [eq(sessions.id, sessionId.value), isNull(sessions.revokedAt)]

    if (ownerId) {
      conditions.push(eq(sessions.userId, ownerId.value))
    }

    const [row] = await this.database
      .update(sessions)
      .set({ revokedAt: new Date() })
      .where(and(...conditions))
      .returning()

    return row ? toDomainSession(row) : null
  }

  async revokeAllOnce(userId: UniqueEntityID): Promise<Session[]> {
    return this.database.transaction(
      async (tx) => {
        await lockSessionOwner(tx, userId)
        const rows = await tx
          .update(sessions)
          .set({ revokedAt: new Date() })
          .where(and(eq(sessions.userId, userId.value), isNull(sessions.revokedAt)))
          .returning()

        return rows.map(toDomainSession)
      },
      { isolationLevel: 'read committed' }
    )
  }
}
