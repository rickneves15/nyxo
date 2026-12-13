import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { readDatabaseEnv } from '../../env/env';
import * as schema from './schema';

const { DATABASE_URL, NODE_ENV } = readDatabaseEnv();
const pool = new Pool({ connectionString: DATABASE_URL });

export const db = drizzle(pool, { schema, logger: NODE_ENV === 'development' });
export type DB = typeof db;
