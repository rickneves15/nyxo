import { Module } from '@nestjs/common'
import { DrizzleHealthCheck } from './drizzle/drizzle-health-check'
import { DrizzleSessionRepository } from './drizzle/repositories/identity/drizzle-session.repository'
import { DrizzleUserRepository } from './drizzle/repositories/identity/drizzle-user.repository'

@Module({
  providers: [
    DrizzleHealthCheck,
    { provide: DrizzleUserRepository, useFactory: () => new DrizzleUserRepository() },
    { provide: DrizzleSessionRepository, useFactory: () => new DrizzleSessionRepository() },
  ],
  exports: [DrizzleHealthCheck, DrizzleUserRepository, DrizzleSessionRepository],
})
export class DatabaseModule {}
