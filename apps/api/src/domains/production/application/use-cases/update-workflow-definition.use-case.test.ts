import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import { WorkflowValidationError } from '@/domains/production/application/errors/workflow-validation.error'
import { WorkflowDefinitionService } from '@/domains/production/application/services/workflow-definition.service'
import { UpdateWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/update-workflow-definition.use-case'
import { SerieRole } from '@/domains/production/enterprise/entities/workflow-stage.entity'
import { makeWorkflowDefinition } from '@/test/factories/make-workflow-definition'
import { InMemoryWorkflowDefinitionRepository } from '@/test/repositories/in-memory-workflow-definition-repository'

describe('UpdateWorkflowDefinitionUseCase', () => {
  let repository: InMemoryWorkflowDefinitionRepository
  let useCase: UpdateWorkflowDefinitionUseCase

  const teamId = UniqueEntityID.create()
  const actorId = UniqueEntityID.create()
  const otherTeamId = UniqueEntityID.create()

  beforeEach(() => {
    repository = new InMemoryWorkflowDefinitionRepository()
    useCase = new UpdateWorkflowDefinitionUseCase(repository, new WorkflowDefinitionService())
  })

  it('should update workflow name when actor is team_admin', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    await repository.create(workflow)

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId: workflow.id,
      teamId,
      name: 'Updated Name',
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.workflow.name).toBe('Updated Name')
      expect(result.value.workflow.version).toBe(2)
    }
  })

  it('should update workflow isActive when actor is team_admin', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    await repository.create(workflow)

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId: workflow.id,
      teamId,
      isActive: false,
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.workflow.isActive).toBe(false)
      expect(result.value.workflow.version).toBe(2)
    }
  })

  it('should update stages when provided', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    await repository.create(workflow)

    const newStages = [
      { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
      { name: 'Cleaning', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
      { name: 'QA', order: 3, requiredRole: SerieRole.QA, isQaStage: true },
    ]

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId: workflow.id,
      teamId,
      stages: newStages,
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.workflow.stages).toHaveLength(3)
      expect(result.value.workflow.version).toBe(2)
    }
  })

  it('should return error when actor is not team_admin', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    await repository.create(workflow)

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'member',
      workflowId: workflow.id,
      teamId,
      name: 'Updated',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(UnauthorizedWorkflowAccessError)
    }
  })

  it('should return error when workflow does not exist', async () => {
    const workflowId = UniqueEntityID.create()

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId,
      teamId,
      name: 'Updated',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(WorkflowNotFoundError)
    }
  })

  it('should return error when workflow belongs to different team', async () => {
    const workflow = makeWorkflowDefinition(otherTeamId)
    await repository.create(workflow)

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId: workflow.id,
      teamId,
      name: 'Updated',
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(UnauthorizedWorkflowAccessError)
    }
  })

  it('should return error when new stages are invalid (no QA stage)', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    await repository.create(workflow)

    const invalidStages = [
      { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
      { name: 'Cleaning', order: 2, requiredRole: SerieRole.CLEANER, isQaStage: false },
    ]

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId: workflow.id,
      teamId,
      stages: invalidStages,
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(WorkflowValidationError)
      expect(result.value.message).toContain('exactly one QA stage')
    }
  })

  it('preserves the existing default when updating another workflow', async () => {
    const defaultWorkflow = makeWorkflowDefinition(teamId, { isDefault: true })
    const customWorkflow = makeWorkflowDefinition(teamId)
    await repository.create(defaultWorkflow)
    await repository.create(customWorkflow)

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId: customWorkflow.id,
      teamId,
      name: 'Updated',
    })

    expect(result.isRight()).toBe(true)
    expect((await repository.findDefaultByTeamId(teamId))?.id).toEqual(defaultWorkflow.id)
  })
})
