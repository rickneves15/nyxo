import * as bcrypt from 'bcrypt';
import { beforeAll, describe, expect, it } from 'vitest';
import { InvalidPasswordError, PasswordHash } from './password-hash.vo';

describe('PasswordHash', () => {
  let passwordHash: PasswordHash;
  let validHash: string;
  let validHash2: string;

  beforeAll(async () => {
    passwordHash = await PasswordHash.createFromPlain('password123');
    validHash = passwordHash.value;
    const ph2 = await PasswordHash.createFromPlain('differentpassword');
    validHash2 = ph2.value;
  });

  describe('createFromHash', () => {
    it('should create a password hash from a valid bcrypt hash', () => {
      const ph = PasswordHash.createFromHash(validHash);
      expect(ph.value).toBe(validHash);
    });

    it('should accept valid bcrypt hash with different prefixes', () => {
      const hash2a = validHash.replace('2b', '2a');
      const hash2y = validHash.replace('2b', '2y');
      expect(PasswordHash.createFromHash(hash2a).value).toBe(hash2a);
      expect(PasswordHash.createFromHash(hash2y).value).toBe(hash2y);
    });

    it('should throw InvalidPasswordError for empty hash', () => {
      expect(() => PasswordHash.createFromHash('')).toThrow(InvalidPasswordError);
      expect(() => PasswordHash.createFromHash('')).toThrow('Password hash is required');
    });

    it('should throw InvalidPasswordError for invalid hash format', () => {
      expect(() => PasswordHash.createFromHash('invalid-hash')).toThrow(InvalidPasswordError);
      expect(() => PasswordHash.createFromHash('invalid-hash')).toThrow(
        'Invalid bcrypt hash format'
      );
      expect(() =>
        PasswordHash.createFromHash('$2c$12$abcdefghijklmnopqrstuvwxyz123456789012')
      ).toThrow(InvalidPasswordError);
      expect(() => PasswordHash.createFromHash('plain-text-password')).toThrow(
        InvalidPasswordError
      );
    });

    it('should throw InvalidPasswordError for non-string hash', () => {
      expect(() => PasswordHash.createFromHash(null as unknown as string)).toThrow(
        InvalidPasswordError
      );
      expect(() => PasswordHash.createFromHash(undefined as unknown as string)).toThrow(
        InvalidPasswordError
      );
    });
  });

  describe('createFromPlain', () => {
    it('should hash a plain password', async () => {
      const ph = await PasswordHash.createFromPlain('password123');
      expect(ph.value).toMatch(/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/);
      expect(ph.value).not.toBe('password123');
    });

    it('should throw InvalidPasswordError for empty password', async () => {
      await expect(PasswordHash.createFromPlain('')).rejects.toThrow(InvalidPasswordError);
      await expect(PasswordHash.createFromPlain('')).rejects.toThrow('Password is required');
    });

    it('should throw InvalidPasswordError for password shorter than 8 characters', async () => {
      await expect(PasswordHash.createFromPlain('1234567')).rejects.toThrow(InvalidPasswordError);
      await expect(PasswordHash.createFromPlain('1234567')).rejects.toThrow(
        'Password must be at least 8 characters'
      );
    });

    it('should throw InvalidPasswordError for password exceeding 72 bytes', async () => {
      // 80 ASCII chars = 80 bytes > 72
      const longPassword = 'a'.repeat(80);
      await expect(PasswordHash.createFromPlain(longPassword)).rejects.toThrow(
        InvalidPasswordError
      );
      await expect(PasswordHash.createFromPlain(longPassword)).rejects.toThrow(
        'Password must not exceed 72 bytes (UTF-8)'
      );
    });

    it('should throw InvalidPasswordError for non-string password', async () => {
      await expect(PasswordHash.createFromPlain(null as unknown as string)).rejects.toThrow(
        InvalidPasswordError
      );
      await expect(PasswordHash.createFromPlain(undefined as unknown as string)).rejects.toThrow(
        InvalidPasswordError
      );
    });

    it('should produce different hashes for same password (salting)', async () => {
      const hash1 = await PasswordHash.createFromPlain('password123');
      const hash2 = await PasswordHash.createFromPlain('password123');
      expect(hash1.value).not.toBe(hash2.value);
    });

    it('should accept password at exactly 72 bytes', async () => {
      // 72 'a' chars = 72 bytes (ASCII)
      const password72 = 'a'.repeat(72);
      const ph = await PasswordHash.createFromPlain(password72);
      expect(ph.value).toMatch(/^\$2[aby]\$\d{2}\$/);
    });
  });

  describe('validatePlain', () => {
    it('should not throw for valid password', () => {
      expect(() => PasswordHash.validatePlain('password123')).not.toThrow();
    });

    it('should throw InvalidPasswordError for empty string', () => {
      expect(() => PasswordHash.validatePlain('')).toThrow(InvalidPasswordError);
    });

    it('should throw InvalidPasswordError for short password', () => {
      expect(() => PasswordHash.validatePlain('1234567')).toThrow(InvalidPasswordError);
    });

    it('should throw InvalidPasswordError for >72 byte password', () => {
      const longPassword = 'a'.repeat(80);
      expect(() => PasswordHash.validatePlain(longPassword)).toThrow(InvalidPasswordError);
    });

    it('should throw InvalidPasswordError for non-string', () => {
      expect(() => PasswordHash.validatePlain(null as unknown as string)).toThrow(
        InvalidPasswordError
      );
      expect(() => PasswordHash.validatePlain(undefined as unknown as string)).toThrow(
        InvalidPasswordError
      );
    });
  });

  describe('verify', () => {
    it('should return true for correct password', async () => {
      const result = await passwordHash.verify('password123');
      expect(result).toBe(true);
    });

    it('should return false for incorrect password', async () => {
      const result = await passwordHash.verify('wrongpassword');
      expect(result).toBe(false);
    });

    it('should return false for empty string', async () => {
      const result = await passwordHash.verify('');
      expect(result).toBe(false);
    });

    it('should return false for non-string input', async () => {
      const result = await passwordHash.verify(null as unknown as string);
      expect(result).toBe(false);
      const result2 = await passwordHash.verify(undefined as unknown as string);
      expect(result2).toBe(false);
    });
  });

  describe('needsRehash', () => {
    it('should return false for hash created with current cost', async () => {
      const ph = await PasswordHash.createFromPlain('password123');
      expect(ph.needsRehash()).toBe(false);
    });

    it('should return true for hash with lower cost', async () => {
      // Generate hash with cost 10 using bcrypt directly
      const lowCostHash = await bcrypt.hash('password123', 10);
      const ph = PasswordHash.createFromHash(lowCostHash);
      expect(ph.needsRehash()).toBe(true);
    });

    it('should return false for hash with higher cost', async () => {
      // Generate hash with cost 14 using bcrypt directly
      const highCostHash = await bcrypt.hash('password123', 14);
      const ph = PasswordHash.createFromHash(highCostHash);
      expect(ph.needsRehash()).toBe(false);
    });

    it('should return false for hash with current cost (defensive)', () => {
      const ph = PasswordHash.createFromHash(validHash);
      expect(ph.needsRehash()).toBe(false);
    });
  });

  describe('toString / toJSON', () => {
    it('toString should return [PROTECTED]', () => {
      expect(passwordHash.toString()).toBe('[PROTECTED]');
    });

    it('toJSON should return [PROTECTED]', () => {
      expect(passwordHash.toJSON()).toBe('[PROTECTED]');
    });

    it('JSON.stringify should not leak hash', () => {
      const json = JSON.stringify({ passwordHash });
      expect(json).toContain('[PROTECTED]');
      expect(json).not.toContain(passwordHash.value);
    });
  });

  describe('.value access', () => {
    it('should expose hash via .value for mapper/repository', () => {
      expect(passwordHash.value).toMatch(/^\$2[aby]\$\d{2}\$/);
      expect(passwordHash.value).not.toBe('[PROTECTED]');
    });
  });

  describe('equals (inherited from ValueObject)', () => {
    it('should return true for same hash', () => {
      const ph1 = PasswordHash.createFromHash(validHash);
      const ph2 = PasswordHash.createFromHash(validHash);
      expect(ph1.equals(ph2)).toBe(true);
    });

    it('should return false for different hashes', () => {
      const ph1 = PasswordHash.createFromHash(validHash);
      const ph2 = PasswordHash.createFromHash(validHash2);
      expect(ph1.equals(ph2)).toBe(false);
    });

    it('should return false for non-PasswordHash', () => {
      const ph = PasswordHash.createFromHash(validHash);
      expect(ph.equals(validHash as unknown as PasswordHash)).toBe(false);
      expect(ph.equals(null as unknown as PasswordHash)).toBe(false);
    });
  });
});
