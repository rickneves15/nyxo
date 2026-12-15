import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { readDatabaseEnv } from '@/infra/env/env'
import { drizzleSchema } from './drizzle-schema'

const { DATABASE_URL, NODE_ENV } = readDatabaseEnv()
const pool = new Pool({ connectionString: DATABASE_URL })

export const db = drizzle(pool, { schema: drizzleSchema, logger: NODE_ENV === 'development' })
export type DB = typeof db
