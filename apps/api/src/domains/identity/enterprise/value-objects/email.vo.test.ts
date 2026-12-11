import { describe, expect, it } from 'vitest';
import { Email } from './email.vo';

describe('Email', () => {
  describe('create', () => {
    it('should create a valid email', () => {
      const email = Email.create('test@example.com');
      expect(email.value).toBe('test@example.com');
    });

    it('should normalize email to lowercase', () => {
      const email = Email.create('TEST@EXAMPLE.COM');
      expect(email.value).toBe('test@example.com');
    });

    it('should trim whitespace', () => {
      const email = Email.create('  test@example.com  ');
      expect(email.value).toBe('test@example.com');
    });

    it('should accept emails with subdomains', () => {
      const email = Email.create('test@sub.example.com');
      expect(email.value).toBe('test@sub.example.com');
    });

    it('should accept emails with plus sign', () => {
      const email = Email.create('test+tag@example.com');
      expect(email.value).toBe('test+tag@example.com');
    });

    it('should accept emails with dots in local part', () => {
      const email = Email.create('test.name@example.com');
      expect(email.value).toBe('test.name@example.com');
    });

    it('should accept emails with quoted local part', () => {
      const email = Email.create('"test.user"@example.com');
      expect(email.value).toBe('"test.user"@example.com');
    });

    it('should accept emails with IP literal domain', () => {
      const email = Email.create('test@[192.168.1.1]');
      expect(email.value).toBe('test@[192.168.1.1]');
    });
  });

  describe('validation', () => {
    it('should throw for empty string', () => {
      expect(() => Email.create('')).toThrow('Email is required');
    });

    it('should throw for whitespace only', () => {
      expect(() => Email.create('   ')).toThrow('Invalid email format');
    });

    it('should throw for missing @', () => {
      expect(() => Email.create('testexample.com')).toThrow('Invalid email format');
    });

    it('should throw for missing domain', () => {
      expect(() => Email.create('test@')).toThrow('Invalid email format');
    });

    it('should throw for missing local part', () => {
      expect(() => Email.create('@example.com')).toThrow('Invalid email format');
    });

    it('should throw for invalid domain format', () => {
      expect(() => Email.create('test@.com')).toThrow('Invalid email format');
    });

    it('should throw for double @', () => {
      expect(() => Email.create('test@@example.com')).toThrow('Invalid email format');
    });

    it('should throw for non-string input', () => {
      expect(() => Email.create(null as unknown as string)).toThrow('Email is required');
      expect(() => Email.create(undefined as unknown as string)).toThrow('Email is required');
    });
  });

  describe('equals', () => {
    it('should return true for same email', () => {
      const email1 = Email.create('test@example.com');
      const email2 = Email.create('test@example.com');
      expect(email1.equals(email2)).toBe(true);
    });

    it('should return true for case-insensitive comparison', () => {
      const email1 = Email.create('TEST@EXAMPLE.COM');
      const email2 = Email.create('test@example.com');
      expect(email1.equals(email2)).toBe(true);
    });

    it('should return false for different emails', () => {
      const email1 = Email.create('test1@example.com');
      const email2 = Email.create('test2@example.com');
      expect(email1.equals(email2)).toBe(false);
    });

    it('should return false for non-Email objects', () => {
      const email = Email.create('test@example.com');
      expect(email.equals('test@example.com' as unknown as Email)).toBe(false);
      expect(email.equals(null as unknown as Email)).toBe(false);
    });
  });

  describe('toString', () => {
    it('should return the email value', () => {
      const email = Email.create('test@example.com');
      expect(email.toString()).toBe('test@example.com');
    });
  });
});
