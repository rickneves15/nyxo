import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { User, UserStatus, UserType } from '@/domains/identity/enterprise/entities/user.entity'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'
import type { NewUser, User as UserRow } from '@/infra/database/drizzle/schema/identity'

const userTypes = {
  reader: UserType.READER,
  scanlator: UserType.SCANLATOR,
  community_moderator: UserType.COMMUNITY_MODERATOR,
  platform_admin: UserType.PLATFORM_ADMIN,
} satisfies Record<UserRow['userType'], UserType>

const userStatuses = {
  pending_verification: UserStatus.PENDING_VERIFICATION,
  pending_approval: UserStatus.PENDING_APPROVAL,
  active: UserStatus.ACTIVE,
  suspended: UserStatus.SUSPENDED,
  banned: UserStatus.BANNED,
  deleted: UserStatus.DELETED,
} satisfies Record<UserRow['status'], UserStatus>

export function toDomainUser(row: UserRow): User {
  return User.reconstitute({
    id: UniqueEntityID.createFromString(row.id),
    email: Email.create(row.email),
    passwordHash: PasswordHash.createFromHash(row.passwordHash),
    userType: userTypes[row.userType],
    status: userStatuses[row.status],
    emailVerifiedAt: row.emailVerifiedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  })
}

export function toDrizzleUser(user: User): NewUser {
  return {
    id: user.id.value,
    email: user.email.value,
    passwordHash: user.passwordHash.value,
    userType: user.userType,
    status: user.status,
    emailVerifiedAt: user.emailVerifiedAt,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}
