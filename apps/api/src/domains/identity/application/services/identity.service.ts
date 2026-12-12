import type { UniqueEntityID } from '../../../../core/value-objects/unique-entity-id';
import type { LoginInput } from '../dtos/login.dto';
import type { AuthenticatedSession, RevokeSessionInput } from '../dtos/revoke-session.dto';
import type { GetMeUseCase } from '../use-cases/get-me.use-case';
import type { LoginUseCase } from '../use-cases/login.use-case';
import type { LogoutUseCase } from '../use-cases/logout.use-case';
import type { RefreshUseCase } from '../use-cases/refresh.use-case';
import type { RevokeSessionUseCase } from '../use-cases/revoke-session.use-case';
import type { SessionClientMetadata } from './session-issuer';

export class IdentityService {
  constructor(
    private readonly useCases: {
      login: LoginUseCase;
      refresh: RefreshUseCase;
      logout: LogoutUseCase;
      revokeSession: RevokeSessionUseCase;
      getMe: GetMeUseCase;
    }
  ) {}

  login(input: LoginInput, client: SessionClientMetadata) {
    return this.useCases.login.execute(input, client);
  }

  refresh(refreshToken: string | undefined) {
    return this.useCases.refresh.execute(refreshToken);
  }

  logout(sessionId: UniqueEntityID) {
    return this.useCases.logout.execute(sessionId);
  }

  revokeSession(input: RevokeSessionInput, actor: AuthenticatedSession) {
    return this.useCases.revokeSession.execute(input, actor);
  }

  getMe(refreshToken: string | undefined) {
    return this.useCases.getMe.execute(refreshToken);
  }
}
