import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'
import { WorkflowDefinitionService } from '@/domains/production/application/services/workflow-definition.service'
import { SerieRole } from '@/domains/production/enterprise/entities/workflow-stage.entity'
import type { DB } from '@/infra/database/drizzle/client'
import { makeWorkflowDefinition } from '@/test/factories/make-workflow-definition'
import { ProductionDatabaseFixtures } from '@/test/utils/production-database-fixtures'
import type { DrizzleTeamMembershipRepository } from './drizzle-team-membership.repository'
import type { DrizzleWorkflowDefinitionRepository } from './drizzle-workflow-definition.repository'

const databaseUrl = process.env.IDENTITY_TEST_DATABASE_URL

describe.skipIf(!databaseUrl)('Production repositories on PostgreSQL', () => {
  let database: DB
  let fixtures: ProductionDatabaseFixtures
  let ownerId: UniqueEntityID
  let teamId: UniqueEntityID
  let otherTeamId: UniqueEntityID
  let workflows: DrizzleWorkflowDefinitionRepository
  let memberships: DrizzleTeamMembershipRepository

  beforeAll(async () => {
    vi.stubEnv('DATABASE_URL', databaseUrl)
    const [{ db }, { DrizzleWorkflowDefinitionRepository }, { DrizzleTeamMembershipRepository }] =
      await Promise.all([
        import('@/infra/database/drizzle/client.js'),
        import('./drizzle-workflow-definition.repository.js'),
        import('./drizzle-team-membership.repository.js'),
      ])
    database = db
    workflows = new DrizzleWorkflowDefinitionRepository(db)
    memberships = new DrizzleTeamMembershipRepository(db)
    fixtures = new ProductionDatabaseFixtures(db)

    const passwordHash = await PasswordHash.createFromPlain('fixture repository password')
    const owner = await fixtures.createUser(passwordHash)
    ownerId = owner.id
    teamId = await fixtures.createTeam(ownerId)
    otherTeamId = await fixtures.createTeam(ownerId)
  })

  afterAll(async () => {
    try {
      await fixtures?.cleanup()
    } finally {
      await database?.$client.end()
      vi.unstubAllEnvs()
    }
  })

  it('round-trips workflow stages, scopes list results to the team and deletes a workflow', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    const foreign = makeWorkflowDefinition(otherTeamId)
    await workflows.create(workflow)
    await workflows.create(foreign)

    expect(await workflows.findById(workflow.id)).toEqual(workflow)
    const list = await workflows.findByTeamId(teamId)
    expect(list).toContainEqual(workflow)
    expect(list.map((item) => item.id.value)).not.toContain(foreign.id.value)

    await workflows.delete(workflow.id)
    expect(await workflows.existsById(workflow.id)).toBe(false)
    expect(await workflows.findById(workflow.id)).toBeNull()
    expect(await workflows.findById(foreign.id)).toEqual(foreign)
  })

  it('persists a workflow edit with its replacement stages', async () => {
    const original = makeWorkflowDefinition(teamId)
    await workflows.create(original)
    const updated = new WorkflowDefinitionService().updateWorkflowDefinition(original, {
      name: 'Revised workflow',
      isActive: false,
      stages: [
        { name: 'Cleaning', order: 1, requiredRole: SerieRole.CLEANER, isQaStage: false },
        { name: 'QA Review', order: 2, requiredRole: undefined, isQaStage: true },
      ],
    })

    await workflows.save(updated)
    expect(await workflows.findById(original.id)).toEqual(updated)
  })

  it('changes only the same team’s default and rolls back when stage insertion fails', async () => {
    const first = makeWorkflowDefinition(teamId, { isDefault: true })
    const foreign = makeWorkflowDefinition(otherTeamId, { isDefault: true })
    const next = makeWorkflowDefinition(teamId, { isDefault: true })
    await workflows.create(first)
    await workflows.create(foreign)
    await workflows.create(next)

    expect((await workflows.findById(first.id))?.isDefault).toBe(false)
    expect((await workflows.findDefaultByTeamId(teamId))?.id).toEqual(next.id)
    expect((await workflows.findDefaultByTeamId(otherTeamId))?.id).toEqual(foreign.id)

    const invalid = makeWorkflowDefinition(teamId, { isDefault: true }, [
      { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
      { name: 'QA', order: 1, requiredRole: SerieRole.QA, isQaStage: true },
    ])
    await expect(workflows.create(invalid)).rejects.toMatchObject({ cause: { code: '23505' } })
    expect(await workflows.findById(invalid.id)).toBeNull()
    expect((await workflows.findDefaultByTeamId(teamId))?.id).toEqual(next.id)
  })

  it('counts draft releases as in use and excludes archived releases', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    await workflows.create(workflow)
    const releaseId = await fixtures.createRelease({
      teamId: teamId.value,
      workflowDefinitionId: workflow.id.value,
      createdBy: ownerId.value,
      status: 'draft',
    })

    expect(await workflows.isInUseByNonArchivedRelease(workflow.id)).toBe(true)
    await fixtures.archiveRelease(releaseId)
    expect(await workflows.isInUseByNonArchivedRelease(workflow.id)).toBe(false)
  })

  it('returns only active memberships for the requested user and team', async () => {
    await fixtures.addMember(teamId, ownerId, 'team_admin')
    await fixtures.addMember(otherTeamId, ownerId, 'member', 'removed')

    expect(await memberships.findByUserIdAndTeamId(ownerId, teamId)).toEqual({ role: 'team_admin' })
    expect(await memberships.findByUserIdAndTeamId(ownerId, otherTeamId)).toBeNull()
    expect(await memberships.findByUserIdAndTeamId(UniqueEntityID.create(), teamId)).toBeNull()
    expect(await memberships.findByUserIdAndTeamId(ownerId, UniqueEntityID.create())).toBeNull()
  })
})
