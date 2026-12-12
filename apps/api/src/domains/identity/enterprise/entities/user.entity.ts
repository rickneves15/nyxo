import { Entity } from '../../../../core/entities/entity';
import type { Optional } from '../../../../core/types/optional';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';
import type { Email } from '../value-objects/email.vo';
import type { PasswordHash } from '../value-objects/password-hash.vo';

export enum UserType {
  READER = 'reader',
  SCANLATOR = 'scanlator',
  COMMUNITY_MODERATOR = 'community_moderator',
  PLATFORM_ADMIN = 'platform_admin',
}

export enum UserStatus {
  PENDING_VERIFICATION = 'pending_verification',
  PENDING_APPROVAL = 'pending_approval',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  BANNED = 'banned',
  DELETED = 'deleted',
}

export interface UserProps {
  id: UniqueEntityID;
  email: Email;
  passwordHash: PasswordHash;
  userType: UserType;
  status: UserStatus;
  emailVerifiedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateUserProps = Optional<
  UserProps,
  'id' | 'status' | 'emailVerifiedAt' | 'createdAt' | 'updatedAt'
>;

/**
 * User entity representing an authenticated user in the system.
 */
export class User extends Entity<UserProps> {
  private constructor(props: UserProps) {
    super(props);
  }

  static create(props: CreateUserProps): User {
    const now = new Date();
    return new User({
      id: props.id ?? UniqueEntityID.create(),
      email: props.email,
      passwordHash: props.passwordHash,
      userType: props.userType,
      status: props.status ?? UserStatus.PENDING_VERIFICATION,
      emailVerifiedAt: props.emailVerifiedAt ?? null,
      createdAt: props.createdAt ?? now,
      updatedAt: props.updatedAt ?? now,
    });
  }

  static reconstitute(props: UserProps): User {
    return new User(props);
  }

  get id(): UniqueEntityID {
    return this.props.id;
  }

  get email(): Email {
    return this.props.email;
  }

  get passwordHash(): PasswordHash {
    return this.props.passwordHash;
  }

  get userType(): UserType {
    return this.props.userType;
  }

  get status(): UserStatus {
    return this.props.status;
  }

  isActive(): boolean {
    return this.status === UserStatus.ACTIVE;
  }

  get emailVerifiedAt(): Date | null {
    return this.props.emailVerifiedAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  /**
   * Verifies a plain password against the stored hash.
   */
  async verifyPassword(plainPassword: string): Promise<boolean> {
    return this.props.passwordHash.verify(plainPassword);
  }

  /**
   * Changes the user's password hash.
   */
  changePassword(newHash: PasswordHash): void {
    this.props.passwordHash = newHash;
    this.props.updatedAt = new Date();
  }

  /**
   * Marks the user's email as verified and transitions to active status.
   * Only allowed from PENDING_VERIFICATION status.
   */
  verifyEmail(): void {
    if (this.props.status !== UserStatus.PENDING_VERIFICATION) {
      throw new Error('Email can only be verified when status is pending_verification');
    }
    this.props.status = UserStatus.ACTIVE;
    this.props.emailVerifiedAt = new Date();
    this.props.updatedAt = new Date();
  }

  /**
   * Activates the user account (for admin/manual approval).
   * Only allowed from PENDING_APPROVAL status.
   */
  activate(): void {
    if (this.props.status !== UserStatus.PENDING_APPROVAL) {
      throw new Error('User can only be activated when status is pending_approval');
    }
    this.props.status = UserStatus.ACTIVE;
    this.props.updatedAt = new Date();
  }

  /**
   * Suspends the user account.
   */
  suspend(): void {
    if (this.props.status === UserStatus.DELETED || this.props.status === UserStatus.BANNED) {
      throw new Error('Cannot suspend a deleted or banned user');
    }
    this.props.status = UserStatus.SUSPENDED;
    this.props.updatedAt = new Date();
  }

  /**
   * Bans the user account.
   */
  ban(): void {
    if (this.props.status === UserStatus.DELETED) {
      throw new Error('Cannot ban a deleted user');
    }
    this.props.status = UserStatus.BANNED;
    this.props.updatedAt = new Date();
  }

  /**
   * Soft deletes the user account.
   */
  delete(): void {
    this.props.status = UserStatus.DELETED;
    this.props.updatedAt = new Date();
  }

  equals(other: User): boolean {
    return other instanceof User && this.id.equals(other.id);
  }
}
