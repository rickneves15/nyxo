import { Module } from '@nestjs/common';
import { IdentityModule } from './domains/identity/presentation/identity.module';
import { HealthModule } from './presentation/modules/health.module';

@Module({
  imports: [HealthModule, IdentityModule],
})
export class AppModule {}
