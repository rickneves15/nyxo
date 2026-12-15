import { eq } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { User } from '@/domains/identity/enterprise/entities/user.entity'
import type { UserRepositoryInterface } from '@/domains/identity/enterprise/repositories/user.repository.interface'
import type { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { type DB, db } from '@/infra/database/drizzle/client'
import {
  toDomainUser,
  toDrizzleUser,
} from '@/infra/database/drizzle/mappers/identity/drizzle-user.mapper'
import { users } from '@/infra/database/drizzle/schema/identity'

export class DrizzleUserRepository implements UserRepositoryInterface {
  constructor(private readonly database: Pick<DB, 'select' | 'insert'> = db) {}

  async findByEmail(email: Email): Promise<User | null> {
    const row = await this.database
      .select()
      .from(users)
      .where(eq(users.email, email.value))
      .limit(1)
      .then((r) => r[0])
    return row ? toDomainUser(row) : null
  }

  async findById(id: UniqueEntityID): Promise<User | null> {
    const row = await this.database
      .select()
      .from(users)
      .where(eq(users.id, id.value))
      .limit(1)
      .then((r) => r[0])
    return row ? toDomainUser(row) : null
  }

  async save(user: User): Promise<void> {
    const row = toDrizzleUser(user)
    await this.database
      .insert(users)
      .values(row)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: row.email,
          passwordHash: row.passwordHash,
          userType: row.userType,
          status: row.status,
          emailVerifiedAt: row.emailVerifiedAt,
          updatedAt: row.updatedAt,
        },
      })
  }

  async insertIfEmailAbsent(user: User): Promise<boolean> {
    const inserted = await this.database
      .insert(users)
      .values(toDrizzleUser(user))
      .onConflictDoNothing({ target: users.email })
      .returning({ id: users.id })
    return inserted.length > 0
  }

  async existsByEmail(email: Email): Promise<boolean> {
    const result = await this.database
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email.value))
      .limit(1)
    return result.length > 0
  }

  async findByEmailOrThrow(email: Email): Promise<User> {
    const user = await this.findByEmail(email)
    if (!user) {
      throw new Error(`User with email ${email.value} not found`)
    }
    return user
  }
}
