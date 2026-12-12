import { describe, expect, it } from 'vitest';
import { makeSession } from '@/test/factories/make-session';
import { makeActiveUser } from '@/test/factories/make-user';
import { InMemorySessionRepository } from '@/test/repositories/in-memory-session-repository';
import { InMemoryUserRepository } from '@/test/repositories/in-memory-user-repository';
import { Session } from '../../enterprise/entities/session.entity';
import { SessionRevokedError } from '../errors/identity-errors';
import { hashRefreshToken } from '../services/session-issuer';
import { GetMeUseCase } from './get-me.use-case';

const token = 'existing-refresh-token';

async function setup() {
  const users = new InMemoryUserRepository();
  const sessions = new InMemorySessionRepository();
  const user = await makeActiveUser();
  const original = makeSession({ userId: user.id, refreshTokenHash: hashRefreshToken(token) });
  const session = Session.reconstitute({
    id: original.id,
    userId: original.userId,
    refreshTokenHash: original.refreshTokenHash,
    deviceInfo: original.deviceInfo,
    ipAddress: original.ipAddress,
    expiresAt: original.expiresAt,
    createdAt: original.createdAt,
    lastSeenAt: new Date(0),
    revokedAt: null,
  });
  await users.save(user);
  await sessions.create(session);
  return { getMe: new GetMeUseCase(users, sessions), users, sessions, user, session };
}

describe('GetMeUseCase', () => {
  it('returns public identity from the refresh token without updating the session', async () => {
    const { getMe, sessions, user, session } = await setup();

    await expect(getMe.execute(token)).resolves.toEqual({
      ok: true,
      value: { id: user.id.toString(), email: user.email.value, userType: user.userType },
    });
    expect(await sessions.findByUserId(user.id)).toEqual([session]);
    expect(await sessions.findValidByRefreshTokenHash(hashRefreshToken(token))).toBe(session);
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
});
