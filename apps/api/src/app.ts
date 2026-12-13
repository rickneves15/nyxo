import fastifyCookie from '@fastify/cookie';
import type { NestApplicationOptions } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { AppModule } from './app.module';
import { IdentityModule } from './domains/identity/presentation/identity.module';
import { REFRESH_COOKIE_NAME } from './domains/identity/presentation/refresh-cookie';
import { readServerEnv } from './env';

export async function createApp(options?: NestApplicationOptions): Promise<NestFastifyApplication> {
  const { APP_URL } = readServerEnv();
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    options
  );
  const apiVersion = 'v1';
  const openApiFile = 'openapi.json';
  app.setGlobalPrefix(apiVersion);
  app.enableCors({ origin: [APP_URL.origin], credentials: true });
  await app.register(fastifyCookie);

  const openApiConfig = new DocumentBuilder()
    .setTitle('NYXO Identity API')
    .setVersion(apiVersion)
    .addBearerAuth()
    .addCookieAuth(REFRESH_COOKIE_NAME, { type: 'apiKey' }, 'refreshCookie')
    .build();
  SwaggerModule.setup(
    'openapi',
    app,
    () => SwaggerModule.createDocument(app, openApiConfig, { include: [IdentityModule] }),
    { useGlobalPrefix: true, jsonDocumentUrl: openApiFile, ui: false, raw: ['json'] }
  );
  app.use(
    `/${apiVersion}/docs`,
    apiReference({
      url: `/${apiVersion}/${openApiFile}`,
      withFastify: true,
      pageTitle: 'NYXO API Reference',
      cdn: 'https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.88.0',
    })
  );

  return app;
}
