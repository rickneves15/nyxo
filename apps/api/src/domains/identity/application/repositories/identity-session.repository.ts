import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { Session } from '@/domains/identity/enterprise/entities/session.entity'
import type { SessionRepositoryInterface } from '@/domains/identity/enterprise/repositories/session.repository.interface'

export interface IdentitySessionRepository extends SessionRepositoryInterface {
  /**
   * Atomically revoke the current session and insert its replacement.
   * Return false and persist neither change if the current session is no longer valid.
   * A storage error must leave the current session untouched.
   */
  rotate(currentSessionId: UniqueEntityID, replacement: Session): Promise<boolean>

  /**
   * Atomically revoke a session only if previously unrevoked, and only for the given
   * owner when provided. Return the changed session or null for a no-op.
   */
  revokeOnce(sessionId: UniqueEntityID, ownerId?: UniqueEntityID): Promise<Session | null>

  /** Atomically revoke all unrevoked sessions for this owner and return the changed sessions. */
  revokeAllOnce(userId: UniqueEntityID): Promise<Session[]>
}
