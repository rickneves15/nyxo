import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { Pool } from 'pg'
import { afterAll, beforeAll, describe, expect, it, onTestFinished, vi } from 'vitest'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'

const databaseUrl = process.env.IDENTITY_TEST_DATABASE_URL

describe.skipIf(!databaseUrl)('S1 Identity HTTP', () => {
  const userId = UniqueEntityID.create().value
  const user = {
    id: userId,
    email: `ops/${userId}@example.test`,
    userType: 'platform_admin',
  }
  const password = 'fixture operator password'
  let app: NestFastifyApplication
  let pool: Pool

  beforeAll(async () => {
    vi.stubEnv('DATABASE_URL', databaseUrl)
    vi.stubEnv('APP_URL', 'http://localhost:3000')
    vi.stubEnv('JWT_ACCESS_SECRET', 'fixture access secret for S1 HTTP tests')
    vi.stubEnv('JWT_REFRESH_SECRET', 'fixture refresh secret for S1 HTTP tests')
    vi.stubEnv('REFRESH_COOKIE_NAME', undefined)
    vi.stubEnv('REFRESH_TOKEN_TTL', '24h')
    vi.stubEnv('ACCESS_TOKEN_TTL', '15m')
    vi.stubEnv('JWT_ISSUER', undefined)
    vi.stubEnv('JWT_AUDIENCE', undefined)

    pool = new Pool({ connectionString: databaseUrl })
    const hash = await PasswordHash.createFromPlain(password)
    await pool.query(
      `INSERT INTO users (id, email, password_hash, user_type, status)
       VALUES ($1, $2, $3, $4, 'active')`,
      [user.id, user.email, hash.value, user.userType]
    )

    const { createApp } = await import('@/infra/app.js')
    app = await createApp({ logger: false, abortOnError: false })
    await app.init()
  })

  afterAll(async () => {
    try {
      await app?.close()
      await pool?.query('DELETE FROM users WHERE id = $1', [user.id])
    } finally {
      await pool?.end()
      vi.unstubAllEnvs()
    }
  })

  function login() {
    return app.inject({
      method: 'POST',
      url: '/v1/auth/login',
      payload: { email: ` ${user.email.toUpperCase()} `, password },
    })
  }

  it('signs in with credentials and sends refresh credentials only in a secure cookie', async () => {
    const response = await login()

    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ accessToken: expect.any(String), user })
    expect(response.cookies).toEqual([
      expect.objectContaining({
        name: 'refresh_token',
        value: expect.any(String),
        path: '/v1/auth',
        httpOnly: true,
        secure: true,
        sameSite: 'Lax',
      }),
    ])
    expect(response.cookies[0]?.maxAge).toBeGreaterThanOrEqual(86_399)
    expect(response.cookies[0]?.maxAge).toBeLessThanOrEqual(86_400)
  })

  it('supports repeated SSR session checks using only the refresh cookie', async () => {
    const response = await login()
    const cookie = `refresh_token=${response.cookies[0]?.value}`
    const checkSession = () => app.inject({ url: '/v1/auth/me', headers: { cookie } })

    for (const result of [await checkSession(), await checkSession()]) {
      expect(result.statusCode).toBe(200)
      expect(result.json()).toEqual(user)
      expect(result.headers['set-cookie']).toBeUndefined()
      expect(result.headers['cache-control']).toBe('no-store')
    }
    expect((await app.inject({ url: '/v1/auth/me' })).statusCode).toBe(401)
  })

  it('rotates both tokens and signs out of the replacement session', async () => {
    const signedIn = await login()
    const cookie = `refresh_token=${signedIn.cookies[0]?.value}`
    const rotate = () =>
      app.inject({ method: 'POST', url: '/v1/auth/refresh', headers: { cookie } })

    expect((await app.inject({ url: '/v1/auth/me', headers: { cookie } })).json()).toEqual(user)
    const refreshed = await rotate()
    expect(refreshed.statusCode).toBe(200)
    expect(refreshed.json()).toEqual({ accessToken: expect.any(String) })
    expect(refreshed.json().accessToken).not.toBe(signedIn.json().accessToken)

    const replacement = refreshed.cookies[0]
    expect(replacement?.name).toBe('refresh_token')
    expect(replacement?.value).not.toBe(signedIn.cookies[0]?.value)
    expect((await rotate()).statusCode).toBe(401)
    const replacementCookie = `refresh_token=${replacement?.value}`
    const me = () => app.inject({ url: '/v1/auth/me', headers: { cookie: replacementCookie } })
    const logout = (accessToken: string) =>
      app.inject({
        method: 'POST',
        url: '/v1/auth/logout',
        headers: { authorization: `Bearer ${accessToken}`, cookie: replacementCookie },
      })

    expect((await me()).json()).toEqual(user)
    expect((await logout(signedIn.json().accessToken)).statusCode).toBe(401)

    const signedOut = await logout(refreshed.json().accessToken)
    expect(signedOut.statusCode).toBe(204)
    expect(signedOut.body).toBe('')
    expect(signedOut.cookies).toEqual([
      expect.objectContaining({ name: 'refresh_token', value: '', maxAge: 0, path: '/v1/auth' }),
    ])
    expect((await me()).statusCode).toBe(401)
  })

  it('revokes all of the signed-in user’s sessions and clears the refresh cookie', async () => {
    const first = await login()
    const second = await login()
    const revokeAll = (accessToken: string) =>
      app.inject({
        method: 'POST',
        url: '/v1/auth/revoke-all',
        headers: { authorization: `Bearer ${accessToken}` },
      })

    const revoked = await revokeAll(first.json().accessToken)
    expect(revoked.statusCode).toBe(204)
    expect(revoked.body).toBe('')
    expect(revoked.cookies).toEqual([
      expect.objectContaining({ name: 'refresh_token', value: '', maxAge: 0, path: '/v1/auth' }),
    ])
    expect((await revokeAll(second.json().accessToken)).statusCode).toBe(401)
    for (const session of [first, second]) {
      const me = await app.inject({
        url: '/v1/auth/me',
        headers: { cookie: `refresh_token=${session.cookies[0]?.value}` },
      })
      expect(me.statusCode).toBe(401)
    }
  })

  it.each([
    { payload: { email: 'not-an-email', password }, status: 400 },
    { payload: { email: 'ops@example-.test', password }, status: 400 },
    { payload: { email: user.email, password: 42 }, status: 400 },
    { payload: { email: user.email, password: 'wrong password' }, status: 401 },
  ])(
    'rejects unsuccessful logins with status $status and no cookie',
    async ({ payload, status }) => {
      const result = await app.inject({ method: 'POST', url: '/v1/auth/login', payload })
      expect(result.statusCode).toBe(status)
      expect(result.json()).toEqual({
        statusCode: status,
        error: status === 400 ? 'Bad Request' : 'Unauthorized',
        message: expect.any(String),
      })
      expect(result.headers['set-cookie']).toBeUndefined()
    }
  )

  it.each(['{', ''])('returns the login error contract for raw JSON %j', async (payload) => {
    const result = await app.inject({
      method: 'POST',
      url: '/v1/auth/login',
      headers: { 'content-type': 'application/json' },
      payload,
    })

    expect(result.statusCode).toBe(400)
    expect(result.json()).toEqual({
      statusCode: 400,
      error: 'Bad Request',
      message: expect.any(String),
    })
    expect(result.headers['set-cookie']).toBeUndefined()
  })

  it.each(['Basic dGVzdA==', 'Bearer invalid-token', undefined])(
    'rejects a protected request with authorization %s',
    async (authorization) => {
      const result = await app.inject({
        method: 'POST',
        url: '/v1/auth/logout',
        headers: authorization ? { authorization } : {},
      })
      expect(result.statusCode).toBe(401)
    }
  )

  it('rejects an expired access token while its refresh session is still valid', async () => {
    const response = await login()
    vi.setSystemTime(new Date(Date.now() + 16 * 60 * 1000))
    onTestFinished(() => {
      vi.useRealTimers()
    })
    const logout = await app.inject({
      method: 'POST',
      url: '/v1/auth/logout',
      headers: { authorization: `Bearer ${response.json().accessToken}` },
    })

    expect(logout.statusCode).toBe(401)
    const me = await app.inject({
      url: '/v1/auth/me',
      headers: { cookie: `refresh_token=${response.cookies[0]?.value}` },
    })
    expect(me.statusCode).toBe(200)
  })
})
