import { createApp } from './app';

async function bootstrap() {
  const app = await createApp();
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 8888;
  await app.listen(port, '127.0.0.1');

  console.log(`API running on ${await app.getUrl()}`);
}

bootstrap();
