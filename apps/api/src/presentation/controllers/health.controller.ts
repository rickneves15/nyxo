import { Controller, Get } from '@nestjs/common';
import type { HealthResponse } from '@nyxo/types';
import { sql } from 'drizzle-orm';
import { SkipBearerAuth } from '../../domains/identity/presentation/guards/skip-bearer-auth.decorator';
import { db } from '../../infra/database/drizzle/client';

@Controller('health')
@SkipBearerAuth()
export class HealthController {
  @Get()
  async check(): Promise<HealthResponse> {
    try {
      await db.execute(sql`SELECT 1`);
    } catch {
      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        version: process.env.npm_package_version || '0.0.0',
      };
    }

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '0.0.0',
    };
  }
}
