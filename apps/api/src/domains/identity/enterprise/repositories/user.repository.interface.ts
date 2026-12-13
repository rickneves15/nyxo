import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { User } from '@/domains/identity/enterprise/entities/user.entity'
import type { Email } from '@/domains/identity/enterprise/value-objects/email.vo'

/**
 * UserRepositoryInterface defines the contract for user persistence operations.
 */
export interface UserRepositoryInterface {
  /**
   * Finds a user by email.
   */
  findByEmail(email: Email): Promise<User | null>

  /**
   * Finds a user by ID.
   */
  findById(id: UniqueEntityID): Promise<User | null>

  /**
   * Saves a user (create or update).
   */
  save(user: User): Promise<void>

  /**
   * Checks if a user exists by email.
   */
  existsByEmail(email: Email): Promise<boolean>

  /**
   * Finds a user by email, throwing if not found.
   */
  findByEmailOrThrow(email: Email): Promise<User>
}
