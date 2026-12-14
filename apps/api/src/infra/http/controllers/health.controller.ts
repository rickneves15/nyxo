import { Controller, Get, Inject } from '@nestjs/common'
import type { HealthResponse } from '@nyxo/types/http/health-response'
import { SkipBearerAuth } from '@/infra/auth/skip-bearer-auth.decorator'
import { DrizzleHealthCheck } from '@/infra/database/drizzle/drizzle-health-check'

@Controller('health')
@SkipBearerAuth()
export class HealthController {
  constructor(@Inject(DrizzleHealthCheck) private readonly database: DrizzleHealthCheck) {}

  @Get()
  async check(): Promise<HealthResponse> {
    return {
      status: (await this.database.isReachable()) ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '0.0.0',
    }
  }
}
