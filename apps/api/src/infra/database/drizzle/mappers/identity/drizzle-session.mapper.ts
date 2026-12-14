import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { Session } from '@/domains/identity/enterprise/entities/session.entity'
import type { NewSession, Session as SessionRow } from '@/infra/database/drizzle/schema/identity'

export function toDomainSession(row: SessionRow): Session {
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
    revokedAt: row.revokedAt,
    createdAt: row.createdAt,
  })
}

export function toDrizzleSession(session: Session): NewSession {
  return {
    id: session.id.value,
    userId: session.userId.value,
    refreshTokenHash: session.refreshTokenHash,
    deviceBrowser: session.deviceInfo.browser,
    deviceOs: session.deviceInfo.os,
    userAgent: session.userAgent,
    ipAddress: session.ipAddress,
    lastSeenAt: session.lastSeenAt,
    expiresAt: session.expiresAt,
    revokedAt: session.revokedAt,
    createdAt: session.createdAt,
  }
}
