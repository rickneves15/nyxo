import { beforeAll, describe, expect, it } from 'vitest';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';
import { Email } from '../value-objects/email.vo';
import { PasswordHash } from '../value-objects/password-hash.vo';
import { User, UserStatus, UserType } from './user.entity';

const VALID_PASSWORD = 'password123';

describe('User', () => {
  let email: Email;
  let passwordHash: PasswordHash;

  beforeAll(async () => {
    email = Email.create('test@example.com');
    passwordHash = await PasswordHash.createFromPlain(VALID_PASSWORD);
  });

  describe('create', () => {
    it('should create a user with default values', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
      });

      expect(user.id).toBeInstanceOf(UniqueEntityID);
      expect(user.email).toBe(email);
      expect(user.passwordHash).toBe(passwordHash);
      expect(user.userType).toBe(UserType.READER);
      expect(user.status).toBe(UserStatus.PENDING_VERIFICATION);
      expect(user.emailVerifiedAt).toBeNull();
      expect(user.createdAt).toBeInstanceOf(Date);
      expect(user.updatedAt).toBeInstanceOf(Date);
    });

    it('should create a user with custom values', () => {
      const customId = UniqueEntityID.create();
      const customCreatedAt = new Date('2024-01-01');
      const customUpdatedAt = new Date('2024-01-02');
      const customEmailVerifiedAt = new Date('2024-01-03');

      const user = User.create({
        id: customId,
        email,
        passwordHash,
        userType: UserType.PLATFORM_ADMIN,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: customEmailVerifiedAt,
        createdAt: customCreatedAt,
        updatedAt: customUpdatedAt,
      });

      expect(user.id).toBe(customId);
      expect(user.userType).toBe(UserType.PLATFORM_ADMIN);
      expect(user.status).toBe(UserStatus.ACTIVE);
      expect(user.emailVerifiedAt).toBe(customEmailVerifiedAt);
      expect(user.createdAt).toBe(customCreatedAt);
      expect(user.updatedAt).toBe(customUpdatedAt);
    });

    it('should create users with different user types', () => {
      const admin = User.create({ email, passwordHash, userType: UserType.PLATFORM_ADMIN });
      const moderator = User.create({
        email,
        passwordHash,
        userType: UserType.COMMUNITY_MODERATOR,
      });
      const scanlator = User.create({ email, passwordHash, userType: UserType.SCANLATOR });
      const reader = User.create({ email, passwordHash, userType: UserType.READER });

      expect(admin.userType).toBe(UserType.PLATFORM_ADMIN);
      expect(moderator.userType).toBe(UserType.COMMUNITY_MODERATOR);
      expect(scanlator.userType).toBe(UserType.SCANLATOR);
      expect(reader.userType).toBe(UserType.READER);
    });

    it('should create users with different statuses', () => {
      const pendingVerification = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.PENDING_VERIFICATION,
      });
      const pendingApproval = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.PENDING_APPROVAL,
      });
      const active = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.ACTIVE,
      });
      const suspended = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.SUSPENDED,
      });
      const banned = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.BANNED,
      });
      const deleted = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.DELETED,
      });

      expect(pendingVerification.status).toBe(UserStatus.PENDING_VERIFICATION);
      expect(pendingApproval.status).toBe(UserStatus.PENDING_APPROVAL);
      expect(active.status).toBe(UserStatus.ACTIVE);
      expect(suspended.status).toBe(UserStatus.SUSPENDED);
      expect(banned.status).toBe(UserStatus.BANNED);
      expect(deleted.status).toBe(UserStatus.DELETED);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a user from props', () => {
      const id = UniqueEntityID.create();
      const createdAt = new Date('2024-01-01');
      const updatedAt = new Date('2024-01-02');
      const emailVerifiedAt = new Date('2024-01-03');

      const user = User.reconstitute({
        id,
        email,
        passwordHash,
        userType: UserType.SCANLATOR,
        status: UserStatus.ACTIVE,
        emailVerifiedAt,
        createdAt,
        updatedAt,
      });

      expect(user.id).toBe(id);
      expect(user.email).toBe(email);
      expect(user.userType).toBe(UserType.SCANLATOR);
      expect(user.status).toBe(UserStatus.ACTIVE);
      expect(user.emailVerifiedAt).toBe(emailVerifiedAt);
      expect(user.createdAt).toBe(createdAt);
      expect(user.updatedAt).toBe(updatedAt);
    });
  });

  describe('verifyPassword', () => {
    it('should return true for correct password', async () => {
      const user = User.create({ email, passwordHash, userType: UserType.READER });
      const result = await user.verifyPassword(VALID_PASSWORD);
      expect(result).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const user = User.create({ email, passwordHash, userType: UserType.READER });
      const result = await user.verifyPassword('wrongpassword');
      expect(result).toBe(false);
    });
  });

  describe('changePassword', () => {
    it('should update password hash and updatedAt', async () => {
      const user = User.create({ email, passwordHash, userType: UserType.READER });
      const originalUpdatedAt = user.updatedAt;

      await new Promise((resolve) => setTimeout(resolve, 10));

      const newPasswordHash = await PasswordHash.createFromPlain('newpassword456');
      user.changePassword(newPasswordHash);

      expect(user.passwordHash).toBe(newPasswordHash);
      expect(user.updatedAt).not.toBe(originalUpdatedAt);
      expect(user.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
    });
  });

  describe('verifyEmail', () => {
    it('should verify email and activate user when pending_verification', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.PENDING_VERIFICATION,
      });

      user.verifyEmail();

      expect(user.status).toBe(UserStatus.ACTIVE);
      expect(user.emailVerifiedAt).toBeInstanceOf(Date);
    });

    it('should throw when user is not pending_verification', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.ACTIVE,
      });

      expect(() => user.verifyEmail()).toThrow(
        'Email can only be verified when status is pending_verification'
      );
    });
  });

  describe('activate', () => {
    it('should activate user when pending_approval', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.PENDING_APPROVAL,
      });
      const originalUpdatedAt = user.updatedAt;

      user.activate();

      expect(user.status).toBe(UserStatus.ACTIVE);
      expect(user.updatedAt).not.toBe(originalUpdatedAt);
    });

    it('should throw when user is not pending_approval', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.PENDING_VERIFICATION,
      });

      expect(() => user.activate()).toThrow(
        'User can only be activated when status is pending_approval'
      );
    });
  });

  describe('suspend', () => {
    it('should suspend an active user', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.ACTIVE,
      });
      const originalUpdatedAt = user.updatedAt;

      user.suspend();

      expect(user.status).toBe(UserStatus.SUSPENDED);
      expect(user.updatedAt).not.toBe(originalUpdatedAt);
    });

    it('should throw when user is deleted', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.DELETED,
      });

      expect(() => user.suspend()).toThrow('Cannot suspend a deleted or banned user');
    });

    it('should throw when user is banned', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.BANNED,
      });

      expect(() => user.suspend()).toThrow('Cannot suspend a deleted or banned user');
    });
  });

  describe('ban', () => {
    it('should ban an active user', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.ACTIVE,
      });
      const originalUpdatedAt = user.updatedAt;

      user.ban();

      expect(user.status).toBe(UserStatus.BANNED);
      expect(user.updatedAt).not.toBe(originalUpdatedAt);
    });

    it('should throw when user is deleted', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.DELETED,
      });

      expect(() => user.ban()).toThrow('Cannot ban a deleted user');
    });
  });

  describe('delete', () => {
    it('should soft delete an active user', () => {
      const user = User.create({
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.ACTIVE,
      });
      const originalUpdatedAt = user.updatedAt;

      user.delete();

      expect(user.status).toBe(UserStatus.DELETED);
      expect(user.updatedAt).not.toBe(originalUpdatedAt);
    });
  });

  describe('equals', () => {
    it('should return true for same user id', () => {
      const id = UniqueEntityID.create();
      const user1 = User.reconstitute({
        id,
        email,
        passwordHash,
        userType: UserType.READER,
        status: UserStatus.ACTIVE,
        emailVerifiedAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      const user2 = User.reconstitute({
        id,
        email,
        passwordHash,
        userType: UserType.PLATFORM_ADMIN,
        status: UserStatus.SUSPENDED,
        emailVerifiedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      expect(user1.equals(user2)).toBe(true);
    });

    it('should return false for different user id', () => {
      const user1 = User.create({ email, passwordHash, userType: UserType.READER });
      const user2 = User.create({ email, passwordHash, userType: UserType.READER });
      expect(user1.equals(user2)).toBe(false);
    });

    it('should return false for non-User objects', () => {
      const user = User.create({ email, passwordHash, userType: UserType.READER });
      expect(user.equals({ id: user.id } as unknown as User)).toBe(false);
      expect(user.equals(null as unknown as User)).toBe(false);
    });
  });
});
