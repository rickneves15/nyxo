import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id';
import { UserType } from '@/domains/identity/enterprise/entities/user.entity';
import {
  issueTokenPair,
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from './jwt';

const claims = { sub: 'operator', sessionId: 'session' };
const accessClaims = {
  ...claims,
  email: 'operator@example.test',
  userType: UserType.PLATFORM_ADMIN,
};

beforeEach(() => {
  vi.stubEnv('JWT_ACCESS_SECRET', 'access-key-for-local-tests-only-1234');
  vi.stubEnv('JWT_REFRESH_SECRET', 'refresh-key-for-local-tests-only-1234');
  vi.stubEnv('JWT_AUDIENCE', undefined);
  vi.stubEnv('JWT_ISSUER', undefined);
  vi.stubEnv('ACCESS_TOKEN_TTL', undefined);
  vi.stubEnv('REFRESH_TOKEN_TTL', undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('JWT helpers', () => {
  it('signs and verifies both tokens with the documented defaults', () => {
    const access = verifyAccessToken(signAccessToken(accessClaims));
    const refresh = verifyRefreshToken(signRefreshToken(claims));

    expect(access).toMatchObject(accessClaims);
    expect(access.exp - access.iat).toBe(15 * 60);
    expect(refresh).toMatchObject(claims);
    expect(refresh.exp - refresh.iat).toBe(7 * 24 * 60 * 60);
  });

  it('consistently applies configured audience and issuer', () => {
    vi.stubEnv('JWT_AUDIENCE', 'pilot');
    vi.stubEnv('JWT_ISSUER', 'nyxo');

    expect(verifyAccessToken(signAccessToken(accessClaims))).toMatchObject({
      aud: 'pilot',
      iss: 'nyxo',
    });
    expect(verifyRefreshToken(signRefreshToken(claims))).toMatchObject({
      aud: 'pilot',
      iss: 'nyxo',
    });
  });

  it('rejects a token after its issued lifetime', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-12T12:00:00Z'));
    const token = signAccessToken(accessClaims);

    vi.setSystemTime(new Date('2026-12-12T12:15:00Z'));

    expect(() => verifyAccessToken(token)).toThrow('Access token expired');
  });

  it('binds both tokens to the session and uses its expiration for the refresh token', () => {
    vi.useFakeTimers();
    const now = new Date('2026-12-12T12:00:00Z');
    vi.setSystemTime(now);
    vi.stubEnv('ACCESS_TOKEN_TTL', '10m');
    const sessionId = UniqueEntityID.create();
    const refreshExpiresAt = new Date('2026-12-13T12:00:00Z');

    const pair = issueTokenPair({ ...accessClaims, sessionId, refreshExpiresAt });
    const replacement = issueTokenPair({
      ...accessClaims,
      sessionId: UniqueEntityID.create(),
      refreshExpiresAt,
    });
    const refresh = verifyRefreshToken(pair.refreshToken);

    expect(pair.expiresIn).toBe(10 * 60);
    expect(verifyAccessToken(pair.accessToken).sessionId).toBe(sessionId.value);
    expect(refresh.sessionId).toBe(sessionId.value);
    expect(refresh.exp).toBe(refreshExpiresAt.getTime() / 1000);
    expect(replacement.refreshToken).not.toBe(pair.refreshToken);
  });
});
