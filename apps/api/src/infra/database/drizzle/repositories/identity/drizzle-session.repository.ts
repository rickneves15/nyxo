import { and, eq, gt, isNull } from 'drizzle-orm'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { IdentitySessionRepository } from '@/domains/identity/application/repositories/identity-session.repository'
import { Session } from '@/domains/identity/enterprise/entities/session.entity'
import { type DB, db } from '@/infra/database/drizzle/client'
import {
  type NewSession,
  type Session as SessionRow,
  sessions,
  users,
} from '@/infra/database/drizzle/schema/identity'

type Transaction = Parameters<Parameters<DB['transaction']>[0]>[0]

async function lockSessionOwner(transaction: Transaction, userId: UniqueEntityID): Promise<void> {
  // Hold the same row lock in rotation and bulk revocation without blocking foreign-key checks.
  await transaction
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId.value))
    .for('no key update')
}

function mapRowToEntity(row: SessionRow): Session {
  return Session.reconstitute({
    id: UniqueEntityID.createFromString(row.id),
    userId: UniqueEntityID.createFromString(row.userId),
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
  })
}

function mapEntityToRow(entity: Session): NewSession {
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
  }
}

function toEntityOrNull(row: SessionRow | undefined): Session | null {
  if (!row) return null
  return mapRowToEntity(row)
}

function toEntityArray(rows: SessionRow[]): Session[] {
  return rows.map(mapRowToEntity)
}

export class DrizzleSessionRepository implements IdentitySessionRepository {
  constructor(
    private readonly database: Pick<DB, 'insert' | 'select' | 'transaction' | 'update'> = db
  ) {}

  async create(session: Session): Promise<void> {
    const row = mapEntityToRow(session)
    await this.database.insert(sessions).values(row)
  }

  async findByRefreshTokenHash(refreshTokenHash: string): Promise<Session | null> {
    const row = await this.database
      .select()
      .from(sessions)
      .where(eq(sessions.refreshTokenHash, refreshTokenHash))
      .limit(1)
      .then((r) => r[0])
    return toEntityOrNull(row)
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
    return toEntityOrNull(row)
  }

  async findByUserId(userId: UniqueEntityID): Promise<Session[]> {
    const rows = await this.database
      .select()
      .from(sessions)
      .where(eq(sessions.userId, userId.value))
      .orderBy(sessions.createdAt)
    return toEntityArray(rows)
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
    return toEntityArray(rows)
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
    const row = mapEntityToRow(session)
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

        await tx.insert(sessions).values(mapEntityToRow(replacement))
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

    return toEntityOrNull(row)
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

        return toEntityArray(rows)
      },
      { isolationLevel: 'read committed' }
    )
  }
}
