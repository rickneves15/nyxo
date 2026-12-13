import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './http/health.module';
import { HttpModule } from './http/http.module';

@Module({
  imports: [AuthModule, HealthModule, HttpModule],
})
export class AppModule {}
