import { execFile } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { promisify } from 'node:util'
import {
  CreateBucketCommand,
  DeleteBucketCommand,
  DeleteObjectCommand,
  GetBucketAclCommand,
  GetObjectAclCommand,
  ListObjectsV2Command,
  S3Client,
} from '@aws-sdk/client-s3'
import { Logger } from '@nestjs/common'
import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import { catalogChaptersResponseSchema } from '@nyxo/types/http/catalog'
import { loginResponseSchema } from '@nyxo/types/http/identity'
import {
  advanceReleaseResponseSchema,
  assetPreviewResponseSchema,
  assetUploadResponseSchema,
  createReleaseResponseSchema,
  createTaskResponseSchema,
  listAssetsResponseSchema,
  listReleasesResponseSchema,
  pendingCorrectionResponseSchema,
  pilotBoardResponseSchema,
  privateChapterResponseSchema,
  privatePublicationResponseSchema,
  publishReleaseResponseSchema,
  qaReviewResponseSchema,
  releaseDetailResponseSchema,
  taskProgressResponseSchema,
  workflowDefinitionListResponseSchema,
  workflowDefinitionSingleResponseSchema,
} from '@nyxo/types/http/production'
import { getRounds } from 'bcrypt'
import { eq, inArray } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import sharp from 'sharp'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'
import {
  QaDecisionRecordedEvent,
  StageAdvancedEvent,
  TaskCompletedEvent,
} from '@/domains/production/enterprise/events/production-progress.events'
import { ReleaseCreatedEvent } from '@/domains/production/enterprise/events/release-created.event'
import { ReleasePublishedEvent } from '@/domains/production/enterprise/events/release-published.event'
import { TaskCreatedEvent } from '@/domains/production/enterprise/events/task-created.event'

const PILOT_TEAM_ID = UniqueEntityID.createFromString('01a2730b-eb8d-74eb-affd-15c972338be1')
const PILOT_WORKFLOW_ID = UniqueEntityID.createFromString('01a2730b-eb8d-74eb-affd-1bf7cb66c277')
const pilotStageNames = [
  'Draft',
  'Translation',
  'Cleaning',
  'Typesetting',
  'QA',
  'Approved',
  'Published',
]

