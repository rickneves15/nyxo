import { createApp } from './app'
import { readServerEnv } from './env/env'

async function bootstrap() {
  const { API_HOST, PORT } = readServerEnv()
  const app = await createApp()
  await app.listen(PORT, API_HOST)

  console.log(`API running on ${await app.getUrl()}`)
}

bootstrap()
