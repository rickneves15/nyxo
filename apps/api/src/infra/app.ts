import fastifyCookie from '@fastify/cookie'
import fastifyMultipart from '@fastify/multipart'
import type { NestApplicationOptions } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify'
import type { FastifyPluginAsync } from 'fastify'
import { AppModule } from './app.module'
import { readServerEnv } from './env/env'
import { LoginBadRequestFilter } from './http/filters/login-bad-request.filter'
import { setupOpenApi } from './http/openapi/setup-openapi'
import { API_PREFIX } from './http/routes'

export async function createApp(options?: NestApplicationOptions): Promise<NestFastifyApplication> {
  const { APP_URL } = readServerEnv()
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(),
    options
  )
  app.setGlobalPrefix(API_PREFIX)
  app.useGlobalFilters(new LoginBadRequestFilter(app.getHttpAdapter()))
  app.enableCors({
    origin: [APP_URL.origin],
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  })
  await app.register(fastifyCookie as unknown as FastifyPluginAsync)
  await app.register(fastifyMultipart as unknown as FastifyPluginAsync)
  setupOpenApi(app, API_PREFIX)

  return app
}
