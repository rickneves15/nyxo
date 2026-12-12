import { Controller, Get } from '@nestjs/common';
import type { HealthResponse } from '@nyxo/types';
import { sql } from 'drizzle-orm';
import { db } from '../../infra/database/drizzle/client';

@Controller('health')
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
