import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import { GetWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/get-workflow-definition.use-case'
import { makeWorkflowDefinition } from '@/test/factories/make-workflow-definition'
import { InMemoryWorkflowDefinitionRepository } from '@/test/repositories/in-memory-workflow-definition-repository'

describe('GetWorkflowDefinitionUseCase', () => {
  let repository: InMemoryWorkflowDefinitionRepository
  let useCase: GetWorkflowDefinitionUseCase

  const teamId = UniqueEntityID.create()
  const actorId = UniqueEntityID.create()
  const otherTeamId = UniqueEntityID.create()

  beforeEach(() => {
    repository = new InMemoryWorkflowDefinitionRepository()
    useCase = new GetWorkflowDefinitionUseCase(repository)
  })

  it('should return workflow when actor is team_admin and workflow belongs to team', async () => {
    const workflow = makeWorkflowDefinition(teamId)

    await repository.create(workflow)

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId: workflow.id,
      teamId,
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.workflow.id.equals(workflow.id)).toBe(true)
      expect(result.value.workflow.name).toBe('Test Workflow')
    }
  })

  it('should return error when actor is not team_admin', async () => {
    const workflowId = UniqueEntityID.create()

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'member',
      workflowId,
      teamId,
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
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(UnauthorizedWorkflowAccessError)
    }
  })
})
