import { UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeSession } from '@/test/factories/make-session';
import { makeActiveUser } from '@/test/factories/make-user';
import { InMemorySessionRepository } from '@/test/repositories/in-memory-session-repository';
import { InMemoryUserRepository } from '@/test/repositories/in-memory-user-repository';
import { signAccessToken } from '../cryptography/jwt';
import { AuthGuard } from './auth.guard';

class ProtectedController {
  route() {}
}

describe('AuthGuard', () => {
  let sessions: InMemorySessionRepository;
  let users: InMemoryUserRepository;
  let guard: AuthGuard;

  beforeEach(() => {
    vi.stubEnv('JWT_ACCESS_SECRET', 'fixture access secret for AuthGuard');
    vi.stubEnv('JWT_REFRESH_SECRET', 'fixture refresh secret for AuthGuard');
    vi.stubEnv('ACCESS_TOKEN_TTL', '15m');
    sessions = new InMemorySessionRepository();
    users = new InMemoryUserRepository();
    guard = new AuthGuard(new Reflector(), sessions, users);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  async function signedIn() {
    const user = await makeActiveUser();
    const session = makeSession({ userId: user.id });
    await users.save(user);
    await sessions.create(session);
    const token = signAccessToken({
      sub: user.id.value,
      sessionId: session.id.value,
      email: user.email.value,
      userType: user.userType,
    });
    return { user, session, token };
  }

  function authenticatedRequest(token: string) {
    const request = { headers: { authorization: `Bearer ${token}` } };
    const context = new ExecutionContextHost(
      [request],
      ProtectedController,
      ProtectedController.prototype.route
    );
    return { request, result: guard.canActivate(context) };
  }

  it('attaches the stored user and session to an authenticated request', async () => {
    const { user, session, token } = await signedIn();
    const { request, result } = authenticatedRequest(token);
    await expect(result).resolves.toBe(true);
    expect(request).toMatchObject({ user, sessionId: session.id });
  });

  it('rejects an invalid JWT', async () => {
    await expect(authenticatedRequest('invalid-token').result).rejects.toBeInstanceOf(
      UnauthorizedException
    );
  });

  it('rejects an expired JWT', async () => {
    const { token } = await signedIn();
    vi.setSystemTime(new Date(Date.now() + 16 * 60 * 1000));
    await expect(authenticatedRequest(token).result).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a JWT from a revoked session', async () => {
    const { session, token } = await signedIn();
    await sessions.revoke(session.id);
    await expect(authenticatedRequest(token).result).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
