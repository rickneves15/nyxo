import type { Session } from '../../enterprise/entities/session.entity';
import { type User, UserStatus } from '../../enterprise/entities/user.entity';
import type { SessionRepositoryInterface } from '../../enterprise/repositories/session.repository.interface';
import type { UserRepositoryInterface } from '../../enterprise/repositories/user.repository.interface';
import {
  InvalidRefreshTokenError,
  SessionExpiredError,
  SessionRevokedError,
  UserInactiveError,
} from '../errors/identity-errors';
import { failure, type Result, success } from '../result';
import { hashRefreshToken } from './session-issuer';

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

export async function resolveRefreshSession(
  token: string | undefined,
  sessions: SessionRepositoryInterface,
  users: UserRepositoryInterface
): Promise<Result<RefreshSessionError, { session: Session; user: User }>> {
  if (!token) {
    return failure(new InvalidRefreshTokenError());
  }

  const hash = hashRefreshToken(token);
  const session = await sessions.findValidByRefreshTokenHash(hash);
  if (!session) {
    return failure(unavailableSessionError(await sessions.findByRefreshTokenHash(hash)));
  }

  const user = await users.findById(session.userId);
  if (!user) {
    return failure(new InvalidRefreshTokenError());
  }
  if (user.status !== UserStatus.ACTIVE) {
    return failure(new UserInactiveError());
  }
  return success({ session, user });
}
