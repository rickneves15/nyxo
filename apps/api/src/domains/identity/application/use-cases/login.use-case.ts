import { type Either, left, right } from '../../../../core/either';
import type { SessionRepositoryInterface } from '../../enterprise/repositories/session.repository.interface';
import type { UserRepositoryInterface } from '../../enterprise/repositories/user.repository.interface';
import type { LoginInput, LoginOutput } from '../dtos/login.dto';
import { toUserPublic } from '../dtos/user-public.dto';
import { InvalidCredentialsError } from '../errors/invalid-credentials-error';
import { UserInactiveError } from '../errors/user-inactive-error';
import type {
  SessionClientMetadata,
  SessionIssuer,
  SessionOutput,
} from '../services/session-issuer';

export class LoginUseCase {
  constructor(
    private readonly users: UserRepositoryInterface,
    private readonly sessions: SessionRepositoryInterface,
    private readonly issuer: SessionIssuer
  ) {}

  async execute(
    input: LoginInput,
    client: SessionClientMetadata
  ): Promise<Either<InvalidCredentialsError | UserInactiveError, SessionOutput<LoginOutput>>> {
    const user = await this.users.findByEmail(input.email);
    if (!user || !(await user.verifyPassword(input.password))) {
      return left(new InvalidCredentialsError());
    }
    if (!user.isActive()) {
      return left(new UserInactiveError());
    }

    const { session, accessToken, refresh } = this.issuer.issue(user, client);
    await this.sessions.create(session);
    return right({
      body: { accessToken, user: toUserPublic(user) },
      ...refresh,
    });
  }
}
