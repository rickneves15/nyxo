import { eq } from 'drizzle-orm';
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id';
import { UniqueEntityID as UID } from '@/core/value-objects/unique-entity-id';
import type { UserStatus, UserType } from '@/domains/identity/enterprise/entities/user.entity';
import { User } from '@/domains/identity/enterprise/entities/user.entity';
import type { UserRepositoryInterface } from '@/domains/identity/enterprise/repositories/user.repository.interface';
import type { Email } from '@/domains/identity/enterprise/value-objects/email.vo';
import { Email as EmailVO } from '@/domains/identity/enterprise/value-objects/email.vo';
import { PasswordHash as PasswordHashVO } from '@/domains/identity/enterprise/value-objects/password-hash.vo';
import { db } from '@/infra/database/drizzle/client';
import {
  type NewUser,
  type User as UserRow,
  users,
} from '@/infra/database/drizzle/schema/identity';

function mapRowToEntity(row: UserRow): User {
  return User.reconstitute({
    id: UID.createFromString(row.id),
    email: EmailVO.create(row.email),
    passwordHash: PasswordHashVO.createFromHash(row.passwordHash),
    userType: row.userType as UserType,
    status: row.status as UserStatus,
    emailVerifiedAt: row.emailVerifiedAt ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}

function mapEntityToRow(entity: User): NewUser {
  return {
    id: entity.id.value,
    email: entity.email.value,
    passwordHash: entity.passwordHash.value,
    userType: entity.userType,
    status: entity.status,
    emailVerifiedAt: entity.emailVerifiedAt,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  };
}

function toEntityOrNull(row: UserRow | undefined): User | null {
  if (!row) return null;
  return mapRowToEntity(row);
}

export class DrizzleUserRepository implements UserRepositoryInterface {
  async findByEmail(email: Email): Promise<User | null> {
    const row = await db
      .select()
      .from(users)
      .where(eq(users.email, email.value))
      .limit(1)
      .then((r) => r[0]);
    return toEntityOrNull(row);
  }

  async findById(id: UniqueEntityID): Promise<User | null> {
    const row = await db
      .select()
      .from(users)
      .where(eq(users.id, id.value))
      .limit(1)
      .then((r) => r[0]);
    return toEntityOrNull(row);
  }

  async save(user: User): Promise<void> {
    const row = mapEntityToRow(user);
    await db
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
      });
  }

  async existsByEmail(email: Email): Promise<boolean> {
    const result = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email.value))
      .limit(1);
    return result.length > 0;
  }

  async findByEmailOrThrow(email: Email): Promise<User> {
    const user = await this.findByEmail(email);
    if (!user) {
      throw new Error(`User with email ${email.value} not found`);
    }
    return user;
  }
}
