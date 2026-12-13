import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { LoginInput } from '@/domains/identity/application/dtos/login.dto'
import type {
  AuthenticatedSession,
  RevokeSessionInput,
} from '@/domains/identity/application/dtos/revoke-session.dto'
import type { GetMeUseCase } from '@/domains/identity/application/use-cases/get-me.use-case'
import type { LoginUseCase } from '@/domains/identity/application/use-cases/login.use-case'
import type { LogoutUseCase } from '@/domains/identity/application/use-cases/logout.use-case'
import type { RefreshUseCase } from '@/domains/identity/application/use-cases/refresh.use-case'
import type { RevokeSessionUseCase } from '@/domains/identity/application/use-cases/revoke-session.use-case'
import type { SessionClientMetadata } from './session-issuer'

export class IdentityService {
  constructor(
    private readonly useCases: {
      login: LoginUseCase
      refresh: RefreshUseCase
      logout: LogoutUseCase
      revokeSession: RevokeSessionUseCase
      getMe: GetMeUseCase
    }
  ) {}

  login(input: LoginInput, client: SessionClientMetadata) {
    return this.useCases.login.execute(input, client)
  }

  refresh(refreshToken: string | undefined) {
    return this.useCases.refresh.execute(refreshToken)
  }

  logout(sessionId: UniqueEntityID) {
    return this.useCases.logout.execute(sessionId)
  }

  revokeSession(input: RevokeSessionInput, actor: AuthenticatedSession) {
    return this.useCases.revokeSession.execute(input, actor)
  }

  getMe(refreshToken: string | undefined) {
    return this.useCases.getMe.execute(refreshToken)
  }
}
