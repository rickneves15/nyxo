import { describe, expect, it } from 'vitest'
import { left, right } from '@/core/either'
import { InvalidCredentialsError } from '@/domains/identity/application/errors/invalid-credentials-error'
import { UserInactiveError } from '@/domains/identity/application/errors/user-inactive-error'
import { SessionIssuer } from '@/domains/identity/application/services/session-issuer'
import { UserType } from '@/domains/identity/enterprise/entities/user.entity'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'
import { TokenPair } from '@/domains/identity/enterprise/value-objects/token-pair.vo'
import { digestRefreshToken } from '@/infra/cryptography/digest-refresh-token'
import { makeActiveUser } from '@/test/factories/make-user'
import { InMemorySessionRepository } from '@/test/repositories/in-memory-session-repository'
import { InMemoryUserRepository } from '@/test/repositories/in-memory-user-repository'
import { LoginUseCase } from './login.use-case'

const email = Email.create('operator@nyxo.local')
const password = 'pilot-password'
const client = {
  deviceInfo: { browser: 'Test Browser', os: 'Test OS', userAgent: 'test-agent' },
  ipAddress: '192.0.2.1',
}

function setup() {
  const users = new InMemoryUserRepository()
  const sessions = new InMemorySessionRepository()
  const issuer = new SessionIssuer(
    ({ sessionId }) => TokenPair.create(`access:${sessionId}`, 'abc', 900),
    digestRefreshToken,
    7 * 24 * 60 * 60 * 1000
  )
  return { users, sessions, login: new LoginUseCase(users, sessions, issuer) }
}

describe('LoginUseCase', () => {
  it('starts a session and returns public identity separately from the cookie token', async () => {
    const { login, sessions, users } = setup()
    const user = await makeActiveUser({
      email,
      passwordHash: await PasswordHash.createFromPlain(password),
      userType: UserType.PLATFORM_ADMIN,
    })
    await users.save(user)

    const result = await login.execute({ email, password }, client)

    const [session] = await sessions.findByUserId(user.id)
    expect(session).toBeDefined()
    expect(session?.refreshTokenHash).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    )
    expect(session).toMatchObject(client)
    expect(result).toEqual(
      right({
        body: {
          accessToken: `access:${session?.id}`,
          user: {
            id: user.id.toString(),
            email: 'operator@nyxo.local',
            userType: 'platform_admin',
          },
        },
        refreshToken: 'abc',
        refreshExpiresAt: session?.expiresAt,
      })
    )
  })

  it('returns the same error for an unknown email and an incorrect password', async () => {
    const { login, sessions, users } = setup()
    const user = await makeActiveUser({
      email,
      passwordHash: await PasswordHash.createFromPlain(password),
    })
    await users.save(user)

    const wrongPassword = await login.execute({ email, password: 'incorrect' }, client)
    const unknownEmail = await login.execute(
      { email: Email.create('missing@nyxo.local'), password },
      client
    )

    const invalidCredentials = left(expect.any(InvalidCredentialsError))
    expect(wrongPassword).toEqual(invalidCredentials)
    expect(unknownEmail).toEqual(invalidCredentials)
    expect(await sessions.findByUserId(user.id)).toEqual([])
  })

  it('rejects correct credentials for an inactive user without starting a session', async () => {
    const { login, sessions, users } = setup()
    const user = await makeActiveUser({
      email,
      passwordHash: await PasswordHash.createFromPlain(password),
    })
    user.suspend()
    await users.save(user)

    const result = await login.execute({ email, password }, client)

    expect(result).toEqual(left(expect.any(UserInactiveError)))
    expect(await sessions.findByUserId(user.id)).toEqual([])
  })

  it('rejects a password that exceeds bcrypt’s byte limit', async () => {
    const { login, sessions, users } = setup()
    const passwordAtLimit = 'é'.repeat(36)
    const user = await makeActiveUser({
      email,
      passwordHash: await PasswordHash.createFromPlain(passwordAtLimit),
    })
    await users.save(user)

    await expect(
      login.execute({ email, password: `${passwordAtLimit}!` }, client)
    ).resolves.toEqual(left(expect.any(InvalidCredentialsError)))
    expect(await sessions.findByUserId(user.id)).toEqual([])
    expect((await login.execute({ email, password: passwordAtLimit }, client)).isRight()).toBe(true)
  })
})
