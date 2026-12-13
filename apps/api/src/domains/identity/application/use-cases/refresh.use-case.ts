import { type Either, left, right } from '@/core/either'
import type { RefreshOutput } from '@/domains/identity/application/dtos/refresh.dto'
import type { IdentitySessionRepository } from '@/domains/identity/application/repositories/identity-session.repository'
import {
  type RefreshSessionError,
  type RefreshSessionLookup,
  unavailableSessionError,
} from '@/domains/identity/application/services/refresh-session-lookup'
import type {
  SessionIssuer,
  SessionOutput,
} from '@/domains/identity/application/services/session-issuer'

export class RefreshUseCase {
  constructor(
    private readonly lookup: RefreshSessionLookup,
    private readonly sessions: IdentitySessionRepository,
    private readonly issuer: SessionIssuer
  ) {}

  async execute(
    refreshToken: string | undefined
  ): Promise<Either<RefreshSessionError, SessionOutput<RefreshOutput>>> {
    const resolved = await this.lookup.resolve(refreshToken)
    if (resolved.isLeft()) {
      return left(resolved.value)
    }

    const { session: current, user } = resolved.value
    const { session, accessToken, refresh } = this.issuer.issue(user, {
      deviceInfo: current.deviceInfo,
      ipAddress: current.ipAddress,
    })
    if (!(await this.sessions.rotate(current.id, session))) {
      const unavailable = await this.sessions.findByRefreshTokenHash(current.refreshTokenHash)
      return left(unavailableSessionError(unavailable))
    }

    return right({
      body: { accessToken },
      ...refresh,
    })
  }
}