import type { DB } from '@/infra/database/drizzle/client'
import type { DrizzleSessionRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-session.repository'
import type { DrizzleUserRepository } from '@/infra/database/drizzle/repositories/identity/drizzle-user.repository'
import { chapters, series } from '@/infra/database/drizzle/schema/catalog'
import { teamMemberships, teams } from '@/infra/database/drizzle/schema/collaboration'
import {
  assets,
  chapterReleases,
  publications,
  qaReviews,
  tasks,
  workflowDefinitions,
  workflowStages,
  workflowStateHistory,
} from '@/infra/database/drizzle/schema/production'
import { makeActiveUser } from '@/test/factories/make-user'
import { drizzleSchema } from './drizzle-schema'

const exec = promisify(execFile)
const databaseUrl = process.env.IDENTITY_TEST_DATABASE_URL
const assetTestEndpoint = process.env.ASSET_TEST_S3_ENDPOINT

describe.skipIf(!databaseUrl)('database seed', () => {
  const email = 'admin@nyxo.local'
  const password = 'changeme123'
  const boardUrl = `/v1/teams/${PILOT_TEAM_ID.value}/board`
  const catalogChaptersUrl = '/v1/catalog/chapters'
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
      CREATE TABLE ${schemaName}.publications (LIKE public.publications INCLUDING ALL);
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

  async function listCatalogChapters() {
    const { accessToken } = loginResponseSchema.parse((await login()).json())
    const response = await app.inject({
      url: catalogChaptersUrl,
      headers: { authorization: `Bearer ${accessToken}` },
    })
    expect(response.statusCode).toBe(200)
    return catalogChaptersResponseSchema.parse(response.json()).data
  }

  it('lists the 50 fictional Shiranui chapters in order and preserves their IDs on reseed', async () => {
    expect((await app.inject({ url: catalogChaptersUrl })).statusCode).toBe(401)
    await runSeed()

    const data = await listCatalogChapters()
    expect(data).toHaveLength(50)
    expect(new Set(data.map(({ serie }) => serie.title))).toEqual(new Set(['Shiranui']))
    expect(data.map(({ number }) => number)).toEqual(
      Array.from({ length: 50 }, (_, index) => String(index + 1))
    )
    expect(data[0]).toMatchObject({ title: 'The Wandering Blade', language: 'en', pageCount: 6 })
    expect(data[49]).toMatchObject({ title: 'Chapter 50', language: 'en', pageCount: 6 })

    await runSeed()
    expect(await listCatalogChapters()).toEqual(data)
  }, 30_000)

  it('fills missing Shiranui chapter slots without replacing existing catalog entries', async () => {
    const existingSeries = [
      { id: randomUUID(), title: 'One Piece (Public Domain Demo)' },
      { id: randomUUID(), title: 'Shiranui' },
    ]
    const creatorId = randomUUID()
    const updatedAt = new Date('2024-03-01T00:00:00.000Z')
    await database.insert(series).values(
      existingSeries.map((serie) => ({
        ...serie,
        author: 'Existing author',
        createdBy: creatorId,
        readingLayout: 'pages' as const,
        isPublic: true,
        updatedAt,
      }))
    )
    const existingChapters = existingSeries.map((serie) => ({
      id: randomUUID(),
      title: 'Existing chapter title',
      language: 'en',
      pageCount: 12,
      serie,
    }))
    await database.insert(chapters).values(
      existingChapters.map(({ serie, ...chapter }) => ({
        ...chapter,
        serieId: serie.id,
        chapterNumber: 1,
        sortOrder: 1,
        volumeNumber: 2,
        updatedAt,
      }))
    )

    const serieIds = existingSeries.map(({ id }) => id)
    const chapterIds = existingChapters.map(({ id }) => id)
    function readExistingCatalog() {
      return Promise.all([
        database.select().from(series).where(inArray(series.id, serieIds)).orderBy(series.id),
        database
          .select()
          .from(chapters)
          .where(inArray(chapters.id, chapterIds))
          .orderBy(chapters.id),
      ])
    }

    const beforeSeed = await readExistingCatalog()
    await runSeed()
    expect(await readExistingCatalog()).toEqual(beforeSeed)

    const data = await listCatalogChapters()
    expect(data).toHaveLength(51)
    expect(data.filter(({ number }) => number === '1')).toMatchObject(
      existingChapters.map((chapter) => ({ ...chapter, number: '1' }))
    )
    expect(data.filter(({ serie }) => serie.title === 'Shiranui')).toHaveLength(50)
  }, 20_000)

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
    expect(stages.map(({ name }) => name)).toEqual(pilotStageNames)
    expect(stages.filter(({ isQaStage }) => isQaStage).map(({ name }) => name)).toEqual(['QA'])
    await runSeed()
    expect(await database.select().from(workflowStages).orderBy(workflowStages.order)).toEqual(
      stages
    )
    expect(await database.select().from(teamMemberships)).toEqual(memberships)
  }, 20_000)

  it('lets the operator read the seeded workflow without creating, updating, or deleting it', async () => {
    await runSeed()
    const signedIn = await login()
    expect(signedIn.statusCode).toBe(200)
    const { accessToken } = loginResponseSchema.parse(signedIn.json())
    const headers = { authorization: `Bearer ${accessToken}` }
    const collection = `/v1/teams/${PILOT_TEAM_ID.value}/workflows`
    const resource = `/v1/workflows/${PILOT_WORKFLOW_ID.value}`

    const listBeforeWrites = await app.inject({ url: collection, headers })
    expect(listBeforeWrites.statusCode).toBe(200)
    const { data: workflows } = workflowDefinitionListResponseSchema.parse(listBeforeWrites.json())
    expect(workflows).toEqual([expect.objectContaining({ id: PILOT_WORKFLOW_ID.value })])
    expect(workflows[0]?.stages.map(({ name }) => name)).toEqual(pilotStageNames)

    const create = await app.inject({
      method: 'POST',
      url: collection,
      headers,
      payload: {
        name: 'Alternate workflow',
        stages: [
          { name: 'Translation', order: 1, isQaStage: false },
          { name: 'QA', order: 2, isQaStage: true },
        ],
      },
    })
    const update = await app.inject({
      method: 'PATCH',
      url: resource,
      headers,
      payload: { name: 'Renamed workflow' },
    })
    const remove = await app.inject({ method: 'DELETE', url: resource, headers })
    for (const response of [create, update, remove]) {
      expect(response.statusCode, response.body).toBe(409)
      expect(response.json()).toMatchObject({
        statusCode: 409,
        message: 'The pilot team uses a fixed workflow',
      })
    }

    const detail = await app.inject({ url: resource, headers })
    expect(detail.statusCode).toBe(200)
    expect(workflowDefinitionSingleResponseSchema.parse(detail.json()).data).toEqual(workflows[0])
    const listAfterWrites = await app.inject({ url: collection, headers })
    expect(listAfterWrites.statusCode).toBe(200)
    expect(workflowDefinitionListResponseSchema.parse(listAfterWrites.json()).data).toEqual(
      workflows
    )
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

  it('creates one Draft ChapterRelease per Team, Chapter and language under concurrent requests', async () => {
    await runSeed()
    const signedIn = await login()
    expect(signedIn.statusCode).toBe(200)
    const { accessToken, user } = loginResponseSchema.parse(signedIn.json())
    const headers = { authorization: `Bearer ${accessToken}` }
    const [chapter] = await database.select({ id: chapters.id }).from(chapters).limit(1)
    const [draft] = await database
      .select({ id: workflowStages.id })
      .from(workflowStages)
      .where(eq(workflowStages.name, 'Draft'))
    if (!chapter || !draft) throw new Error('Expected the Chapter and Draft stage to be seeded')

    const log = vi.spyOn(Logger.prototype, 'log')
    const payload = { chapterId: chapter.id, teamId: PILOT_TEAM_ID.value, language: 'en' }
    const responses = await Promise.all(
      ['EN', 'en'].map((language) =>
        app.inject({
          method: 'POST',
          url: '/v1/releases',
          headers,
          payload: { ...payload, language },
        })
      )
    )
    expect(responses.map(({ statusCode }) => statusCode).sort()).toEqual([201, 409])
    const created = responses.find(({ statusCode }) => statusCode === 201)
    const { release } = createReleaseResponseSchema.parse(created?.json())
    expect(release).toMatchObject({
      ...payload,
      status: 'draft',
      workflowDefinitionId: PILOT_WORKFLOW_ID.value,
      currentWorkflowStageId: draft.id,
    })
    const stored = await database.select().from(chapterReleases)
    expect(stored).toEqual([
      expect.objectContaining({ id: release.id, ...payload, createdBy: user.id }),
    ])
    expect(await database.select().from(tasks)).toEqual([])
    const events = log.mock.calls.flatMap(([event]) =>
      event instanceof ReleaseCreatedEvent ? [event] : []
    )
    expect(events).toEqual([
      expect.objectContaining({
        eventName: 'production.release.created',
        aggregateId: expect.objectContaining({ value: release.id }),
        payload,
      }),
    ])

    const otherLanguage = await app.inject({
      method: 'POST',
      url: '/v1/releases',
      headers,
      payload: { ...payload, language: 'pt' },
    })
    expect(otherLanguage.statusCode).toBe(201)
  }, 20_000)

  it('rejects invalid and unauthorized release requests without writing or publishing', async () => {
    await runSeed()
    const signedIn = await login()
    const { accessToken } = loginResponseSchema.parse(signedIn.json())
    const headers = { authorization: `Bearer ${accessToken}` }
    const [chapter] = await database.select({ id: chapters.id }).from(chapters).limit(1)
    if (!chapter) throw new Error('Expected the Chapter to be seeded')

    const log = vi.spyOn(Logger.prototype, 'log')
    const payload = { chapterId: chapter.id, teamId: PILOT_TEAM_ID.value, language: 'en' }
    const request = { method: 'POST', url: '/v1/releases', headers, payload } as const

    const anonymous = await app.inject({ ...request, headers: {} })
    expect(anonymous.statusCode).toBe(401)
    const invalid = await app.inject({ ...request, payload: { ...payload, language: 'eng' } })
    expect(invalid.statusCode).toBe(400)
    const anotherTeam = await app.inject({
      ...request,
      payload: { ...payload, teamId: randomUUID() },
    })
    expect(anotherTeam.statusCode).toBe(403)
    const missingChapter = await app.inject({
      ...request,
      payload: { ...payload, chapterId: randomUUID() },
    })
    expect(missingChapter.statusCode).toBe(404)

    await database
      .update(workflowDefinitions)
      .set({ isActive: false })
      .where(eq(workflowDefinitions.id, PILOT_WORKFLOW_ID.value))
    expect((await app.inject(request)).statusCode).toBe(503)

    await database
      .update(teamMemberships)
      .set({ status: 'removed' })
      .where(eq(teamMemberships.teamId, PILOT_TEAM_ID.value))
    expect((await app.inject(request)).statusCode).toBe(403)
    expect(await database.select().from(chapterReleases)).toEqual([])
    expect(log).not.toHaveBeenCalledWith(expect.any(ReleaseCreatedEvent))
  }, 20_000)

  it('lists and opens only pilot releases with their visible production data', async () => {
    await runSeed()
    const { accessToken, user } = loginResponseSchema.parse((await login()).json())
    const headers = { authorization: `Bearer ${accessToken}` }
    const [chapter] = await database.select({ id: chapters.id }).from(chapters).limit(1)
    if (!chapter) throw new Error('Expected the Chapter to be seeded')

    const base = { teamId: PILOT_TEAM_ID.value, chapterId: chapter.id }
    const { release } = createReleaseResponseSchema.parse(
      (
        await app.inject({
          method: 'POST',
          url: '/v1/releases',
          headers,
          payload: { ...base, language: 'en' },
        })
      ).json()
    )
    const [otherTeam] = await database
      .insert(teams)
      .values({ name: 'Existing Team', slug: 'existing-team', createdBy: user.id })
      .returning({ id: teams.id })
    if (!otherTeam) throw new Error('Expected the fixture Team to be inserted')
    const [otherWorkflow] = await database
      .insert(workflowDefinitions)
      .values({ teamId: otherTeam.id, name: 'Existing Workflow' })
      .returning({ id: workflowDefinitions.id })
    if (!otherWorkflow) throw new Error('Expected the fixture workflow to be inserted')

    const stored = {
      ...base,
      workflowDefinitionId: release.workflowDefinitionId,
      createdBy: user.id,
    }
    const older = new Date('2020-01-01T00:00:00.000Z')
    const [archived, legacy, outside] = await database
      .insert(chapterReleases)
      .values([
        {
          ...stored,
          language: 'es',
          status: 'archived',
          currentWorkflowStageId: release.currentWorkflowStageId,
          createdAt: older,
        },
        { ...stored, language: 'pt-BR', createdAt: older },
        { ...stored, language: 'en', teamId: otherTeam.id, workflowDefinitionId: otherWorkflow.id },
      ])
      .returning({ id: chapterReleases.id })
    if (!archived || !legacy || !outside) throw new Error('Expected the fixtures to be inserted')
    const task = {
      chapterReleaseId: release.id,
      workflowStageId: release.currentWorkflowStageId,
      type: 'Preparation',
      assignees: [user.id],
      startPage: 1,
      endPage: 2,
      createdBy: user.id,
    }
    await database.insert(tasks).values(task)
    const raw = {
      chapterReleaseId: release.id,
      type: 'raw' as const,
      fileUrl: 'https://example.test/private/raw.png',
      fileKey: 'private/raw.png',
      fileSizeBytes: 2048,
      mimeType: 'image/png',
      uploadedBy: user.id,
    }
    await database.insert(assets).values([
      { ...raw, pageNumber: 1 },
      { ...raw, pageNumber: 2, deletedAt: new Date() },
    ])

    async function list(query = '') {
      const response = await app.inject({ url: `/v1/releases${query}`, headers })
      expect(response.statusCode).toBe(200)
      return listReleasesResponseSchema.parse(response.json())
    }

    const all = await list()
    expect(all.pagination).toEqual({ page: 1, limit: 20, total: 3 })
    const olderIds = [archived.id, legacy.id].sort().reverse()
    expect(all.data.map(({ id }) => id)).toEqual([release.id, ...olderIds])
    const secondPage = await list('?limit=1&page=2')
    expect(secondPage.pagination).toEqual({ page: 2, limit: 1, total: 3 })
    expect(secondPage.data.map(({ id }) => id)).toEqual(olderIds.slice(0, 1))
    expect(await list('?limit=1&page=4')).toEqual({
      data: [],
      pagination: { page: 4, limit: 1, total: 3 },
    })
    const filtered = await list(`?status=draft&stage=${release.currentWorkflowStageId}`)
    expect(filtered.data.map(({ id }) => id)).toEqual([release.id])
    expect(filtered.pagination.total).toBe(1)
    expect((await list(`?stage=${randomUUID()}`)).pagination.total).toBe(0)

    const board = await app.inject({ url: boardUrl, headers })
    const pilotBoard = await app.inject({ url: '/v1/teams/solo-pilot/board', headers })
    expect(pilotBoard.statusCode).toBe(200)
    expect(pilotBoardResponseSchema.parse(pilotBoard.json())).toMatchObject({
      teamId: PILOT_TEAM_ID.value,
    })
    expect(pilotBoard.json()).toEqual(board.json())
    expect(board.statusCode).toBe(200)
    const boardIds = pilotBoardResponseSchema
      .parse(board.json())
      .columns.flatMap(({ releases }) => releases.map(({ id }) => id))
    expect(boardIds).toEqual([release.id, archived.id])

    const response = await app.inject({ url: `/v1/releases/${release.id}`, headers })
    expect(response.statusCode).toBe(200)
    const detail = releaseDetailResponseSchema.parse(response.json())
    expect(detail).toMatchObject({
      release,
      tasks: [
        expect.objectContaining({
          workflowStageId: task.workflowStageId,
          assignees: task.assignees,
          startPage: 1,
          endPage: 2,
          status: 'todo',
          priority: 'normal',
        }),
      ],
      assets: [expect.objectContaining({ type: 'raw', pageNumber: 1, mimeType: 'image/png' })],
      currentStage: {
        id: release.currentWorkflowStageId,
        name: 'Draft',
        order: 0,
        isQaStage: false,
      },
    })
    expect(response.body).not.toContain('private/raw.png')

    const old = await app.inject({ url: `/v1/releases/${legacy.id}`, headers })
    expect(old.statusCode).toBe(200)
    expect(releaseDetailResponseSchema.parse(old.json())).toMatchObject({
      release: { id: legacy.id, language: 'pt-BR', currentWorkflowStageId: null },
      tasks: [],
      assets: [],
      currentStage: null,
    })

    for (const id of [outside.id, randomUUID()]) {
      expect((await app.inject({ url: `/v1/releases/${id}`, headers })).statusCode).toBe(404)
    }
    for (const url of [
      '/v1/releases/not-a-uuid',
      '/v1/releases?page=0',
      '/v1/releases?limit=101',
    ]) {
      expect((await app.inject({ url, headers })).statusCode).toBe(400)
    }
    for (const url of ['/v1/releases', `/v1/releases/${release.id}`]) {
      expect((await app.inject({ url })).statusCode).toBe(401)
    }
    expect((await app.inject({ url: boardUrl })).statusCode).toBe(401)
    expect((await app.inject({ url: '/v1/teams/invalid/board', headers })).statusCode).toBe(400)
    expect((await app.inject({ url: `/v1/teams/${otherTeam.id}/board`, headers })).statusCode).toBe(
      403
    )

    await database
      .update(workflowDefinitions)
      .set({ isActive: false })
      .where(eq(workflowDefinitions.id, PILOT_WORKFLOW_ID.value))
    expect((await app.inject({ url: boardUrl, headers })).statusCode).toBe(503)

    await database.update(teamMemberships).set({ teamRole: 'member' })
    for (const url of ['/v1/releases', `/v1/releases/${release.id}`]) {
      expect((await app.inject({ url, headers })).statusCode).toBe(403)
    }
    expect((await app.inject({ url: boardUrl, headers })).statusCode).toBe(403)
  }, 20_000)

  it('creates self-assigned todo tasks without advancing the release', async () => {
    await runSeed()
    const { accessToken, user } = loginResponseSchema.parse((await login()).json())
    const headers = { authorization: `Bearer ${accessToken}` }
    const [chapter] = await database.select({ id: chapters.id }).from(chapters).limit(1)
    const [translation] = await database
      .select({ id: workflowStages.id })
      .from(workflowStages)
      .where(eq(workflowStages.name, 'Translation'))
    if (!chapter || !translation)
      throw new Error('Expected the Chapter and Translation stage to be seeded')

    const { release } = createReleaseResponseSchema.parse(
      (
        await app.inject({
          method: 'POST',
          url: '/v1/releases',
          headers,
          payload: { teamId: PILOT_TEAM_ID.value, chapterId: chapter.id, language: 'en' },
        })
      ).json()
    )

    const [otherTeam] = await database
      .insert(teams)
      .values({ name: 'Other team', slug: 'other-team', createdBy: user.id })
      .returning({ id: teams.id })
    if (!otherTeam) throw new Error('Expected the other Team to be inserted')
    const [otherWorkflow] = await database
      .insert(workflowDefinitions)
      .values({ teamId: otherTeam.id, name: 'Other workflow' })
      .returning({ id: workflowDefinitions.id })
    if (!otherWorkflow) throw new Error('Expected the other workflow to be inserted')
    const [otherStage] = await database
      .insert(workflowStages)
      .values({ workflowDefinitionId: otherWorkflow.id, name: 'Translation', order: 1 })
      .returning({ id: workflowStages.id })
    const [otherRelease] = await database
      .insert(chapterReleases)
      .values({
        teamId: otherTeam.id,
        chapterId: chapter.id,
        workflowDefinitionId: otherWorkflow.id,
        language: 'en',
        createdBy: user.id,
      })
      .returning({ id: chapterReleases.id })
    if (!otherStage || !otherRelease) throw new Error('Expected the other stage and release')

    const log = vi.spyOn(Logger.prototype, 'log')
    const payload = { workflowStageId: translation.id }
    const request = {
      method: 'POST',
      url: `/v1/releases/${release.id}/tasks`,
      headers,
      payload,
    } as const
    for (const [override, status] of [
      [{ headers: {} }, 401],
      [{ payload: { ...payload, assigneeId: randomUUID() } }, 403],
      [{ payload: { ...payload, pageRange: '10-1' } }, 400],
      [{ payload: { ...payload, pageRange: '0-1' } }, 400],
      [{ payload: { ...payload, pageRange: '1-2147483648' } }, 400],
      [{ payload: { workflowStageId: otherStage.id } }, 422],
      [{ payload: { workflowStageId: randomUUID() } }, 422],
      [
        {
          url: `/v1/releases/${otherRelease.id}/tasks`,
          payload: { workflowStageId: otherStage.id },
        },
        404,
      ],
    ] as const) {
      expect((await app.inject({ ...request, ...override })).statusCode).toBe(status)
    }
    expect(await database.select().from(tasks)).toEqual([])
    expect(log).not.toHaveBeenCalledWith(expect.any(TaskCreatedEvent))

    const response = await app.inject({
      ...request,
      payload: { ...payload, assigneeId: user.id, pageRange: '1-10', priority: 'high' },
    })
    expect(response.statusCode).toBe(201)
    const { task } = createTaskResponseSchema.parse(response.json())
    expect(task).toMatchObject({
      ...payload,
      type: 'translation',
      assignees: [user.id],
      startPage: 1,
      endPage: 10,
      status: 'todo',
      priority: 'high',
    })
    expect(log).toHaveBeenCalledWith(
      expect.objectContaining({
        eventName: 'production.task.created',
        payload: {
          chapterReleaseId: release.id,
          workflowStageId: translation.id,
          assigneeId: user.id,
        },
      })
    )

    const defaultsResponse = await app.inject(request)
    expect(defaultsResponse.statusCode).toBe(201)
    const defaults = createTaskResponseSchema.parse(defaultsResponse.json()).task
    expect(defaults).toMatchObject({
      assignees: [user.id],
      startPage: null,
      endPage: null,
      priority: 'normal',
    })
    expect(await database.select().from(tasks).where(eq(tasks.id, task.id))).toEqual([
      expect.objectContaining({ chapterReleaseId: release.id, createdBy: user.id }),
    ])
    const detail = releaseDetailResponseSchema.parse(
      (await app.inject({ url: `/v1/releases/${release.id}`, headers })).json()
    )
    expect(detail.release).toEqual(release)
    expect(detail.tasks).toEqual([task, defaults])

    await database.update(teamMemberships).set({ teamRole: 'member' })
    expect((await app.inject(request)).statusCode).toBe(403)
    expect(await database.$count(tasks)).toBe(2)
  }, 20_000)

  it('advances once on the last task and stops in QA until approval', async () => {
    await runSeed()
    const { accessToken, user } = loginResponseSchema.parse((await login()).json())
    const headers = { authorization: `Bearer ${accessToken}` }
    const [chapter] = await database.select({ id: chapters.id }).from(chapters).limit(1)
    const stages = await database.select().from(workflowStages).orderBy(workflowStages.order)
    const [, translation, cleaning, typesetting, qa, approved] = stages
    if (!chapter || !translation || !cleaning || !typesetting || !qa || !approved) {
      throw new Error('Expected the fixed pilot workflow and Chapter to be seeded')
    }

    async function readBoard() {
      const response = await app.inject({ url: boardUrl, headers })
      expect(response.statusCode).toBe(200)
      return pilotBoardResponseSchema.parse(response.json()).columns
    }
    const empty = await readBoard()
    expect(empty.map(({ name }) => name)).toEqual([
      'Draft',
      'Translation',
      'Cleaning',
      'Typesetting',
      'QA',
      'Approved',
      'Published',
    ])
    expect(empty.map(({ order }) => order)).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(empty.every(({ releases }) => releases.length === 0)).toBe(true)

    const { release } = createReleaseResponseSchema.parse(
      (
        await app.inject({
          method: 'POST',
          url: '/v1/releases',
          headers,
          payload: { teamId: PILOT_TEAM_ID.value, chapterId: chapter.id, language: 'en' },
        })
      ).json()
    )

    const releaseUrl = `/v1/releases/${release.id}`
    async function expectCardAt(stageId: string) {
      const positions = (await readBoard()).flatMap((column) =>
        column.releases.map((card) => ({ releaseId: card.id, stageId: column.stageId }))
      )
      expect(positions).toEqual([{ releaseId: release.id, stageId }])
    }
    await expectCardAt(release.currentWorkflowStageId)

    async function createTask(workflowStageId: string) {
      const response = await app.inject({
        method: 'POST',
        url: `${releaseUrl}/tasks`,
        headers,
        payload: { workflowStageId },
      })
      expect(response.statusCode).toBe(201)
      return createTaskResponseSchema.parse(response.json()).task.id
    }
    const first = await createTask(translation.id)
    const second = await createTask(translation.id)
    const cleaningTasks = [await createTask(cleaning.id), await createTask(cleaning.id)]
    const typesettingTask = await createTask(typesetting.id)
    const review = await createTask(qa.id)
    const change = (id: string, action: 'start' | 'complete') =>
      app.inject({ method: 'PATCH', url: `/v1/tasks/${id}/${action}`, headers })
    const advance = (targetStageId: string) =>
      app.inject({
        method: 'POST',
        url: `${releaseUrl}/advance`,
        headers,
        payload: { targetStageId },
      })
    async function readRelease() {
      const response = await app.inject({ url: releaseUrl, headers })
      expect(response.statusCode).toBe(200)
      return releaseDetailResponseSchema.parse(response.json()).release
    }

    const log = vi.spyOn(Logger.prototype, 'log')
    expect((await change(first, 'start')).statusCode).toBe(409)
    expect((await advance(cleaning.id)).statusCode).toBe(409)
    const firstAdvance = await advance(translation.id)
    expect(firstAdvance.statusCode).toBe(200)
    expect(advanceReleaseResponseSchema.parse(firstAdvance.json()).release.status).toBe(
      'in_progress'
    )
    expect((await advance(cleaning.id)).statusCode).toBe(409)
    expect((await change(first, 'complete')).statusCode).toBe(409)

    const started = await change(first, 'start')
    expect(started.statusCode).toBe(200)
    expect(taskProgressResponseSchema.parse(started.json()).task.status).toBe('in_progress')
    expect((await change(second, 'start')).statusCode).toBe(200)
    expect((await change(first, 'complete')).statusCode).toBe(200)
    expect((await readRelease()).currentWorkflowStageId).toBe(translation.id)
    await expectCardAt(translation.id)

    const retries = await Promise.all([change(second, 'complete'), change(second, 'complete')])
    expect(retries.map(({ statusCode }) => statusCode)).toEqual([200, 200])
    expect(retries[0].json()).toEqual(retries[1].json())
    expect((await readRelease()).currentWorkflowStageId).toBe(cleaning.id)
    await expectCardAt(cleaning.id)
    const pastStage = await app.inject({
      method: 'POST',
      url: `${releaseUrl}/tasks`,
      headers,
      payload: { workflowStageId: translation.id },
    })
    expect(pastStage.statusCode).toBe(409)

    for (const id of cleaningTasks) expect((await change(id, 'start')).statusCode).toBe(200)
    const completed = await Promise.all(cleaningTasks.map((id) => change(id, 'complete')))
    expect(completed.map(({ statusCode }) => statusCode)).toEqual([200, 200])
    expect((await readRelease()).currentWorkflowStageId).toBe(typesetting.id)

    expect((await change(typesettingTask, 'start')).statusCode).toBe(200)
    await pool.query(`
      ALTER TABLE ${schemaName}.workflow_state_history
      ADD CONSTRAINT reject_automatic_history CHECK (reason IS NULL)
      NOT VALID
    `)
    expect((await change(typesettingTask, 'complete')).statusCode).toBe(500)
    const [afterRollback] = await database.select().from(tasks).where(eq(tasks.id, typesettingTask))
    expect(afterRollback).toMatchObject({ status: 'in_progress', completedAt: null })
    expect((await readRelease()).currentWorkflowStageId).toBe(typesetting.id)
    await pool.query(
      `ALTER TABLE ${schemaName}.workflow_state_history DROP CONSTRAINT reject_automatic_history`
    )

    expect((await change(typesettingTask, 'complete')).statusCode).toBe(200)
    expect(await readRelease()).toMatchObject({
      currentWorkflowStageId: qa.id,
      status: 'in_review',
    })
    expect((await change(review, 'start')).statusCode).toBe(200)
    expect((await change(review, 'complete')).statusCode).toBe(200)
    expect((await advance(approved.id)).statusCode).toBe(409)
    expect(await readRelease()).toMatchObject({
      currentWorkflowStageId: qa.id,
      status: 'in_review',
    })
    await expectCardAt(qa.id)

    const history = await database
      .select()
      .from(workflowStateHistory)
      .where(eq(workflowStateHistory.chapterReleaseId, release.id))
    expect(history).toHaveLength(4)
    expect(history).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          fromStageId: translation.id,
          toStageId: cleaning.id,
          transitionedBy: user.id,
        }),
        expect.objectContaining({ fromStageId: cleaning.id, toStageId: typesetting.id }),
        expect.objectContaining({ fromStageId: typesetting.id, toStageId: qa.id }),
      ])
    )
    const events = log.mock.calls.map(([event]) => event)
    expect(events.filter((event) => event instanceof TaskCompletedEvent)).toHaveLength(6)
    expect(events.filter((event) => event instanceof StageAdvancedEvent)).toHaveLength(4)
  }, 20_000)

  async function preparePilotRelease() {
    await runSeed()
    const { accessToken, user } = loginResponseSchema.parse((await login()).json())
    const headers = { authorization: `Bearer ${accessToken}` }
    const [chapter] = await database.select({ id: chapters.id }).from(chapters).limit(1)
    if (!chapter) throw new Error('Expected the Chapter to be seeded')
    const created = await app.inject({
      method: 'POST',
      url: '/v1/releases',
      headers,
      payload: { teamId: PILOT_TEAM_ID.value, chapterId: chapter.id, language: 'en' },
    })
    expect(created.statusCode).toBe(201)
    const { release } = createReleaseResponseSchema.parse(created.json())
    return { url: `/v1/releases/${release.id}`, releaseId: release.id, userId: user.id, headers }
  }

  async function approvePilotRelease(url: string, headers: { authorization: string }) {
    const stages = await database
      .select({ id: workflowStages.id })
      .from(workflowStages)
      .where(eq(workflowStages.workflowDefinitionId, PILOT_WORKFLOW_ID.value))
      .orderBy(workflowStages.order)
    expect(stages).toHaveLength(7)
    for (const { id } of stages.slice(1, 5)) {
      const moved = await app.inject({
        method: 'POST',
        url: `${url}/advance`,
        headers,
        payload: { targetStageId: id },
      })
      expect(moved.statusCode).toBe(200)
    }
    const approved = await app.inject({
      method: 'POST',
      url: `${url}/qa/approve`,
      headers,
      payload: { notes: 'The final production review is complete.' },
    })
    expect(approved.statusCode).toBe(200)
  }

  async function imageBody(
    bytes: Uint8Array,
    mimeType = 'image/png',
    pageNumber = '1',
    type = 'raw'
  ) {
    const form = new FormData()
    form.append('type', type)
    form.append('file', new Blob([Uint8Array.from(bytes)], { type: mimeType }), 'page.png')
    form.append('pageNumber', pageNumber)
    const body = new Response(form)
    return {
      contentType: body.headers.get('content-type') ?? '',
      payload: Buffer.from(await body.arrayBuffer()),
    }
  }

  function png(width: number, height: number) {
    return sharp({ create: { width, height, channels: 3, background: 'white' } })
      .png()
      .toBuffer()
  }

  it('rejects invalid production images before storing an asset', async () => {
    const { url, headers } = await preparePilotRelease()
    async function upload(bytes: Uint8Array, mimeType?: string, pageNumber?: string) {
      const { contentType, payload } = await imageBody(bytes, mimeType, pageNumber)
      return app.inject({
        method: 'POST',
        url: `${url}/assets`,
        headers: { ...headers, 'content-type': contentType },
        payload,
      })
    }
    const valid = await png(800, 800)
    expect((await upload(valid, 'image/png', '0')).statusCode).toBe(400)
    expect((await upload(valid, 'image/jpeg')).statusCode).toBe(415)
    expect((await upload(valid, 'image/gif')).statusCode).toBe(415)
    expect((await upload(await png(800, 799))).statusCode).toBe(422)
    expect((await upload(Buffer.from('not an image'))).statusCode).toBe(422)
    expect((await upload(Buffer.alloc(0))).statusCode).toBe(422)
    expect((await upload(Buffer.alloc(50 * 1024 * 1024 + 1))).statusCode).toBe(413)
    expect(await database.$count(assets)).toBe(0)
  }, 20_000)

  it('lists active release assets by type and page without exposing storage keys', async () => {
    const { url, releaseId, userId, headers } = await preparePilotRelease()
    const base = {
      chapterReleaseId: releaseId,
      uploadedBy: userId,
      mimeType: 'image/png',
      fileSizeBytes: 3,
      fileUrl: 's3://fixture/private-image',
      fileKey: 'private-image',
    }
    await database.insert(assets).values([
      { ...base, type: 'cleaned', pageNumber: 2 },
      { ...base, type: 'raw', pageNumber: 2 },
      { ...base, type: 'raw', pageNumber: 1 },
      { ...base, type: 'final', pageNumber: 1, deletedAt: new Date() },
    ])
    async function list(query = '') {
      const response = await app.inject({ url: `${url}/assets${query}`, headers })
      expect(response.statusCode).toBe(200)
      expect(response.body).not.toContain('private-image')
      return listAssetsResponseSchema
        .parse(response.json())
        .data.map(({ pageNumber, type }) => ({ pageNumber, type }))
    }
    expect(await list()).toEqual([
      { type: 'raw', pageNumber: 1 },
      { type: 'raw', pageNumber: 2 },
      { type: 'cleaned', pageNumber: 2 },
    ])
    expect(await list('?type=raw&pageNumber=2')).toEqual([{ type: 'raw', pageNumber: 2 }])
    expect(await list('?type=final')).toEqual([])
    expect((await app.inject({ url: `${url}/assets?pageNumber=0`, headers })).statusCode).toBe(400)
    expect(
      (await app.inject({ url: `/v1/releases/${randomUUID()}/assets`, headers })).statusCode
    ).toBe(404)
    expect((await app.inject({ url: `${url}/assets` })).statusCode).toBe(401)

    const missing = await app.inject({
      method: 'DELETE',
      url: `/v1/assets/${randomUUID()}`,
      headers,
    })
    expect(missing.statusCode).toBe(404)
    await database.update(teamMemberships).set({ teamRole: 'member' })
    expect((await app.inject({ url: `${url}/assets`, headers })).statusCode).toBe(403)
    expect(
      (await app.inject({ method: 'DELETE', url: `/v1/assets/${randomUUID()}`, headers }))
        .statusCode
    ).toBe(403)
  }, 20_000)

  it.skipIf(!assetTestEndpoint)(
    'uploads, previews, and replaces a removed asset while retaining both S3 objects',
    async () => {
      const endpoint = assetTestEndpoint
      if (!endpoint) throw new Error('Expected the S3 test endpoint')
      const bucket = `nyxo-test-${randomUUID()}`
      const credentials = { accessKeyId: 'test', secretAccessKey: 'test' }
      const s3 = new S3Client({ endpoint, forcePathStyle: true, region: 'us-east-1', credentials })
      await s3.send(new CreateBucketCommand({ Bucket: bucket }))
      vi.stubEnv('ASSET_BUCKET', bucket)
      vi.stubEnv('ASSET_S3_ENDPOINT', endpoint)
      vi.stubEnv('AWS_REGION', 'us-east-1')
      vi.stubEnv('AWS_ACCESS_KEY_ID', credentials.accessKeyId)
      vi.stubEnv('AWS_SECRET_ACCESS_KEY', credentials.secretAccessKey)
      vi.stubEnv('AWS_SESSION_TOKEN', undefined)
      vi.stubEnv('AWS_PROFILE', undefined)
      try {
        const { url, headers } = await preparePilotRelease()
        const bytes = await png(800, 1000)
        const { contentType, payload } = await imageBody(bytes)
        const request = {
          method: 'POST' as const,
          url: `${url}/assets`,
          headers: { ...headers, 'content-type': contentType },
          payload,
        }
        expect(
          (await app.inject({ ...request, headers: { 'content-type': contentType } })).statusCode
        ).toBe(401)
        const responses = await Promise.all([app.inject(request), app.inject(request)])
        expect(responses.map(({ statusCode }) => statusCode).sort()).toEqual([201, 409])
        const created = responses.find(({ statusCode }) => statusCode === 201)
        const { asset } = assetUploadResponseSchema.parse(created?.json())
        expect(asset).toMatchObject({
          type: 'raw',
          pageNumber: 1,
          mimeType: 'image/png',
          fileSizeBytes: bytes.length,
          width: 800,
          height: 1000,
        })
        expect(new URL(asset.previewUrl).searchParams.get('X-Amz-Expires')).toBe('3600')
        const image = await fetch(asset.previewUrl)
        expect(image.status).toBe(200)
        expect(Buffer.from(await image.arrayBuffer())).toEqual(bytes)

        const detailResponse = await app.inject({ url, headers })
        expect(detailResponse.statusCode).toBe(200)
        const { release, assets: visibleAssets } = releaseDetailResponseSchema.parse(
          detailResponse.json()
        )
        expect(visibleAssets).toEqual([
          expect.objectContaining({ id: asset.id, mimeType: 'image/png' }),
        ])
        const listed = await s3.send(new ListObjectsV2Command({ Bucket: bucket }))
        const key = `releases/${release.id}/raw/1/${asset.id}.png`
        expect(listed.Contents?.map(({ Key }) => Key)).toEqual([key])
        for (const acl of [
          await s3.send(new GetBucketAclCommand({ Bucket: bucket })),
          await s3.send(new GetObjectAclCommand({ Bucket: bucket, Key: key })),
        ]) {
          expect(acl.Grants).toEqual([
            expect.objectContaining({
              Grantee: expect.objectContaining({ Type: 'CanonicalUser', ID: acl.Owner?.ID }),
              Permission: 'FULL_CONTROL',
            }),
          ])
        }

        const previewUrl = `/v1/assets/${asset.id}/url`
        const preview = await app.inject({ url: previewUrl, headers })
        expect(preview.statusCode).toBe(200)
        expect(preview.headers['cache-control']).toBe('no-store')
        const renewed = assetPreviewResponseSchema.parse(preview.json())
        expect((await fetch(renewed.url)).status).toBe(200)
        expect((await app.inject({ url: previewUrl })).statusCode).toBe(401)
        const remove = (id: string) =>
          app.inject({ method: 'DELETE', url: `/v1/assets/${id}`, headers })
        const deletions = await Promise.all([remove(asset.id), remove(asset.id)])
        expect(deletions.map(({ statusCode }) => statusCode)).toEqual([204, 204])
        expect(deletions[0].body).toBe('')
        const [deleted] = await database
          .select({ at: assets.deletedAt })
          .from(assets)
          .where(eq(assets.id, asset.id))
        expect(deleted?.at).toBeInstanceOf(Date)
        expect((await remove(asset.id)).statusCode).toBe(204)
        expect(
          await database
            .select({ at: assets.deletedAt })
            .from(assets)
            .where(eq(assets.id, asset.id))
        ).toEqual([deleted])
        expect((await app.inject({ url: previewUrl, headers })).statusCode).toBe(404)
        const visible = await app.inject({ url: `${url}/assets`, headers })
        expect(listAssetsResponseSchema.parse(visible.json()).data).toEqual([])
        const detail = await app.inject({ url, headers })
        expect(releaseDetailResponseSchema.parse(detail.json()).assets).toEqual([])
        expect((await fetch(renewed.url)).status).toBe(200)

        const reuploaded = await app.inject(request)
        expect(reuploaded.statusCode).toBe(201)
        const replacement = assetUploadResponseSchema.parse(reuploaded.json()).asset
        expect(replacement.id).not.toBe(asset.id)
        const stored = await s3.send(new ListObjectsV2Command({ Bucket: bucket }))
        expect(stored.Contents?.map(({ Key }) => Key)).toEqual([
          key,
          `releases/${release.id}/raw/1/${replacement.id}.png`,
        ])

        async function uploadFinal(pageNumber: string) {
          const data = await imageBody(bytes, 'image/png', pageNumber, 'final')
          const response = await app.inject({
            ...request,
            headers: { ...headers, 'content-type': data.contentType },
            payload: data.payload,
          })
          expect(response.statusCode).toBe(201)
          return assetUploadResponseSchema.parse(response.json()).asset
        }
        const finalSecond = await uploadFinal('2')
        const finalFirst = await uploadFinal('1')
        const removedFinal = await uploadFinal('3')
        expect((await remove(removedFinal.id)).statusCode).toBe(204)

        await approvePilotRelease(url, headers)
        expect((await remove(replacement.id)).statusCode).toBe(409)
        expect((await app.inject(request)).json()).toMatchObject({
          statusCode: 409,
          message: 'Assets cannot be changed in this release status',
        })
        expect(
          (await app.inject({ method: 'POST', url: `${url}/publish`, headers })).statusCode
        ).toBe(200)
        const publication = await app.inject({ url: `${url}/publication`, headers })
        expect(publication.statusCode).toBe(200)
        const { pages } = privatePublicationResponseSchema.parse(publication.json())
        expect(pages.map(({ id, pageNumber }) => ({ id, pageNumber }))).toEqual([
          { id: finalFirst.id, pageNumber: 1 },
          { id: finalSecond.id, pageNumber: 2 },
        ])
        expect(pages.map(({ width, height }) => ({ width, height }))).toEqual([
          { width: 800, height: 1000 },
          { width: 800, height: 1000 },
        ])
        for (const { url } of pages) {
          const page = await fetch(url)
          expect(page.status).toBe(200)
          expect(Buffer.from(await page.arrayBuffer())).toEqual(bytes)
        }
        const reader = await app.inject({ url: `/v1/chapter/${release.id}`, headers })
        expect(reader.statusCode).toBe(200)
        expect(privateChapterResponseSchema.parse(reader.json()).pages.map(({ id }) => id)).toEqual(
          [finalFirst.id, finalSecond.id]
        )

        const readerUrl = `/v1/chapter/${release.id}`
        async function readPublishedChapter() {
          const response = await app.inject({ url: readerUrl, headers })
          expect(response.statusCode).toBe(200)
          return privateChapterResponseSchema.parse(response.json())
        }
        const original = await readPublishedChapter()
        const replacementBytes = await png(900, 1100)
        async function uploadCorrection() {
          const form = new FormData()
          form.append('type', 'final')
          form.append('pageNumber', '1')
          form.append('correction', 'true')
          form.append('correctsAssetId', finalFirst.id)
          form.append(
            'file',
            new Blob([Uint8Array.from(replacementBytes)], { type: 'image/png' }),
            'correction.png'
          )
          const body = new Response(form)
          return app.inject({
            method: 'POST',
            url: `${url}/assets`,
            headers: { ...headers, 'content-type': body.headers.get('content-type') ?? '' },
            payload: Buffer.from(await body.arrayBuffer()),
          })
        }
        async function pendingCorrection() {
          const response = await app.inject({ url: `${url}/correction`, headers })
          expect(response.statusCode).toBe(200)
          return pendingCorrectionResponseSchema.parse(response.json()).pending
        }
        function reviewCorrection(decision: 'approve' | 'reject', correctionAssetId?: string) {
          return app.inject({
            method: 'POST',
            url: `${url}/qa/${decision}`,
            headers,
            payload: { notes: 'A complete review of the replacement page.', correctionAssetId },
          })
        }

        const firstAttempts = await Promise.all([uploadCorrection(), uploadCorrection()])
        expect(firstAttempts.map(({ statusCode }) => statusCode).sort()).toEqual([201, 409])
        const candidate = assetUploadResponseSchema.parse(
          firstAttempts.find(({ statusCode }) => statusCode === 201)?.json()
        ).asset
        expect(candidate.correctionOf).toBe(finalFirst.id)
        expect(await pendingCorrection()).toMatchObject({
          asset: { id: candidate.id, pageNumber: 1 },
          correctsAssetId: finalFirst.id,
        })
        expect((await readPublishedChapter()).pages.map(({ id }) => id)).toEqual([
          finalFirst.id,
          finalSecond.id,
        ])
        expect(
          (await app.inject({ url: `/v1/assets/${finalFirst.id}/url`, headers })).statusCode
        ).toBe(200)
        expect(
          (await app.inject({ url: `/v1/assets/${candidate.id}/url`, headers })).statusCode
        ).toBe(200)
        expect((await reviewCorrection('approve')).statusCode).toBe(409)
        expect((await reviewCorrection('reject', candidate.id)).statusCode).toBe(200)
        expect(await pendingCorrection()).toBeNull()
        expect((await readPublishedChapter()).pages[0]?.id).toBe(finalFirst.id)

        const retry = await uploadCorrection()
        expect(retry.statusCode).toBe(201)
        const accepted = assetUploadResponseSchema.parse(retry.json()).asset
        expect((await reviewCorrection('approve', candidate.id)).statusCode).toBe(409)
        expect((await reviewCorrection('approve', accepted.id)).statusCode).toBe(200)
        expect(await pendingCorrection()).toBeNull()
        const corrected = await readPublishedChapter()
        expect(corrected.publication).toEqual(original.publication)
        const [firstPage] = corrected.pages
        expect(firstPage).toMatchObject({ id: accepted.id, pageNumber: 1 })
        if (!firstPage) throw new Error('Expected the corrected page')
        expect(Buffer.from(await (await fetch(firstPage.url)).arrayBuffer())).toEqual(
          replacementBytes
        )
        expect((await fetch(finalFirst.previewUrl)).status).toBe(200)
      } finally {
        const listed = await s3.send(new ListObjectsV2Command({ Bucket: bucket }))
        for (const { Key } of listed.Contents ?? []) {
          if (Key) await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key }))
        }
        await s3.send(new DeleteBucketCommand({ Bucket: bucket }))
        s3.destroy()
      }
    },
    25_000
  )

  it('records QA decisions, reopens only completed QA tasks, and approves once after rework', async () => {
    const { url, releaseId, userId, headers } = await preparePilotRelease()
    const [, translation, cleaning, typesetting, qa, approved] = await database
      .select()
      .from(workflowStages)
      .orderBy(workflowStages.order)
    if (!translation || !cleaning || !typesetting || !qa || !approved) {
      throw new Error('Expected the fixed pilot workflow to be seeded')
    }

    const notes = 'Please correct the lettering on page one.'
    const pageAnnotations = [
      { pageNumber: 1, x: 0.25, y: 0.4, text: 'Check the caption' },
      { pageNumber: 2, text: 'Check the page order' },
    ]
    const decision = (action: 'approve' | 'reject', payload = { notes, pageAnnotations }) =>
      app.inject({ method: 'POST', url: `${url}/qa/${action}`, headers, payload })
    expect((await decision('approve')).statusCode).toBe(409)
    expect((await decision('reject', { notes: 'Too short', pageAnnotations })).statusCode).toBe(400)
    const incompletePin = await app.inject({
      method: 'POST',
      url: `${url}/qa/reject`,
      headers,
      payload: { notes, pageAnnotations: [{ pageNumber: 1, x: 0.25, text: 'Missing y' }] },
    })
    expect(incompletePin.statusCode).toBe(400)

    async function taskAt(workflowStageId: string) {
      const response = await app.inject({
        method: 'POST',
        url: `${url}/tasks`,
        headers,
        payload: { workflowStageId },
      })
      expect(response.statusCode).toBe(201)
      return createTaskResponseSchema.parse(response.json()).task
    }
    const translationTask = await taskAt(translation.id)
    const qaTask = await taskAt(qa.id)
    const openQaTask = await taskAt(qa.id)
    const change = (id: string, action: 'start' | 'complete') =>
      app.inject({ method: 'PATCH', url: `/v1/tasks/${id}/${action}`, headers })
    const advance = (targetStageId: string) =>
      app.inject({ method: 'POST', url: `${url}/advance`, headers, payload: { targetStageId } })

    expect((await advance(translation.id)).statusCode).toBe(200)
    expect((await change(translationTask.id, 'start')).statusCode).toBe(200)
    expect((await change(translationTask.id, 'complete')).statusCode).toBe(200)
    const [afterTranslation] = await database
      .select()
      .from(chapterReleases)
      .where(eq(chapterReleases.id, releaseId))
    expect(afterTranslation?.currentWorkflowStageId).toBe(cleaning.id)
    expect((await advance(typesetting.id)).statusCode).toBe(200)
    expect((await advance(qa.id)).statusCode).toBe(200)
    expect((await change(qaTask.id, 'start')).statusCode).toBe(200)
    expect((await change(qaTask.id, 'complete')).statusCode).toBe(200)

    const log = vi.spyOn(Logger.prototype, 'log')
    const rejected = await decision('reject')
    expect(rejected.statusCode).toBe(200)
    expect(qaReviewResponseSchema.parse(rejected.json()).release).toMatchObject({
      currentWorkflowStageId: qa.id,
      status: 'in_review',
    })
    const taskStates = await database
      .select()
      .from(tasks)
      .where(eq(tasks.chapterReleaseId, releaseId))
    expect(taskStates).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: qaTask.id, status: 'reopened', rejectionReason: notes }),
        expect.objectContaining({ id: translationTask.id, status: 'done' }),
        expect.objectContaining({ id: openQaTask.id, status: 'todo' }),
      ])
    )
    expect((await decision('approve')).statusCode).toBe(409)

    for (const task of [qaTask, openQaTask]) {
      expect((await change(task.id, 'start')).statusCode).toBe(200)
      expect((await change(task.id, 'complete')).statusCode).toBe(200)
    }
    const approval = { notes: 'Lettering and page order have been checked.', pageAnnotations: [] }
    const approvals = await Promise.all([
      decision('approve', approval),
      decision('approve', approval),
    ])
    expect(approvals.map(({ statusCode }) => statusCode).sort()).toEqual([200, 409])
    const result = approvals.find(({ statusCode }) => statusCode === 200)
    expect(qaReviewResponseSchema.parse(result?.json()).release).toMatchObject({
      currentWorkflowStageId: approved.id,
      status: 'approved',
    })
    expect((await decision('reject')).statusCode).toBe(409)

    const reviews = await database
      .select()
      .from(qaReviews)
      .where(eq(qaReviews.chapterReleaseId, releaseId))
    expect(reviews).toHaveLength(2)
    expect(reviews).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          decision: 'rejected',
          reviewedBy: userId,
          comments: notes,
          pageAnnotations,
        }),
        expect.objectContaining({
          decision: 'approved',
          reviewedBy: userId,
          comments: approval.notes,
          pageAnnotations: [],
        }),
      ])
    )
    const approvalHistory = await database
      .select()
      .from(workflowStateHistory)
      .where(eq(workflowStateHistory.toStageId, approved.id))
    expect(approvalHistory).toEqual([
      expect.objectContaining({
        fromStageId: qa.id,
        toStageId: approved.id,
        transitionedBy: userId,
      }),
    ])
    const events = log.mock.calls.flatMap(([event]) =>
      event instanceof QaDecisionRecordedEvent ? [event.eventName] : []
    )
    expect(events).toEqual(['production.release.rejected', 'production.release.approved'])
  }, 20_000)

  it('commits one private publication and restricts reads to its publisher', async () => {
    const { url, releaseId, userId, headers } = await preparePilotRelease()
    const readerUrl = `/v1/chapter/${releaseId}`
    const publish = () => app.inject({ method: 'POST', url: `${url}/publish`, headers })
    expect((await app.inject({ url: readerUrl, headers })).statusCode).toBe(404)
    expect((await publish()).statusCode).toBe(409)
    expect(await database.$count(publications)).toBe(0)
    await approvePilotRelease(url, headers)
    await database
      .update(chapterReleases)
      .set({ readingLayoutOverride: 'western' })
      .where(eq(chapterReleases.id, releaseId))

    const log = vi.spyOn(Logger.prototype, 'log')
    await pool.query(`
      ALTER TABLE ${schemaName}.workflow_state_history
      ADD CONSTRAINT reject_publish_history CHECK (reason IS DISTINCT FROM 'published')
    `)
    expect((await publish()).statusCode).toBe(500)
    expect(await database.$count(publications)).toBe(0)
    const [afterRollback] = await database
      .select()
      .from(chapterReleases)
      .where(eq(chapterReleases.id, releaseId))
    expect(afterRollback?.status).toBe('approved')
    await pool.query(
      `ALTER TABLE ${schemaName}.workflow_state_history DROP CONSTRAINT reject_publish_history`
    )

    const responses = await Promise.all([publish(), publish()])
    expect(responses.map(({ statusCode }) => statusCode)).toEqual([200, 200])
    const { publication } = publishReleaseResponseSchema.parse(responses[0].json())
    expect(responses[1].json()).toEqual({ publication })
    expect(publication).toMatchObject({
      chapterReleaseId: releaseId,
      visibility: 'private',
      status: 'live',
    })
    const rows = await database
      .select()
      .from(publications)
      .where(eq(publications.chapterReleaseId, releaseId))
    expect(rows).toEqual([expect.objectContaining({ id: publication.id, publishedBy: userId })])
    const [publishedStage] = await database
      .select()
      .from(workflowStages)
      .where(eq(workflowStages.name, 'Published'))
    expect(
      await database
        .select()
        .from(workflowStateHistory)
        .where(eq(workflowStateHistory.reason, 'published'))
    ).toEqual([expect.objectContaining({ toStageId: publishedStage?.id, transitionedBy: userId })])
    const releaseDetail = await app.inject({ url, headers })
    expect(releaseDetailResponseSchema.parse(releaseDetail.json()).release).toMatchObject({
      status: 'published',
      currentWorkflowStageId: publishedStage?.id,
    })
    expect(log.mock.calls.filter(([event]) => event instanceof ReleasePublishedEvent)).toHaveLength(
      1
    )

    const reader = await app.inject({ url: readerUrl, headers })
    expect(reader.statusCode).toBe(200)
    expect(reader.headers['cache-control']).toBe('no-store')
    expect(privateChapterResponseSchema.parse(reader.json())).toMatchObject({
      publication,
      readingLayout: 'western',
      pages: [],
    })
    expect((await app.inject({ url: readerUrl })).statusCode).toBe(401)

    const outsider = await makeActiveUser({
      passwordHash: await PasswordHash.createFromPlain(password),
    })
    await users.save(outsider)
    const loggedIn = await app.inject({
      method: 'POST',
      url: '/v1/auth/login',
      payload: { email: outsider.email.value, password },
    })
    const otherHeaders = {
      authorization: `Bearer ${loginResponseSchema.parse(loggedIn.json()).accessToken}`,
    }
    expect((await app.inject({ url: readerUrl, headers: otherHeaders })).statusCode).toBe(404)
    await database.insert(teamMemberships).values({
      teamId: PILOT_TEAM_ID.value,
      userId: outsider.id.value,
      teamRole: 'team_admin',
    })
    expect((await app.inject({ url: readerUrl, headers: otherHeaders })).statusCode).toBe(404)
    expect(
      (await app.inject({ url: `${url}/publication`, headers: otherHeaders })).statusCode
    ).toBe(404)
    const [asset] = await database
      .insert(assets)
      .values({
        chapterReleaseId: releaseId,
        type: 'final',
        pageNumber: 1,
        fileUrl: 's3://fixture/final-page.png',
        fileKey: 'fixture/final-page.png',
        fileSizeBytes: 1,
        mimeType: 'image/png',
        uploadedBy: userId,
      })
      .returning({ id: assets.id })
    if (!asset) throw new Error('Expected the fixture asset')
    expect(
      (await app.inject({ url: `/v1/assets/${asset.id}/url`, headers: otherHeaders })).statusCode
    ).toBe(404)
  }, 20_000)
})
