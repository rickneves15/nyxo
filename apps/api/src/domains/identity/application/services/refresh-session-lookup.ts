import { type Either, left, right } from '@/core/either'
import { InvalidRefreshTokenError } from '@/domains/identity/application/errors/invalid-refresh-token-error'
import { SessionExpiredError } from '@/domains/identity/application/errors/session-expired-error'
import { SessionRevokedError } from '@/domains/identity/application/errors/session-revoked-error'
import { UserInactiveError } from '@/domains/identity/application/errors/user-inactive-error'
import type { Session } from '@/domains/identity/enterprise/entities/session.entity'
import type { User } from '@/domains/identity/enterprise/entities/user.entity'
import type { SessionRepositoryInterface } from '@/domains/identity/enterprise/repositories/session.repository.interface'
import type { UserRepositoryInterface } from '@/domains/identity/enterprise/repositories/user.repository.interface'
import type { DigestRefreshToken } from './session-issuer'

export type RefreshSessionError =
  | InvalidRefreshTokenError
  | SessionRevokedError
  | SessionExpiredError
  | UserInactiveError

export function unavailableSessionError(session: Session | null) {
  if (session?.isRevoked()) {
    return new SessionRevokedError()
  }
  if (session?.isExpired()) {
    return new SessionExpiredError()
  }
  return new InvalidRefreshTokenError()
}

export class RefreshSessionLookup {
  constructor(
    private readonly sessions: SessionRepositoryInterface,
    private readonly users: UserRepositoryInterface,
    private readonly digestRefreshToken: DigestRefreshToken
  ) {}

  async resolve(
    token: string | undefined
  ): Promise<Either<RefreshSessionError, { session: Session; user: User }>> {
    if (!token) {
      return left(new InvalidRefreshTokenError())
    }

    const hash = this.digestRefreshToken(token)
    const session = await this.sessions.findValidByRefreshTokenHash(hash)
    if (!session) {
      return left(unavailableSessionError(await this.sessions.findByRefreshTokenHash(hash)))
    }

    const user = await this.users.findById(session.userId)
    if (!user) {
      return left(new InvalidRefreshTokenError())
    }
    if (!user.isActive()) {
      return left(new UserInactiveError())
    }
    return right({ session, user })
  }
}
