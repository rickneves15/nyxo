import { beforeEach, describe, expect, it } from 'vitest';
import { UserStatus, UserType } from '@/domains/identity/enterprise/entities/user.entity';
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';
import { makeUser } from '../../../../test/factories/make-user';
import { InMemoryUserRepository } from '../../../../test/repositories/in-memory-user-repository';

describe('UserRepositoryInterface', () => {
  let repository: InMemoryUserRepository;

  beforeEach(() => {
    repository = new InMemoryUserRepository();
  });

  describe('findByEmail', () => {
    it('should return null for non-existent email', async () => {
      const result = await repository.findByEmail(Email.create('nonexistent@example.com'));
      expect(result).toBeNull();
    });

    it('should return user for existing email', async () => {
      const user = await makeUser({ userType: UserType.READER });
      await repository.save(user);

      const result = await repository.findByEmail(user.email);
      expect(result).not.toBeNull();
      expect(result?.id).toBe(user.id);
      expect(result?.email).toBe(user.email);
    });

    it('should be case-insensitive', async () => {
      const user = await makeUser({ userType: UserType.READER });
      await repository.save(user);

      const result = await repository.findByEmail(Email.create(user.email.value.toUpperCase()));
      expect(result).not.toBeNull();
      expect(result?.id).toBe(user.id);
    });
  });

  describe('findById', () => {
    it('should return null for non-existent id', async () => {
      const result = await repository.findById(UniqueEntityID.create());
      expect(result).toBeNull();
    });

    it('should return user for existing id', async () => {
      const user = await makeUser({ userType: UserType.READER });
      await repository.save(user);

      const result = await repository.findById(user.id);
      expect(result).not.toBeNull();
      expect(result?.id).toBe(user.id);
    });
  });

  describe('findByEmailOrThrow', () => {
    it('should throw for non-existent email', async () => {
      await expect(
        repository.findByEmailOrThrow(Email.create('nonexistent@example.com'))
      ).rejects.toThrow('User with email nonexistent@example.com not found');
    });

    it('should return user for existing email', async () => {
      const user = await makeUser({ userType: UserType.READER });
      await repository.save(user);

      const result = await repository.findByEmailOrThrow(user.email);
      expect(result.id).toBe(user.id);
    });
  });

  describe('save', () => {
    it('should create a new user', async () => {
      const user = await makeUser({ userType: UserType.READER });
      await repository.save(user);

      const found = await repository.findById(user.id);
      expect(found).not.toBeNull();
      expect(found?.id).toBe(user.id);
    });

    it('should update an existing user', async () => {
      const user = await makeUser({ userType: UserType.READER });
      await repository.save(user);

      user.suspend();
      await repository.save(user);

      const found = await repository.findById(user.id);
      expect(found).not.toBeNull();
      expect(found?.status).toBe(UserStatus.SUSPENDED);
    });
  });

  describe('existsByEmail', () => {
    it('should return false for non-existent email', async () => {
      const result = await repository.existsByEmail(Email.create('nonexistent@example.com'));
      expect(result).toBe(false);
    });

    it('should return true for existing email', async () => {
      const user = await makeUser({ userType: UserType.READER });
      await repository.save(user);

      const result = await repository.existsByEmail(user.email);
      expect(result).toBe(true);
    });
  });
});
