import { defineConfig } from 'drizzle-kit';
import { readDatabaseEnv } from './src/infra/env/env';

const { DATABASE_URL } = readDatabaseEnv('postgresql://nyxo:nyxo@127.0.0.1:5432/nyxo');

export default defineConfig({
  schema: './src/infra/database/drizzle/schema/index.ts',
  out: './drizzle/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    url: DATABASE_URL,
  },
  verbose: true,
  strict: true,
});
