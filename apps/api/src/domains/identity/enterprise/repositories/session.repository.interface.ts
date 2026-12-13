import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { Session } from '@/domains/identity/enterprise/entities/session.entity'

/**
 * SessionRepositoryInterface defines the contract for session persistence operations.
 */
export interface SessionRepositoryInterface {
  /**
   * Creates a new session.
   */
  create(session: Session): Promise<void>

  /**
   * Finds a session by refresh token hash.
   */
  findByRefreshTokenHash(refreshTokenHash: string): Promise<Session | null>

  /**
   * Finds a valid (non-expired, non-revoked) session by refresh token hash.
   */
  findValidByRefreshTokenHash(refreshTokenHash: string): Promise<Session | null>

  /**
   * Finds all sessions for a user.
   */
  findByUserId(userId: UniqueEntityID): Promise<Session[]>

  /**
   * Finds all valid sessions for a user.
   */
  findValidByUserId(userId: UniqueEntityID): Promise<Session[]>

  /**
   * Revokes a specific session.
   */
  revoke(sessionId: UniqueEntityID): Promise<void>

  /**
   * Revokes all sessions for a user.
   */
  revokeAllForUser(userId: UniqueEntityID): Promise<void>

  /**
   * Saves a session (create or update).
   */
  save(session: Session): Promise<void>
}
