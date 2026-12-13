import { type Either, left, right } from '@/core/either'
import { toUserPublic, type UserPublic } from '@/domains/identity/application/dtos/user-public.dto'
import type {
  RefreshSessionError,
  RefreshSessionLookup,
} from '@/domains/identity/application/services/refresh-session-lookup'

export class GetMeUseCase {
  constructor(private readonly lookup: RefreshSessionLookup) {}

  async execute(
    refreshToken: string | undefined
  ): Promise<Either<RefreshSessionError, UserPublic>> {
    const resolved = await this.lookup.resolve(refreshToken)
    if (resolved.isLeft()) {
      return left(resolved.value)
    }
    return right(toUserPublic(resolved.value.user))
  }
}
