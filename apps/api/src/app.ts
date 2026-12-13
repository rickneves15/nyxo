import fastifyCookie from '@fastify/cookie';
import type { NestApplicationOptions } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';
import { AppModule } from './app.module';
import { IdentityModule } from './domains/identity/presentation/identity.module';
import { REFRESH_COOKIE_NAME } from './infra/utils/cookie';

export async function createApp(options?: NestApplicationOptions): Promise<NestFastifyApplication> {
  const appUrl = URL.parse(process.env.APP_URL ?? 'http://localhost:3000');
  if (
    !appUrl ||
    (appUrl.protocol !== 'http:' && appUrl.protocol !== 'https:') ||
    appUrl.username ||
    appUrl.password
  ) {
    throw new Error('APP_URL must be an HTTP or HTTPS URL without credentials');
  }

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    options
  );
  const apiVersion = 'v1';
  const openApiFile = 'openapi.json';
  app.setGlobalPrefix(apiVersion);
  app.enableCors({ origin: [appUrl.origin], credentials: true });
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
