import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import { WorkflowInUseError } from '@/domains/production/application/errors/workflow-in-use.error'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import { DeleteWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/delete-workflow-definition.use-case'
import { makeWorkflowDefinition } from '@/test/factories/make-workflow-definition'
import { InMemoryWorkflowDefinitionRepository } from '@/test/repositories/in-memory-workflow-definition-repository'

describe('DeleteWorkflowDefinitionUseCase', () => {
  let repository: InMemoryWorkflowDefinitionRepository
  let useCase: DeleteWorkflowDefinitionUseCase

  const teamId = UniqueEntityID.create()
  const actorId = UniqueEntityID.create()
  const otherTeamId = UniqueEntityID.create()

  beforeEach(() => {
    repository = new InMemoryWorkflowDefinitionRepository()
    useCase = new DeleteWorkflowDefinitionUseCase(repository)
  })

  it('should delete workflow when actor is team_admin and workflow is not in use', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    await repository.create(workflow)

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId: workflow.id,
      teamId,
    })

    expect(result.isRight()).toBe(true)
    const exists = await repository.existsById(workflow.id)
    expect(exists).toBe(false)
  })

  it('should return error when actor is not team_admin', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    await repository.create(workflow)

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'member',
      workflowId: workflow.id,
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

  it('should return error when workflow is in use by non-archived release', async () => {
    const workflow = makeWorkflowDefinition(teamId)
    await repository.create(workflow)
    repository.markInUse(workflow.id)

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      workflowId: workflow.id,
      teamId,
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(WorkflowInUseError)
    }
  })
})
