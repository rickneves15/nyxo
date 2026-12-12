import type { UserRepositoryInterface } from '../../enterprise/repositories/user.repository.interface';
import type { RefreshOutput } from '../dtos/refresh.dto';
import type { IdentitySessionRepository } from '../ports/identity-session.repository';
import { failure, type Result, success } from '../result';
import {
  type RefreshSessionError,
  resolveRefreshSession,
  unavailableSessionError,
} from '../services/resolve-refresh-session';
import type { SessionIssuer, SessionOutput } from '../services/session-issuer';

export class RefreshUseCase {
  constructor(
    private readonly users: UserRepositoryInterface,
    private readonly sessions: IdentitySessionRepository,
    private readonly issuer: SessionIssuer
  ) {}

  async execute(
    refreshToken: string | undefined
  ): Promise<Result<RefreshSessionError, SessionOutput<RefreshOutput>>> {
    const resolved = await resolveRefreshSession(refreshToken, this.sessions, this.users);
    if (!resolved.ok) {
      return resolved;
    }

    const { session: current, user } = resolved.value;
    const { session, tokens } = this.issuer.issue(user, {
      deviceInfo: current.deviceInfo,
      ipAddress: current.ipAddress,
    });
    if (!(await this.sessions.rotate(current.id, session))) {
      const unavailable = await this.sessions.findByRefreshTokenHash(current.refreshTokenHash);
      return failure(unavailableSessionError(unavailable));
    }

    return success({
      body: { accessToken: tokens.accessToken },
      refreshToken: tokens.refreshToken,
      refreshExpiresAt: session.expiresAt,
    });
  }
}
