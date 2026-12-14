import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { promisify } from 'node:util'
import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { loginResponseSchema } from '@nyxo/types/http/identity'
import { getRounds } from 'bcrypt'
import { eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'
import {
  PILOT_TEAM_ID,
  PILOT_WORKFLOW_ID,
} from '@/domains/production/enterprise/pilot-workflow-ids'
import type { DB } from '@/infra/database/drizzle/client'
import type { DrizzleSessionRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-session.repository'
import type { DrizzleUserRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-user.repository'
import { teamMemberships, teams } from '@/infra/database/drizzle/schema/collaboration'
import { workflowDefinitions, workflowStages } from '@/infra/database/drizzle/schema/production'
import { makeActiveUser } from '@/test/factories/make-user'
import { drizzleSchema } from './drizzle-schema'

const exec = promisify(execFile)
const databaseUrl = process.env.IDENTITY_TEST_DATABASE_URL

describe.skipIf(!databaseUrl)('database seed', () => {
  const email = 'admin@nyxo.local'
  const password = 'changeme123'
  const schemaName = `seed_${randomUUID().replaceAll('-', '')}`
  let pool: Pool
  let database: DB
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
    database = drizzle(pool, { schema: drizzleSchema })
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
      CREATE TABLE ${schemaName}.teams (LIKE public.teams INCLUDING ALL);
      CREATE TABLE ${schemaName}.team_memberships (LIKE public.team_memberships INCLUDING ALL);
      CREATE TABLE ${schemaName}.workflow_definitions (LIKE public.workflow_definitions INCLUDING ALL);
      CREATE TABLE ${schemaName}.workflow_stages (LIKE public.workflow_stages INCLUDING ALL);
      CREATE TABLE ${schemaName}.chapter_releases (LIKE public.chapter_releases INCLUDING ALL);
      CREATE TABLE ${schemaName}.tasks (LIKE public.tasks INCLUDING ALL);
      CREATE TABLE ${schemaName}.assets (LIKE public.assets INCLUDING ALL);
      CREATE TABLE ${schemaName}.workflow_state_history (LIKE public.workflow_state_history INCLUDING ALL);
      CREATE TABLE ${schemaName}.qa_reviews (LIKE public.qa_reviews INCLUDING ALL);
      ALTER TABLE ${schemaName}.chapter_releases
        ADD FOREIGN KEY (chapter_id) REFERENCES ${schemaName}.chapters(id),
        ADD FOREIGN KEY (team_id) REFERENCES ${schemaName}.teams(id),
        ADD FOREIGN KEY (workflow_definition_id) REFERENCES ${schemaName}.workflow_definitions(id),
        ADD FOREIGN KEY (current_workflow_stage_id) REFERENCES ${schemaName}.workflow_stages(id),
        ADD FOREIGN KEY (created_by) REFERENCES ${schemaName}.users(id);
    `)
  })

  afterEach(async () => {
    vi.restoreAllMocks()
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

  it('preserves the fixed pilot Team, membership and stage IDs on reseed', async () => {
    await runSeed()
    const { user } = loginResponseSchema.parse((await login()).json())
    const [team] = await database.select().from(teams).where(eq(teams.id, PILOT_TEAM_ID.value))
    expect(team).toMatchObject({ slug: 'solo-pilot', createdBy: user.id, status: 'active' })
    const memberships = await database.select().from(teamMemberships)
    expect(memberships).toEqual([
      expect.objectContaining({ userId: user.id, teamRole: 'team_admin', status: 'active' }),
    ])
    const stages = await database.select().from(workflowStages).orderBy(workflowStages.order)
    expect(stages.map(({ name }) => name)).toEqual([
      'Draft',
      'Translation',
      'Cleaning',
      'Typesetting',
      'QA',
      'Approved',
      'Published',
    ])
    expect(stages.filter(({ isQaStage }) => isQaStage).map(({ name }) => name)).toEqual(['QA'])
    await runSeed()
    expect(await database.select().from(workflowStages).orderBy(workflowStages.order)).toEqual(
      stages
    )
    expect(await database.select().from(teamMemberships)).toEqual(memberships)
  }, 20_000)

  it('rolls back pilot provisioning if the reserved workflow already belongs to another Team', async () => {
    const otherUser = await makeActiveUser({
      passwordHash: await PasswordHash.createFromPlain(password),
    })
    await users.save(otherUser)
    const [otherTeam] = await database
      .insert(teams)
      .values({ name: 'Existing Team', slug: 'existing-team', createdBy: otherUser.id.value })
      .returning({ id: teams.id })
    if (!otherTeam) throw new Error('Expected the fixture Team to be inserted')
    await database
      .insert(workflowDefinitions)
      .values({ id: PILOT_WORKFLOW_ID.value, teamId: otherTeam.id, name: 'Existing Workflow' })

    await expect(runSeed()).rejects.toMatchObject({
      stderr: expect.stringContaining('The reserved pilot workflow belongs to another team'),
    })

    expect(await database.select().from(teams).where(eq(teams.id, PILOT_TEAM_ID.value))).toEqual([])
    expect(
      await database
        .select()
        .from(teamMemberships)
        .where(eq(teamMemberships.teamId, PILOT_TEAM_ID.value))
    ).toEqual([])
    const [existing] = await database
      .select()
      .from(workflowDefinitions)
      .where(eq(workflowDefinitions.id, PILOT_WORKFLOW_ID.value))
    expect(existing).toMatchObject({ teamId: otherTeam.id, name: 'Existing Workflow' })
  }, 20_000)
})
