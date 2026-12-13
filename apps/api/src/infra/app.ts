import fastifyCookie from '@fastify/cookie';
import type { NestApplicationOptions } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';
import { readServerEnv } from './env/env';
import { setupOpenApi } from './http/openapi/setup-openapi';

export async function createApp(options?: NestApplicationOptions): Promise<NestFastifyApplication> {
  const { APP_URL } = readServerEnv();
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    options
  );
  const apiVersion = 'v1';
  app.setGlobalPrefix(apiVersion);
  app.enableCors({ origin: [APP_URL.origin], credentials: true });
  await app.register(fastifyCookie);
  setupOpenApi(app, apiVersion);

  return app;
}
