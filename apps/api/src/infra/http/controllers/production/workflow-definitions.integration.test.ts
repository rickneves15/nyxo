import type { NestFastifyApplication } from '@nestjs/platform-fastify'
import {
  type CreateWorkflowDefinitionBody,
  type WorkflowStageBody,
  workflowDefinitionListResponseSchema,
  workflowDefinitionSingleResponseSchema,
} from '@nyxo/types/http/production'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'
import type { DB } from '@/infra/database/drizzle/client'
import { ProductionDatabaseFixtures } from '@/test/utils/production-database-fixtures'

const databaseUrl = process.env.IDENTITY_TEST_DATABASE_URL
const qaStage: WorkflowStageBody = { name: 'QA', order: 2, requiredRole: 'qa', isQaStage: true }
const translationStage: WorkflowStageBody = {
  name: 'Translation',
  order: 1,
  requiredRole: 'translator',
  isQaStage: false,
}
const validWorkflow: CreateWorkflowDefinitionBody = {
  name: 'Test Workflow',
  stages: [qaStage, translationStage],
}
const noQa = validWorkflow.stages.map((stage) => ({ ...stage, isQaStage: false }))

describe.skipIf(!databaseUrl)('Production workflow definitions HTTP', () => {
  const password = 'fixture operator password'
  let app: NestFastifyApplication
  let database: DB
  let fixtures: ProductionDatabaseFixtures
  let actorId: UniqueEntityID
  let teamId: UniqueEntityID
  let otherTeamId: UniqueEntityID
  let adminHeaders: { authorization: string }
  let memberHeaders: { authorization: string }

  beforeAll(async () => {
    vi.stubEnv('DATABASE_URL', databaseUrl)
    vi.stubEnv('APP_URL', 'http://localhost:3000')
    vi.stubEnv('JWT_ACCESS_SECRET', 'fixture access secret for workflow HTTP tests')
    vi.stubEnv('JWT_REFRESH_SECRET', 'fixture refresh secret for workflow HTTP tests')
    vi.stubEnv('JWT_ISSUER', undefined)
    vi.stubEnv('JWT_AUDIENCE', undefined)

    const { db } = await import('@/infra/database/drizzle/client.js')
    database = db
    fixtures = new ProductionDatabaseFixtures(db)
    const passwordHash = await PasswordHash.createFromPlain(password)
    const admin = await fixtures.createUser(passwordHash)
    const member = await fixtures.createUser(passwordHash)
    actorId = admin.id
    teamId = await fixtures.createTeam(admin.id)
    otherTeamId = await fixtures.createTeam(member.id)
    await fixtures.addMember(teamId, admin.id, 'team_admin')
    await fixtures.addMember(teamId, member.id, 'member')
    await fixtures.addMember(otherTeamId, member.id, 'team_admin')

    const { createApp } = await import('@/infra/app.js')
    app = await createApp({ logger: false, abortOnError: false })
    await app.init()
    adminHeaders = await login(admin.email.value)
    memberHeaders = await login(member.email.value)
  })

  afterAll(async () => {
    try {
      await app?.close()
    } finally {
      try {
        await fixtures?.cleanup()
      } finally {
        await database?.$client.end()
        vi.unstubAllEnvs()
      }
    }
  })

  async function login(email: string) {
    const response = await app.inject({
      method: 'POST',
      url: '/v1/auth/login',
      payload: { email, password },
    })
    expect(response.statusCode).toBe(200)
    const { accessToken } = loginResponseSchema.parse(response.json())
    return { authorization: `Bearer ${accessToken}` }
  }

  function createWorkflow(
    payload: CreateWorkflowDefinitionBody = validWorkflow,
    ownerTeamId = teamId,
    headers = adminHeaders
  ) {
    return app.inject({
      method: 'POST',
      url: `/v1/teams/${ownerTeamId.value}/workflows`,
      headers,
      payload,
    })
  }

  async function seedWorkflow(ownerTeamId = teamId, headers = adminHeaders) {
    const response = await createWorkflow(validWorkflow, ownerTeamId, headers)
    expect(response.statusCode, response.body).toBe(201)
    return workflowDefinitionSingleResponseSchema.parse(response.json()).data
  }

  it('creates, lists, reads, updates and deletes a workflow through the public routes', async () => {
    const created = await seedWorkflow()
    const foreign = await seedWorkflow(otherTeamId, memberHeaders)
    expect(created).toMatchObject({
      name: validWorkflow.name,
      isDefault: false,
      isActive: true,
      version: 1,
      stages: [
        { name: 'Translation', order: 1, requiredRole: 'translator', isQaStage: false },
        { name: 'QA', order: 2, requiredRole: 'qa', isQaStage: true },
      ],
    })

    const list = await app.inject({
      url: `/v1/teams/${teamId.value}/workflows`,
      headers: adminHeaders,
    })
    expect(list.statusCode).toBe(200)
    const { data } = workflowDefinitionListResponseSchema.parse(list.json())
    expect(data).toContainEqual(created)
    expect(data.map((workflow) => workflow.id)).not.toContain(foreign.id)

    const url = `/v1/workflows/${created.id}`
    const details = await app.inject({ url, headers: adminHeaders })
    expect(details.statusCode).toBe(200)
    expect(workflowDefinitionSingleResponseSchema.parse(details.json()).data).toEqual(created)

    const updated = await app.inject({
      method: 'PATCH',
      url,
      headers: adminHeaders,
      payload: {
        name: 'Updated Workflow',
        isActive: false,
        stages: [
          { name: 'Cleaning', order: 1, requiredRole: 'cleaner', isQaStage: false },
          { name: 'QA Review', order: 2, isQaStage: true },
        ],
      },
    })
    expect(updated.statusCode).toBe(200)
    const stored = await app.inject({ url, headers: adminHeaders })
    expect(stored.statusCode).toBe(200)
    expect(workflowDefinitionSingleResponseSchema.parse(stored.json()).data).toMatchObject({
      id: created.id,
      name: 'Updated Workflow',
      isActive: false,
      version: 2,
      stages: [{ name: 'Cleaning' }, { name: 'QA Review' }],
    })

    const deleted = await app.inject({ method: 'DELETE', url, headers: adminHeaders })
    expect(deleted.statusCode).toBe(204)
    expect(deleted.body).toBe('')
    expect((await app.inject({ url, headers: adminHeaders })).statusCode).toBe(404)
  })

  it.each([
    { stages: noQa, message: 'exactly one QA stage' },
    {
      stages: validWorkflow.stages.map((stage) => ({ ...stage, isQaStage: true })),
      message: 'exactly one QA stage',
    },
    { stages: [{ ...qaStage, order: 3 }, translationStage], message: 'sequential' },
    {
      stages: validWorkflow.stages.map((stage) => ({ ...stage, order: 1 })),
      message: 'order must be unique',
    },
    {
      stages: validWorkflow.stages.map((stage) => ({ ...stage, name: 'Repeated' })),
      message: 'names must be unique',
    },
  ])('rejects stage rules: $message', async ({ stages, message }) => {
    const response = await createWorkflow({ ...validWorkflow, stages })
    expect(response.statusCode).toBe(422)
    expect(response.json()).toMatchObject({
      statusCode: 422,
      message: expect.stringContaining(message),
    })
  })

  it('rejects an invalid body and malformed route IDs before accessing PostgreSQL', async () => {
    expect((await createWorkflow({ name: '', stages: [] })).statusCode).toBe(400)
    for (const url of ['/v1/teams/not-a-uuid/workflows', '/v1/workflows/not-a-uuid']) {
      expect((await app.inject({ url, headers: adminHeaders })).statusCode).toBe(400)
    }
  })

  it('rejects invalid updates without changing the stored workflow', async () => {
    const created = await seedWorkflow()
    const url = `/v1/workflows/${created.id}`
    const response = await app.inject({
      method: 'PATCH',
      url,
      headers: adminHeaders,
      payload: { stages: noQa },
    })
    expect(response.statusCode).toBe(422)
    const stored = await app.inject({ url, headers: adminHeaders })
    expect(workflowDefinitionSingleResponseSchema.parse(stored.json()).data).toEqual(created)
  })

  it('reports a missing workflow on each resource operation', async () => {
    const url = `/v1/workflows/${UniqueEntityID.create().value}`
    for (const method of ['GET', 'PATCH', 'DELETE'] as const) {
      const response = await app.inject({
        method,
        url,
        headers: adminHeaders,
        ...(method === 'PATCH' && { payload: { name: 'Updated' } }),
      })
      expect(response.statusCode).toBe(404)
    }
  })

  it('requires authentication and active team administration on all five operations', async () => {
    const created = await seedWorkflow()
    const collection = `/v1/teams/${teamId.value}/workflows`
    const resource = `/v1/workflows/${created.id}`
    for (const request of [
      { method: 'POST', url: collection, payload: validWorkflow },
      { method: 'GET', url: collection },
      { method: 'GET', url: resource },
      { method: 'PATCH', url: resource, payload: { name: 'Updated' } },
      { method: 'DELETE', url: resource },
    ] as const) {
      expect((await app.inject(request)).statusCode).toBe(401)
      expect((await app.inject({ ...request, headers: memberHeaders })).statusCode).toBe(403)
    }

    const foreign = await seedWorkflow(otherTeamId, memberHeaders)
    expect(
      (await app.inject({ url: `/v1/workflows/${foreign.id}`, headers: adminHeaders })).statusCode
    ).toBe(403)
  })

  it('rejects deletion of a workflow referenced by a non-archived release', async () => {
    const created = await seedWorkflow()
    await fixtures.createRelease({
      teamId: teamId.value,
      workflowDefinitionId: created.id,
      createdBy: actorId.value,
      status: 'draft',
    })
    const url = `/v1/workflows/${created.id}`
    const response = await app.inject({ method: 'DELETE', url, headers: adminHeaders })
    expect(response.statusCode).toBe(409)
    expect(response.json()).toMatchObject({ statusCode: 409, error: 'Conflict' })
    expect((await app.inject({ url, headers: adminHeaders })).statusCode).toBe(200)
  })
})

import { loginResponseSchema } from '@nyxo/types/http/identity'
