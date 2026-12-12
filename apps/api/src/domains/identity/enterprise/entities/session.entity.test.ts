import { describe, expect, it } from 'vitest';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';
import { Session } from './session.entity';

describe('Session', () => {
  const userId = UniqueEntityID.create();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const deviceInfo = {
    browser: 'Chrome',
    os: 'Windows',
    userAgent: 'Mozilla/5.0',
  };
  const ipAddress = '192.168.1.1';

  describe('create', () => {
    it('should create a session with default values', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'refresh-token-hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });

      expect(session.id).toBeInstanceOf(UniqueEntityID);
      expect(session.userId).toBe(userId);
      expect(session.refreshTokenHash).toBe('refresh-token-hash');
      expect(session.deviceInfo).toEqual(deviceInfo);
      expect(session.userAgent).toBe('Mozilla/5.0');
      expect(session.ipAddress).toBe('192.168.1.1');
      expect(session.lastSeenAt).toBeInstanceOf(Date);
      expect(session.expiresAt).toBe(expiresAt);
      expect(session.revokedAt).toBeNull();
      expect(session.createdAt).toBeInstanceOf(Date);
    });

    it('should create a session with custom id and createdAt', () => {
      const customId = UniqueEntityID.create();
      const customCreatedAt = new Date('2024-01-01');

      const session = Session.create({
        id: customId,
        userId,
        refreshTokenHash: 'refresh-token-hash',
        deviceInfo,
        ipAddress,
        expiresAt,
        createdAt: customCreatedAt,
      });

      expect(session.id).toBe(customId);
      expect(session.createdAt).toBe(customCreatedAt);
    });
  });

  describe('reconstitute', () => {
    it('should reconstitute a session from props', () => {
      const id = UniqueEntityID.create();
      const createdAt = new Date('2024-01-01');
      const revokedAt = new Date('2024-01-02');
      const lastSeenAt = new Date('2024-01-03');

      const session = Session.reconstitute({
        id,
        userId,
        refreshTokenHash: 'refresh-token-hash',
        deviceInfo,
        ipAddress,
        lastSeenAt,
        expiresAt,
        revokedAt,
        createdAt,
      });

      expect(session.id).toBe(id);
      expect(session.lastSeenAt).toBe(lastSeenAt);
      expect(session.revokedAt).toBe(revokedAt);
      expect(session.createdAt).toBe(createdAt);
    });
  });

  describe('isExpired', () => {
    it('should return false for future expiration', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt: new Date(Date.now() + 3600000),
      });
      expect(session.isExpired()).toBe(false);
    });

    it('should return true for past expiration', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt: new Date(Date.now() - 3600000),
      });
      expect(session.isExpired()).toBe(true);
    });

    it('should return true for current time expiration', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt: new Date(),
      });
      expect(session.isExpired()).toBe(true);
    });
  });

  describe('isRevoked', () => {
    it('should return false for non-revoked session', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      expect(session.isRevoked()).toBe(false);
    });

    it('should return true for revoked session', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      session.revoke();
      expect(session.isRevoked()).toBe(true);
    });
  });

  describe('isValid', () => {
    it('should return true for non-expired, non-revoked session', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt: new Date(Date.now() + 3600000),
      });
      expect(session.isValid()).toBe(true);
    });

    it('should return false for expired session', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt: new Date(Date.now() - 3600000),
      });
      expect(session.isValid()).toBe(false);
    });

    it('should return false for revoked session', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt: new Date(Date.now() + 3600000),
      });
      session.revoke();
      expect(session.isValid()).toBe(false);
    });

    it('should return false for expired and revoked session', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt: new Date(Date.now() - 3600000),
      });
      session.revoke();
      expect(session.isValid()).toBe(false);
    });
  });

  describe('revoke', () => {
    it('should set revokedAt to current time', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      const beforeRevoke = new Date();
      session.revoke();
      const afterRevoke = new Date();

      expect(session.revokedAt).not.toBeNull();
      expect(session.revokedAt?.getTime()).toBeGreaterThanOrEqual(beforeRevoke.getTime());
      expect(session.revokedAt?.getTime()).toBeLessThanOrEqual(afterRevoke.getTime());
    });

    it('should update revokedAt if called multiple times', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      session.revoke();
      const firstRevokedAt: Date = session.revokedAt!;

      session.revoke();
      expect(session.revokedAt).not.toBe(firstRevokedAt);
      const secondRevokedAt: Date = session.revokedAt!;
      expect(secondRevokedAt.getTime()).toBeGreaterThanOrEqual(firstRevokedAt.getTime());
    });
  });

  describe('touch', () => {
    it('should update lastSeenAt to current time', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      const originalLastSeenAt = session.lastSeenAt;

      session.touch();

      expect(session.lastSeenAt).not.toBe(originalLastSeenAt);
      expect(session.lastSeenAt.getTime()).toBeGreaterThanOrEqual(originalLastSeenAt.getTime());
    });
  });

  describe('rotateRefreshToken', () => {
    it('should update refreshTokenHash, expiresAt, and lastSeenAt', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'old-hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      const originalLastSeenAt = session.lastSeenAt;

      const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      session.rotateRefreshToken('new-hash', newExpiresAt);

      expect(session.refreshTokenHash).toBe('new-hash');
      expect(session.expiresAt).toBe(newExpiresAt);
      expect(session.lastSeenAt).not.toBe(originalLastSeenAt);
      expect(session.lastSeenAt.getTime()).toBeGreaterThanOrEqual(originalLastSeenAt.getTime());
    });
  });

  describe('equals', () => {
    it('should return true for same session id', () => {
      const id = UniqueEntityID.create();
      const session1 = Session.reconstitute({
        id,
        userId,
        refreshTokenHash: 'hash1',
        deviceInfo,
        ipAddress: '1.1.1.1',
        lastSeenAt: new Date(),
        expiresAt,
        revokedAt: null,
        createdAt: new Date(),
      });
      const session2 = Session.reconstitute({
        id,
        userId,
        refreshTokenHash: 'hash2',
        deviceInfo,
        ipAddress: '2.2.2.2',
        lastSeenAt: new Date(),
        expiresAt,
        revokedAt: new Date(),
        createdAt: new Date(),
      });
      expect(session1.equals(session2)).toBe(true);
    });

    it('should return false for different session id', () => {
      const session1 = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      const session2 = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      expect(session1.equals(session2)).toBe(false);
    });

    it('should return false for non-Session objects', () => {
      const session = Session.create({
        userId,
        refreshTokenHash: 'hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      expect(session.equals({ id: session.id } as unknown as Session)).toBe(false);
      expect(session.equals(null as unknown as Session)).toBe(false);
    });
  });
});
