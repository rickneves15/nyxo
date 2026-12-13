import { createApp } from './app';
import { readServerEnv } from './env/env';

async function bootstrap() {
  const { PORT } = readServerEnv();
  const app = await createApp();
  await app.listen(PORT, '127.0.0.1');

  console.log(`API running on ${await app.getUrl()}`);
}

bootstrap();
