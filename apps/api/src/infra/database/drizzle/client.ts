import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is not set');
}

function isPostgresUrl(value: string): boolean {
  const url = URL.parse(value);
  if (!url || !/^postgres(?:ql)?:\/\//i.test(value)) {
    return false;
  }

  try {
    // The driver decodes connection parameters, while URL.parse accepts invalid escapes.
    decodeURI(value);
  } catch {
    return false;
  }

  const ports = url.searchParams.getAll('port');
  if (url.port) {
    ports.push(url.port);
  }
  return ports.every((port) => /^\d+$/.test(port) && Number(port) >= 1 && Number(port) <= 65535);
}

if (!isPostgresUrl(connectionString)) {
  throw new Error('DATABASE_URL must be a valid PostgreSQL connection URL');
}

const pool = new Pool({ connectionString });

export const db = drizzle(pool, { schema, logger: process.env.NODE_ENV === 'development' });
export type DB = typeof db;
