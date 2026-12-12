import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, type NestFastifyApplication } from '@nestjs/platform-fastify';
import { AppModule } from './app.module';

async function bootstrap() {
  const appUrl = URL.parse(process.env.APP_URL ?? 'http://localhost:3000');
  if (
    !appUrl ||
    (appUrl.protocol !== 'http:' && appUrl.protocol !== 'https:') ||
    appUrl.username ||
    appUrl.password
  ) {
    throw new Error('APP_URL must be an HTTP or HTTPS URL without credentials');
  }

  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());

  app.setGlobalPrefix('v1');
  app.enableCors({ origin: [appUrl.origin], credentials: true });

  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  await app.listen(port, '127.0.0.1');

  console.log(`API running on ${await app.getUrl()}`);
}

bootstrap();
