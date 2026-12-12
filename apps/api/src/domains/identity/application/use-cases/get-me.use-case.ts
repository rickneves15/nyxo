import { toUserPublic, type UserPublic } from '../dtos/user-public.dto';
import { type Result, success } from '../result';
import type { RefreshSessionError, RefreshSessionLookup } from '../services/refresh-session-lookup';

export class GetMeUseCase {
  constructor(private readonly lookup: RefreshSessionLookup) {}

  async execute(
    refreshToken: string | undefined
  ): Promise<Result<RefreshSessionError, UserPublic>> {
    const resolved = await this.lookup.resolve(refreshToken);
    if (!resolved.ok) {
      return resolved;
    }
    return success(toUserPublic(resolved.value.user));
  }
}
