import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

const databaseUrl = URL.parse(connectionString);
if (
  !/^postgres(?:ql)?:\/\//i.test(connectionString) ||
  !databaseUrl ||
  (!databaseUrl.hostname && !databaseUrl.searchParams.get('host'))
) {
  throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL');
}

const pool = new Pool({ connectionString });

export const db = drizzle(pool, { schema, logger: process.env.NODE_ENV === 'development' });
export type DB = typeof db;
