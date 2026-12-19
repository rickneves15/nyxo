import fastifyCookie from '@fastify/cookie'
import type { FastifyPluginAsync } from 'fastify'
import Fastify from 'fastify'
import { expect, it, onTestFinished, vi } from 'vitest'

it('sets, reads, and clears a __Secure- refresh cookie on the auth path', async () => {
  const cookieName = '__Secure-refresh_token'
  vi.stubEnv('REFRESH_COOKIE_NAME', cookieName)
  onTestFinished(() => {
    vi.unstubAllEnvs()
  })
  const { clearRefreshCookie, getRefreshCookie, setRefreshCookie } = await import(
    './refresh-cookie.js'
  )
  const app = Fastify()
  onTestFinished(() => app.close())
  await app.register(fastifyCookie as unknown as FastifyPluginAsync)
  app.post('/v1/auth/login', (_request, reply) => {
    setRefreshCookie(reply, 'fixture', new Date(Date.now() + 60_000))
    return reply.code(204).send()
  })
  app.get('/v1/auth/me', (request) => ({
    hasRefreshCookie: getRefreshCookie(request) === 'fixture',
  }))
  app.post('/v1/auth/logout', (_request, reply) => {
    clearRefreshCookie(reply)
    return reply.code(204).send()
  })

  const login = await app.inject({ method: 'POST', url: '/v1/auth/login' })
  const cookie = String(login.headers['set-cookie']).split('; ')
  expect(cookie).toEqual(
    expect.arrayContaining([
      `${cookieName}=fixture`,
      'Max-Age=60',
      'Path=/v1/auth',
      'HttpOnly',
      'Secure',
      'SameSite=Lax',
    ])
  )
  const me = await app.inject({
    url: '/v1/auth/me',
    headers: { cookie: `${cookieName}=fixture` },
  })
  expect(me.json()).toEqual({ hasRefreshCookie: true })

  const logout = await app.inject({ method: 'POST', url: '/v1/auth/logout' })
  expect(String(logout.headers['set-cookie']).split('; ')).toEqual(
    expect.arrayContaining([`${cookieName}=`, 'Max-Age=0', 'Path=/v1/auth', 'Secure'])
  )
})
