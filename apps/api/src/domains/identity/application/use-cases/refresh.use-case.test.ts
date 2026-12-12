import { describe, expect, it } from 'vitest';
import { makeSession } from '@/test/factories/make-session';
import { makeActiveUser } from '@/test/factories/make-user';
import { InMemoryIdentitySessionRepository } from '@/test/repositories/in-memory-identity-session-repository';
import { InMemoryUserRepository } from '@/test/repositories/in-memory-user-repository';
import { TokenPair } from '../../enterprise/value-objects/token-pair.vo';
import {
  InvalidRefreshTokenError,
  SessionExpiredError,
  SessionRevokedError,
  UserInactiveError,
} from '../errors/identity-errors';
import { hashRefreshToken, type IssueTokenPair, SessionIssuer } from '../services/session-issuer';
import { RefreshUseCase } from './refresh.use-case';

const refreshToken = 'current-refresh-token';
const issuePair: IssueTokenPair = ({ sessionId }) =>
  TokenPair.create(`access:${sessionId}`, `refresh:${sessionId}`, 900);

async function setup(issueTokenPair = issuePair, expiresAt?: Date) {
  const users = new InMemoryUserRepository();
  const sessions = new InMemoryIdentitySessionRepository();
  const issuer = new SessionIssuer(issueTokenPair, 7 * 24 * 60 * 60 * 1000);
  const user = await makeActiveUser();
  const current = makeSession({
    userId: user.id,
    refreshTokenHash: hashRefreshToken(refreshToken),
    ...(expiresAt && { expiresAt }),
  });
  await users.save(user);
  await sessions.create(current);
  return { current, sessions, user, refresh: new RefreshUseCase(users, sessions, issuer) };
}

describe('RefreshUseCase', () => {
  it('replaces the session with a new token pair and rejects a replay', async () => {
    const { current, refresh, sessions, user } = await setup();

    const result = await refresh.execute(refreshToken);

    if (!result.ok) throw result.error;
    const [replacement] = await sessions.findValidByUserId(user.id);
    expect(replacement?.id.equals(current.id)).toBe(false);
    expect(result.value).toEqual({
      body: { accessToken: `access:${replacement?.id}` },
      refreshToken: `refresh:${replacement?.id}`,
      refreshExpiresAt: replacement?.expiresAt,
    });
    expect(await sessions.findByRefreshTokenHash(hashRefreshToken(result.value.refreshToken))).toBe(
      replacement
    );
    expect(replacement?.deviceInfo).toEqual(current.deviceInfo);
    expect(replacement?.ipAddress).toBe(current.ipAddress);
    await expect(refresh.execute(refreshToken)).resolves.toEqual({
      ok: false,
      error: expect.any(SessionRevokedError),
    });
  });

  it('allows exactly one exchange when requests arrive with the same token', async () => {
    const { refresh, sessions, user } = await setup();

    const results = await Promise.all([
      refresh.execute(refreshToken),
      refresh.execute(refreshToken),
    ]);

    expect(results.filter((result) => result.ok)).toHaveLength(1);
    expect(results).toContainEqual({ ok: false, error: expect.any(SessionRevokedError) });
    expect(await sessions.findValidByUserId(user.id)).toHaveLength(1);
  });

  it('distinguishes an invalid token from an expired session', async () => {
    const { refresh } = await setup(issuePair, new Date(0));

    await expect(refresh.execute(undefined)).resolves.toEqual({
      ok: false,
      error: expect.any(InvalidRefreshTokenError),
    });
    await expect(refresh.execute('unrecognized')).resolves.toEqual({
      ok: false,
      error: expect.any(InvalidRefreshTokenError),
    });
    await expect(refresh.execute(refreshToken)).resolves.toEqual({
      ok: false,
      error: expect.any(SessionExpiredError),
    });
  });

  it('rejects refresh after the user becomes inactive', async () => {
    const { refresh, user, sessions } = await setup();
    user.suspend();

    await expect(refresh.execute(refreshToken)).resolves.toEqual({
      ok: false,
      error: expect.any(UserInactiveError),
    });
    expect(await sessions.findValidByUserId(user.id)).toHaveLength(1);
  });

  it('leaves the original token usable if issuing the replacement fails', async () => {
    const { current, refresh, sessions, user } = await setup(() => {
      throw new Error('Token issuer unavailable');
    });

    await expect(refresh.execute(refreshToken)).rejects.toThrow('Token issuer unavailable');
    expect(await sessions.findValidByUserId(user.id)).toEqual([current]);
  });
});
