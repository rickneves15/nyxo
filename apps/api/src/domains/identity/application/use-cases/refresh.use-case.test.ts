import { describe, expect, it } from 'vitest'
import { left } from '@/core/either'
import { InvalidRefreshTokenError } from '@/domains/identity/application/errors/invalid-refresh-token-error'
import { SessionExpiredError } from '@/domains/identity/application/errors/session-expired-error'
import { SessionRevokedError } from '@/domains/identity/application/errors/session-revoked-error'
import { UserInactiveError } from '@/domains/identity/application/errors/user-inactive-error'
import { SessionRevokedPublisher } from '@/domains/identity/application/events/session-revoked.publisher'
import { RefreshSessionLookup } from '@/domains/identity/application/services/refresh-session-lookup'
import {
  type IssueTokenPair,
  SessionIssuer,
} from '@/domains/identity/application/services/session-issuer'
import { TokenPair } from '@/domains/identity/enterprise/value-objects/token-pair.vo'
import { digestRefreshToken } from '@/infra/cryptography/digest-refresh-token'
import { makeSession } from '@/test/factories/make-session'
import { makeActiveUser } from '@/test/factories/make-user'
import { InMemoryIdentitySessionRepository } from '@/test/repositories/in-memory-identity-session-repository'
import { InMemoryUserRepository } from '@/test/repositories/in-memory-user-repository'
import { RefreshUseCase } from './refresh.use-case'
import { RevokeSessionUseCase } from './revoke-session.use-case'

const refreshToken = 'current-refresh-token'
const issuePair: IssueTokenPair = ({ sessionId }) =>
  TokenPair.create(`access:${sessionId}`, `refresh:${sessionId}`, 900)

async function setup(
  issueTokenPair = issuePair,
  expiresAt?: Date,
  sessions = new InMemoryIdentitySessionRepository()
) {
  const users = new InMemoryUserRepository()
  const issuer = new SessionIssuer(issueTokenPair, digestRefreshToken, 7 * 24 * 60 * 60 * 1000)
  const user = await makeActiveUser()
  const current = makeSession({
    userId: user.id,
    refreshTokenHash: digestRefreshToken(refreshToken),
    ...(expiresAt && { expiresAt }),
  })
  await users.save(user)
  await sessions.create(current)
  const lookup = new RefreshSessionLookup(sessions, users, digestRefreshToken)
  return { current, sessions, user, refresh: new RefreshUseCase(lookup, sessions, issuer) }
}

describe('RefreshUseCase', () => {
  it('replaces the session with a new token pair and rejects a replay', async () => {
    const { current, refresh, sessions, user } = await setup()

    const result = await refresh.execute(refreshToken)

    if (result.isLeft()) throw result.value
    const [replacement] = await sessions.findValidByUserId(user.id)
    expect(replacement?.id.equals(current.id)).toBe(false)
    expect(result.value).toEqual({
      body: { accessToken: `access:${replacement?.id}` },
      refreshToken: `refresh:${replacement?.id}`,
      refreshExpiresAt: replacement?.expiresAt,
    })
    expect(
      await sessions.findByRefreshTokenHash(digestRefreshToken(result.value.refreshToken))
    ).toBe(replacement)
    expect(replacement?.deviceInfo).toEqual(current.deviceInfo)
    expect(replacement?.ipAddress).toBe(current.ipAddress)
    await expect(refresh.execute(refreshToken)).resolves.toEqual(
      left(expect.any(SessionRevokedError))
    )
  })

  it('allows exactly one exchange when requests arrive with the same token', async () => {
    const { refresh, sessions, user } = await setup()

    const results = await Promise.all([
      refresh.execute(refreshToken),
      refresh.execute(refreshToken),
    ])

    expect(results.filter((result) => result.isRight())).toHaveLength(1)
    expect(results).toContainEqual(left(expect.any(SessionRevokedError)))
    expect(await sessions.findValidByUserId(user.id)).toHaveLength(1)
  })

  it('cannot create a replacement after a concurrent revoke-all wins the write', async () => {
    const repository = new (class extends InMemoryIdentitySessionRepository {
      beforeRotate?: () => Promise<void>

      override async rotate(...args: Parameters<InMemoryIdentitySessionRepository['rotate']>) {
        await this.beforeRotate?.()
        return super.rotate(...args)
      }
    })()
    const { current, refresh, sessions, user } = await setup(issuePair, undefined, repository)
    const revokeSession = new RevokeSessionUseCase(sessions, new SessionRevokedPublisher(() => {}))
    repository.beforeRotate = async () => {
      await revokeSession.execute({ sessionId: null }, { sessionId: current.id, userId: user.id })
    }

    await expect(refresh.execute(refreshToken)).resolves.toEqual(
      left(expect.any(SessionRevokedError))
    )
    expect(await sessions.findValidByUserId(user.id)).toEqual([])
  })

  it('distinguishes an invalid token from an expired session', async () => {
    const { refresh } = await setup(issuePair, new Date(0))

    await expect(refresh.execute(undefined)).resolves.toEqual(
      left(expect.any(InvalidRefreshTokenError))
    )
    await expect(refresh.execute('unrecognized')).resolves.toEqual(
      left(expect.any(InvalidRefreshTokenError))
    )
    await expect(refresh.execute(refreshToken)).resolves.toEqual(
      left(expect.any(SessionExpiredError))
    )
  })

  it('rejects refresh after the user becomes inactive', async () => {
    const { refresh, user, sessions } = await setup()
    user.suspend()

    await expect(refresh.execute(refreshToken)).resolves.toEqual(
      left(expect.any(UserInactiveError))
    )
    expect(await sessions.findValidByUserId(user.id)).toHaveLength(1)
  })

  it('leaves the original token usable if issuing the replacement fails', async () => {
    const { current, refresh, sessions, user } = await setup(() => {
      throw new Error('Token issuer unavailable')
    })

    await expect(refresh.execute(refreshToken)).rejects.toThrow('Token issuer unavailable')
    expect(await sessions.findValidByUserId(user.id)).toEqual([current])
  })
})
