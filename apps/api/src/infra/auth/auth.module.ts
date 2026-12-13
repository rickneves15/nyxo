import { Module } from '@nestjs/common'
import { APP_GUARD, Reflector } from '@nestjs/core'
import { DatabaseModule } from '@/infra/database/database.module'
import { DrizzleSessionRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-session.repository'
import { DrizzleUserRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-user.repository'
import { AuthGuard } from './auth.guard'

@Module({
  imports: [DatabaseModule],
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
  ],
  exports: [AuthGuard],
})
export class AuthModule {}
