import { Logger, Module } from '@nestjs/common';
import { APP_GUARD, Reflector } from '@nestjs/core';
import ms from 'ms';
import { DrizzleSessionRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-session.repository';
import { DrizzleUserRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-user.repository';
import { digestRefreshToken } from '@/infra/utils/digest-refresh-token';
import { getRefreshTokenTtl, issueTokenPair } from '@/infra/utils/jwt';
import { SessionRevokedPublisher } from '../application/events/session-revoked.publisher';
import { IdentityService } from '../application/services/identity.service';
import { RefreshSessionLookup } from '../application/services/refresh-session-lookup';
import { SessionIssuer } from '../application/services/session-issuer';
import { GetMeUseCase } from '../application/use-cases/get-me.use-case';
import { LoginUseCase } from '../application/use-cases/login.use-case';
import { LogoutUseCase } from '../application/use-cases/logout.use-case';
import { RefreshUseCase } from '../application/use-cases/refresh.use-case';
import { RevokeSessionUseCase } from '../application/use-cases/revoke-session.use-case';
import { AuthController } from './controllers/auth.controller';
import { AuthGuard } from './guards/auth.guard';

@Module({
  controllers: [AuthController],
  providers: [
    {
      provide: AuthGuard,
      inject: [Reflector, DrizzleSessionRepository, DrizzleUserRepository],
      useFactory: (
        reflector: Reflector,
        sessions: DrizzleSessionRepository,
        users: DrizzleUserRepository
      ) => new AuthGuard(reflector, sessions, users),
    },
    { provide: APP_GUARD, useExisting: AuthGuard },
    { provide: DrizzleUserRepository, useFactory: () => new DrizzleUserRepository() },
    { provide: DrizzleSessionRepository, useFactory: () => new DrizzleSessionRepository() },
    {
      provide: SessionRevokedPublisher,
      useFactory: () => {
        const logger = new Logger(SessionRevokedPublisher.name);
        return new SessionRevokedPublisher((event) => {
          try {
            logger.log(event);
          } catch (error) {
            logger.error('Identity event delivery failed', error);
          }
        });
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
        const ttl = getRefreshTokenTtl();
        const duration = ttl ? ms(ttl as ms.StringValue) : undefined;
        if (!duration || !Number.isSafeInteger(duration) || duration < 1000) {
          throw new Error('REFRESH_TOKEN_TTL must be a duration of at least one second');
        }
        return new SessionIssuer(issueTokenPair, digestRefreshToken, duration);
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
  exports: [AuthGuard],
})
export class IdentityModule {}
