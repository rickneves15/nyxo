import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { promisify } from 'node:util'
import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { getRounds } from 'bcrypt'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { drizzleSchema } from './drizzle-schema'
import type { DrizzleSessionRepository } from './repositories/identity/drizzle-session.repository'
import type { DrizzleUserRepository } from './repositories/identity/drizzle-user.repository'

const exec = promisify(execFile)
const databaseUrl = process.env.IDENTITY_TEST_DATABASE_URL

describe.skipIf(!databaseUrl)('database seed', () => {
  const email = 'admin@nyxo.local'
  const password = 'changeme123'
  const schemaName = `seed_${randomUUID().replaceAll('-', '')}`
  let pool: Pool
  let seedDatabaseUrl: string
  let app: NestFastifyApplication
  let users: DrizzleUserRepository
  let sessions: DrizzleSessionRepository

  beforeAll(async () => {
    const url = new URL(databaseUrl ?? '')
    url.searchParams.set('options', `-c search_path=${schemaName}`)
    seedDatabaseUrl = url.href
    vi.stubEnv('DATABASE_URL', seedDatabaseUrl)
    vi.stubEnv('JWT_ACCESS_SECRET', 'fixture access secret for seed integration tests')
    vi.stubEnv('JWT_REFRESH_SECRET', 'fixture refresh secret for seed integration tests')
    pool = new Pool({ connectionString: seedDatabaseUrl })
    const database = drizzle(pool, { schema: drizzleSchema })
    const [{ DrizzleUserRepository }, { DrizzleSessionRepository }] = await Promise.all([
      import('./repositories/identity/drizzle-user.repository.js'),
      import('./repositories/identity/drizzle-session.repository.js'),
    ])
    users = new DrizzleUserRepository(database)
    sessions = new DrizzleSessionRepository(database)
    const { createApp } = await import('@/infra/app.js')
    app = await createApp({ logger: false, abortOnError: false })
    await app.init()
  })

  beforeEach(async () => {
    // CI has already run the seed in public. Give the command its own empty tables.
    await pool.query(`
      CREATE SCHEMA ${schemaName};
      CREATE TABLE ${schemaName}.users (LIKE public.users INCLUDING ALL);
      CREATE TABLE ${schemaName}.sessions (LIKE public.sessions INCLUDING ALL);
      CREATE TABLE ${schemaName}.series (LIKE public.series INCLUDING ALL);
      CREATE TABLE ${schemaName}.chapters (LIKE public.chapters INCLUDING ALL);
    `)
  })

  afterEach(async () => {
    await pool?.query(`DROP SCHEMA IF EXISTS ${schemaName} CASCADE`)
  })

  afterAll(async () => {
    try {
      await app?.close()
    } finally {
      await pool?.end()
      vi.unstubAllEnvs()
    }
  })

  function runSeed() {
    return exec('pnpm', ['--workspace-root', 'db:seed'], {
      env: { ...process.env, DATABASE_URL: seedDatabaseUrl },
      timeout: 15_000,
    })
  }

  function login() {
    return app.inject({
      method: 'POST',
      url: '/v1/auth/login',
      payload: { email, password },
    })
  }

  it('allows the seeded operator to sign in as a platform admin', async () => {
    const { stdout } = await runSeed()
    const response = await login()
    expect(response.statusCode).toBe(200)
    expect(response.json()).toMatchObject({ user: { email, userType: 'platform_admin' } })
    expect(stdout).toContain('Seeded admin user: admin@nyxo.local')
  }, 20_000)

  it('stores a cost-12 password hash and one seven-day seed session', async () => {
    await runSeed()
    const user = await users.findByEmailOrThrow(Email.create(email))
    expect(getRounds(user.passwordHash.value)).toBe(12)
    expect(user.isActive()).toBe(true)
    const initialSessions = await sessions.findByUserId(user.id)
    expect(initialSessions).toHaveLength(1)
    const session = initialSessions[0]
    expect(session).toBeDefined()
    expect(session?.isValid()).toBe(true)
    expect(session?.refreshTokenHash).toMatch(/^[a-f0-9]{64}$/)
    expect(session?.userAgent).toBe('seed')
    expect(session?.ipAddress).toBe('127.0.0.1')
    expect(session && session.expiresAt.getTime() - session.createdAt.getTime()).toBe(604_800_000)
  }, 20_000)

  it('publishes user creation once and preserves the user and session on rerun', async () => {
    const first = await runSeed()
    const adminEmail = Email.create(email)
    const user = await users.findByEmailOrThrow(adminEmail)
    const initialSessions = await sessions.findByUserId(user.id)

    const second = await runSeed()
    const storedUser = await users.findByEmailOrThrow(adminEmail)
    expect(storedUser).toEqual(user)
    expect(await sessions.findByUserId(storedUser.id)).toEqual(initialSessions)
    expect(first.stdout.match(/identity\.user\.created/g) ?? []).toHaveLength(1)
    expect(second.stdout).not.toContain('identity.user.created')
  }, 30_000)
})
