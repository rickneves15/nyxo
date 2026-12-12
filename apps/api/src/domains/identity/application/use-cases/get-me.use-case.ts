import type { SessionRepositoryInterface } from '../../enterprise/repositories/session.repository.interface';
import type { UserRepositoryInterface } from '../../enterprise/repositories/user.repository.interface';
import { toUserPublic, type UserPublic } from '../dtos/user-public.dto';
import { type Result, success } from '../result';
import {
  type RefreshSessionError,
  resolveRefreshSession,
} from '../services/resolve-refresh-session';

export class GetMeUseCase {
  constructor(
    private readonly users: UserRepositoryInterface,
    private readonly sessions: SessionRepositoryInterface
  ) {}

  async execute(
    refreshToken: string | undefined
  ): Promise<Result<RefreshSessionError, UserPublic>> {
    const resolved = await resolveRefreshSession(refreshToken, this.sessions, this.users);
    if (!resolved.ok) {
      return resolved;
    }
    return success(toUserPublic(resolved.value.user));
  }
}
