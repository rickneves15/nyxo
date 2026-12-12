import type { Session } from '../../enterprise/entities/session.entity';
import type { User } from '../../enterprise/entities/user.entity';
import type { SessionRepositoryInterface } from '../../enterprise/repositories/session.repository.interface';
import type { UserRepositoryInterface } from '../../enterprise/repositories/user.repository.interface';
import { InvalidRefreshTokenError } from '../errors/invalid-refresh-token-error';
import { SessionExpiredError } from '../errors/session-expired-error';
import { SessionRevokedError } from '../errors/session-revoked-error';
import { UserInactiveError } from '../errors/user-inactive-error';
import { failure, type Result, success } from '../result';
import type { DigestRefreshToken } from './session-issuer';

export type RefreshSessionError =
  | InvalidRefreshTokenError
  | SessionRevokedError
  | SessionExpiredError
  | UserInactiveError;

export function unavailableSessionError(session: Session | null) {
  if (session?.isRevoked()) {
    return new SessionRevokedError();
  }
  if (session?.isExpired()) {
    return new SessionExpiredError();
  }
  return new InvalidRefreshTokenError();
}

export class RefreshSessionLookup {
  constructor(
    private readonly sessions: SessionRepositoryInterface,
    private readonly users: UserRepositoryInterface,
    private readonly digestRefreshToken: DigestRefreshToken
  ) {}

  async resolve(
    token: string | undefined
  ): Promise<Result<RefreshSessionError, { session: Session; user: User }>> {
    if (!token) {
      return failure(new InvalidRefreshTokenError());
    }

    const hash = this.digestRefreshToken(token);
    const session = await this.sessions.findValidByRefreshTokenHash(hash);
    if (!session) {
      return failure(unavailableSessionError(await this.sessions.findByRefreshTokenHash(hash)));
    }

    const user = await this.users.findById(session.userId);
    if (!user) {
      return failure(new InvalidRefreshTokenError());
    }
    if (!user.isActive()) {
      return failure(new UserInactiveError());
    }
    return success({ session, user });
  }
}
