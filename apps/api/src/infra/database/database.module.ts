import { Module } from '@nestjs/common';
import { DrizzleSessionRepository } from './drizzle/repositories/identity/drizzle-session.repository';
import { DrizzleUserRepository } from './drizzle/repositories/identity/drizzle-user.repository';

@Module({
  providers: [
    { provide: DrizzleUserRepository, useFactory: () => new DrizzleUserRepository() },
    { provide: DrizzleSessionRepository, useFactory: () => new DrizzleSessionRepository() },
  ],
  exports: [DrizzleUserRepository, DrizzleSessionRepository],
})
export class DatabaseModule {}
