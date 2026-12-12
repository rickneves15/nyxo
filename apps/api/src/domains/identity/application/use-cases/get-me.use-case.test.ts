import { describe, expect, it } from 'vitest';
import { digestRefreshToken } from '@/test/digest-refresh-token';
import { makeSession } from '@/test/factories/make-session';
import { makeActiveUser } from '@/test/factories/make-user';
import { InMemorySessionRepository } from '@/test/repositories/in-memory-session-repository';
import { InMemoryUserRepository } from '@/test/repositories/in-memory-user-repository';
import { Session } from '../../enterprise/entities/session.entity';
import { InvalidRefreshTokenError } from '../errors/invalid-refresh-token-error';
import { SessionExpiredError } from '../errors/session-expired-error';
import { SessionRevokedError } from '../errors/session-revoked-error';
import { UserInactiveError } from '../errors/user-inactive-error';
import { RefreshSessionLookup } from '../services/refresh-session-lookup';
import { GetMeUseCase } from './get-me.use-case';

const token = 'existing-refresh-token';

async function setup(expiresAt?: Date) {
  const users = new InMemoryUserRepository();
  const sessions = new InMemorySessionRepository();
  const user = await makeActiveUser();
  const original = makeSession({ userId: user.id, refreshTokenHash: digestRefreshToken(token) });
  const session = Session.reconstitute({
    id: original.id,
    userId: original.userId,
    refreshTokenHash: original.refreshTokenHash,
    deviceInfo: original.deviceInfo,
    ipAddress: original.ipAddress,
    expiresAt: expiresAt ?? original.expiresAt,
    createdAt: original.createdAt,
    lastSeenAt: new Date(0),
    revokedAt: null,
  });
  await users.save(user);
  await sessions.create(session);
  const lookup = new RefreshSessionLookup(sessions, users, digestRefreshToken);
  return { getMe: new GetMeUseCase(lookup), sessions, user, session };
}

describe('GetMeUseCase', () => {
  it('returns public identity from the refresh token without updating the session', async () => {
    const { getMe, sessions, user, session } = await setup();

    await expect(getMe.execute(token)).resolves.toEqual({
      ok: true,
      value: { id: user.id.toString(), email: user.email.value, userType: user.userType },
    });
    expect(await sessions.findByUserId(user.id)).toEqual([session]);
    expect(await sessions.findValidByRefreshTokenHash(digestRefreshToken(token))).toBe(session);
    expect(session.lastSeenAt).toEqual(new Date(0));
  });

  it('does not identify a user from a revoked session', async () => {
    const { getMe, sessions, session } = await setup();
    await sessions.revoke(session.id);

    await expect(getMe.execute(token)).resolves.toEqual({
      ok: false,
      error: expect.any(SessionRevokedError),
    });
  });

  it('distinguishes an unknown token from an expired session', async () => {
    const { getMe } = await setup(new Date(0));

    await expect(getMe.execute('unrecognized')).resolves.toEqual({
      ok: false,
      error: expect.any(InvalidRefreshTokenError),
    });
    await expect(getMe.execute(token)).resolves.toEqual({
      ok: false,
      error: expect.any(SessionExpiredError),
    });
  });

  it('does not identify an inactive user from a valid session', async () => {
    const { getMe, user } = await setup();
    user.suspend();

    await expect(getMe.execute(token)).resolves.toEqual({
      ok: false,
      error: expect.any(UserInactiveError),
    });
  });
});
