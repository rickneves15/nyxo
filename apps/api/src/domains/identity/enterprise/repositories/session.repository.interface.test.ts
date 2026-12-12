import { beforeEach, describe, expect, it } from 'vitest';
import { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';
import { makeSession } from '../../../../test/factories/make-session';
import { InMemorySessionRepository } from '../../../../test/repositories/in-memory-session-repository';

describe('SessionRepositoryInterface', () => {
  let repository: InMemorySessionRepository;
  const userId = UniqueEntityID.create();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const deviceInfo = {
    browser: 'Chrome',
    os: 'Windows',
    userAgent: 'Mozilla/5.0',
  };
  const ipAddress = '192.168.1.1';

  beforeEach(() => {
    repository = new InMemorySessionRepository();
  });

  describe('create', () => {
    it('should create a session and make it findable', async () => {
      const session = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo,
        ipAddress,
        expiresAt,
      });

      await repository.create(session);

      const found = await repository.findByRefreshTokenHash('token-hash-1');
      expect(found).not.toBeNull();
      expect(found?.id).toBe(session.id);
    });
  });

  describe('findByRefreshTokenHash', () => {
    it('should return null for non-existent hash', async () => {
      const result = await repository.findByRefreshTokenHash('non-existent');
      expect(result).toBeNull();
    });

    it('should return session for existing hash', async () => {
      const session = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      await repository.save(session);

      const result = await repository.findByRefreshTokenHash('token-hash-1');
      expect(result).not.toBeNull();
      expect(result?.id).toBe(session.id);
    });
  });

  describe('findValidByRefreshTokenHash', () => {
    it('should return null for non-existent hash', async () => {
      const result = await repository.findValidByRefreshTokenHash('non-existent');
      expect(result).toBeNull();
    });

    it('should return session for valid session', async () => {
      const session = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      await repository.save(session);

      const result = await repository.findValidByRefreshTokenHash('token-hash-1');
      expect(result).not.toBeNull();
      expect(result?.id).toBe(session.id);
    });

    it('should return null for expired session', async () => {
      const session = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo,
        ipAddress,
        expiresAt: new Date(Date.now() - 3600000),
      });
      await repository.save(session);

      const result = await repository.findValidByRefreshTokenHash('token-hash-1');
      expect(result).toBeNull();
    });

    it('should return null for revoked session', async () => {
      const session = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      session.revoke();
      await repository.save(session);

      const result = await repository.findValidByRefreshTokenHash('token-hash-1');
      expect(result).toBeNull();
    });
  });

  describe('findByUserId', () => {
    it('should return empty array for user with no sessions', async () => {
      const result = await repository.findByUserId(UniqueEntityID.create());
      expect(result).toEqual([]);
    });

    it('should return all sessions for user', async () => {
      const session1 = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo: { ...deviceInfo, userAgent: 'agent1' },
        ipAddress: '1.1.1.1',
        expiresAt,
      });
      const session2 = makeSession({
        userId,
        refreshTokenHash: 'token-hash-2',
        deviceInfo: { ...deviceInfo, userAgent: 'agent2' },
        ipAddress: '2.2.2.2',
        expiresAt,
      });
      await repository.save(session1);
      await repository.save(session2);

      const result = await repository.findByUserId(userId);
      expect(result).toHaveLength(2);
    });
  });

  describe('findValidByUserId', () => {
    it('should return only valid sessions', async () => {
      const session1 = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo: { ...deviceInfo, userAgent: 'agent1' },
        ipAddress: '1.1.1.1',
        expiresAt,
      });
      const session2 = makeSession({
        userId,
        refreshTokenHash: 'token-hash-2',
        deviceInfo: { ...deviceInfo, userAgent: 'agent2' },
        ipAddress: '2.2.2.2',
        expiresAt: new Date(Date.now() - 3600000),
      });
      const session3 = makeSession({
        userId,
        refreshTokenHash: 'token-hash-3',
        deviceInfo: { ...deviceInfo, userAgent: 'agent3' },
        ipAddress: '3.3.3.3',
        expiresAt,
      });
      session3.revoke();

      await repository.save(session1);
      await repository.save(session2);
      await repository.save(session3);

      const result = await repository.findValidByUserId(userId);
      expect(result).toHaveLength(1);
      expect(result[0]?.id).toBe(session1.id);
    });
  });

  describe('revoke', () => {
    it('should revoke a session', async () => {
      const session = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      await repository.save(session);

      await repository.revoke(session.id);

      const found = await repository.findByRefreshTokenHash(session.refreshTokenHash);
      expect(found).not.toBeNull();
      expect(found?.isRevoked()).toBe(true);
    });

    it('should not throw for non-existent session', async () => {
      await expect(repository.revoke(UniqueEntityID.create())).resolves.not.toThrow();
    });
  });

  describe('revokeAllForUser', () => {
    it('should revoke all sessions for a user', async () => {
      const session1 = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo: { ...deviceInfo, userAgent: 'agent1' },
        ipAddress: '1.1.1.1',
        expiresAt,
      });
      const session2 = makeSession({
        userId,
        refreshTokenHash: 'token-hash-2',
        deviceInfo: { ...deviceInfo, userAgent: 'agent2' },
        ipAddress: '2.2.2.2',
        expiresAt,
      });
      await repository.save(session1);
      await repository.save(session2);

      await repository.revokeAllForUser(userId);

      const sessions = await repository.findByUserId(userId);
      expect(sessions.every((s) => s.isRevoked())).toBe(true);
    });

    it('should not affect other users sessions', async () => {
      const otherUserId = UniqueEntityID.create();
      const session1 = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo: { ...deviceInfo, userAgent: 'agent1' },
        ipAddress: '1.1.1.1',
        expiresAt,
      });
      const session2 = makeSession({
        userId: otherUserId,
        refreshTokenHash: 'token-hash-2',
        deviceInfo: { ...deviceInfo, userAgent: 'agent2' },
        ipAddress: '2.2.2.2',
        expiresAt,
      });
      await repository.save(session1);
      await repository.save(session2);

      await repository.revokeAllForUser(userId);

      const userSessions = await repository.findByUserId(userId);
      const otherSessions = await repository.findByUserId(otherUserId);

      expect(userSessions.every((s) => s.isRevoked())).toBe(true);
      expect(otherSessions.every((s) => !s.isRevoked())).toBe(true);
    });
  });

  describe('save', () => {
    it('should update an existing session', async () => {
      const session = makeSession({
        userId,
        refreshTokenHash: 'token-hash-1',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      await repository.save(session);

      session.revoke();
      await repository.save(session);

      const found = await repository.findByRefreshTokenHash(session.refreshTokenHash);
      expect(found).not.toBeNull();
      expect(found?.isRevoked()).toBe(true);
    });

    it('should update refresh token hash and find by new hash', async () => {
      const session = makeSession({
        userId,
        refreshTokenHash: 'old-hash',
        deviceInfo,
        ipAddress,
        expiresAt,
      });
      await repository.save(session);

      const newExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      session.rotateRefreshToken('new-hash', newExpiresAt);
      await repository.save(session);

      const foundByOld = await repository.findByRefreshTokenHash('old-hash');
      const foundByNew = await repository.findByRefreshTokenHash('new-hash');

      expect(foundByOld).toBeNull();
      expect(foundByNew).not.toBeNull();
      expect(foundByNew?.refreshTokenHash).toBe('new-hash');
    });
  });
});
