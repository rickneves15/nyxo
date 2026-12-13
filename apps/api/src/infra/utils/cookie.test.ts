import fastifyCookie from '@fastify/cookie';
import Fastify from 'fastify';
import { expect, it, onTestFinished, vi } from 'vitest';

it('sets, reads, and clears the secure refresh cookie on the auth path', async () => {
  vi.stubEnv('REFRESH_COOKIE_NAME', undefined);
  onTestFinished(() => {
    vi.unstubAllEnvs();
  });
  const { clearRefreshCookie, getRefreshCookie, setRefreshCookie } = await import('./cookie.js');
  const app = Fastify();
  onTestFinished(() => app.close());
  await app.register(fastifyCookie);
  app.post('/v1/auth/login', (_request, reply) => {
    setRefreshCookie(reply, 'fixture', 60);
    return reply.code(204).send();
  });
  app.get('/v1/auth/me', (request) => ({
    hasRefreshCookie: getRefreshCookie(request) === 'fixture',
  }));
  app.post('/v1/auth/logout', (_request, reply) => {
    clearRefreshCookie(reply);
    return reply.code(204).send();
  });

  const login = await app.inject({ method: 'POST', url: '/v1/auth/login' });
  const cookie = String(login.headers['set-cookie']).split('; ');
  expect(cookie).toEqual(
    expect.arrayContaining([
      'refresh_token=fixture',
      'Max-Age=60',
      'Path=/v1/auth',
      'HttpOnly',
      'Secure',
      'SameSite=Lax',
    ])
  );
  const me = await app.inject({
    url: '/v1/auth/me',
    headers: { cookie: 'refresh_token=fixture' },
  });
  expect(me.json()).toEqual({ hasRefreshCookie: true });

  const logout = await app.inject({ method: 'POST', url: '/v1/auth/logout' });
  expect(String(logout.headers['set-cookie']).split('; ')).toEqual(
    expect.arrayContaining(['refresh_token=', 'Max-Age=0', 'Path=/v1/auth'])
  );
});
