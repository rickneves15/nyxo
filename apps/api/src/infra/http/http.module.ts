import { Logger, Module } from '@nestjs/common'
import { SessionRevokedPublisher } from '@/domains/identity/application/events/session-revoked.publisher'
import { IdentityService } from '@/domains/identity/application/services/identity.service'
import { RefreshSessionLookup } from '@/domains/identity/application/services/refresh-session-lookup'
import { SessionIssuer } from '@/domains/identity/application/services/session-issuer'
import { GetMeUseCase } from '@/domains/identity/application/use-cases/get-me.use-case'
import { LoginUseCase } from '@/domains/identity/application/use-cases/login.use-case'
import { LogoutUseCase } from '@/domains/identity/application/use-cases/logout.use-case'
import { RefreshUseCase } from '@/domains/identity/application/use-cases/refresh.use-case'
import { RevokeSessionUseCase } from '@/domains/identity/application/use-cases/revoke-session.use-case'
import { digestRefreshToken } from '@/infra/cryptography/digest-refresh-token'
import { issueTokenPair } from '@/infra/cryptography/jwt'
import { DatabaseModule } from '@/infra/database/database.module'
import { DrizzleSessionRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-session.repository'
import { DrizzleUserRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-user.repository'
import { readAuthEnv } from '@/infra/env/env'
import { GetMeController } from './controllers/identity/get-me.controller'
import { LoginController } from './controllers/identity/login.controller'
import { LogoutController } from './controllers/identity/logout.controller'
import { RefreshController } from './controllers/identity/refresh.controller'
import { RevokeAllController } from './controllers/identity/revoke-all.controller'

@Module({
  imports: [DatabaseModule],
  controllers: [
    LoginController,
    RefreshController,
    GetMeController,
    LogoutController,
    RevokeAllController,
  ],
  providers: [
    {
      provide: SessionRevokedPublisher,
      useFactory: () => {
        const logger = new Logger(SessionRevokedPublisher.name)
        return new SessionRevokedPublisher((event) => {
          try {
            logger.log(event)
          } catch (error) {
            logger.error('Identity event delivery failed', error)
          }
        })
      },
    },
    {
      provide: LogoutUseCase,
      inject: [DrizzleSessionRepository, SessionRevokedPublisher],
      useFactory: (sessions: DrizzleSessionRepository, publisher: SessionRevokedPublisher) =>
        new LogoutUseCase(sessions, publisher),
    },
    {
      provide: RevokeSessionUseCase,
      inject: [DrizzleSessionRepository, SessionRevokedPublisher],
      useFactory: (sessions: DrizzleSessionRepository, publisher: SessionRevokedPublisher) =>
        new RevokeSessionUseCase(sessions, publisher),
    },
    {
      provide: SessionIssuer,
      useFactory: () => {
        const { REFRESH_TOKEN_TTL } = readAuthEnv()
        return new SessionIssuer(issueTokenPair, digestRefreshToken, REFRESH_TOKEN_TTL)
      },
    },
    {
      provide: RefreshSessionLookup,
      inject: [DrizzleSessionRepository, DrizzleUserRepository],
      useFactory: (sessions: DrizzleSessionRepository, users: DrizzleUserRepository) =>
        new RefreshSessionLookup(sessions, users, digestRefreshToken),
    },
    {
      provide: GetMeUseCase,
      inject: [RefreshSessionLookup],
      useFactory: (lookup: RefreshSessionLookup) => new GetMeUseCase(lookup),
    },
    {
      provide: RefreshUseCase,
      inject: [RefreshSessionLookup, DrizzleSessionRepository, SessionIssuer],
      useFactory: (
        lookup: RefreshSessionLookup,
        sessions: DrizzleSessionRepository,
        issuer: SessionIssuer
      ) => new RefreshUseCase(lookup, sessions, issuer),
    },
    {
      provide: LoginUseCase,
      inject: [DrizzleUserRepository, DrizzleSessionRepository, SessionIssuer],
      useFactory: (
        users: DrizzleUserRepository,
        sessions: DrizzleSessionRepository,
        issuer: SessionIssuer
      ) => new LoginUseCase(users, sessions, issuer),
    },
    {
      provide: IdentityService,
      inject: [LoginUseCase, RefreshUseCase, LogoutUseCase, RevokeSessionUseCase, GetMeUseCase],
      useFactory: (
        login: LoginUseCase,
        refresh: RefreshUseCase,
        logout: LogoutUseCase,
        revokeSession: RevokeSessionUseCase,
        getMe: GetMeUseCase
      ) => new IdentityService({ login, refresh, logout, revokeSession, getMe }),
    },
  ],
})
export class HttpModule {}
