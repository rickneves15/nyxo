import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { apiReference } from '@scalar/nestjs-api-reference'
import { REFRESH_COOKIE_NAME } from '@/infra/http/cookies/refresh-cookie'
import { HttpModule } from '@/infra/http/http.module'

export function setupOpenApi(app: NestFastifyApplication, apiVersion: string): void {
  const openApiFile = 'openapi.json'
  const config = new DocumentBuilder()
    .setTitle('NYXO Identity API')
    .setVersion(apiVersion)
    .addBearerAuth()
    .addCookieAuth(REFRESH_COOKIE_NAME, { type: 'apiKey' }, 'refreshCookie')
    .build()

  SwaggerModule.setup(
    'openapi',
    app,
    () =>
      SwaggerModule.createDocument(app, config, {
        include: [HttpModule],
        autoTagControllers: false,
      }),
    { useGlobalPrefix: true, jsonDocumentUrl: openApiFile, ui: false, raw: ['json'] }
  )
  app.use(
    `/${apiVersion}/docs`,
    apiReference({
      url: `/${apiVersion}/${openApiFile}`,
      withFastify: true,
      pageTitle: 'NYXO API Reference',
      cdn: 'https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.88.0',
    })
  )
}
