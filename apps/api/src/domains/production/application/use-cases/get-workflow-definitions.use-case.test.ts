import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import { GetWorkflowDefinitionsUseCase } from '@/domains/production/application/use-cases/get-workflow-definitions.use-case'
import { makeWorkflowDefinition } from '@/test/factories/make-workflow-definition'
import { InMemoryWorkflowDefinitionRepository } from '@/test/repositories/in-memory-workflow-definition-repository'

describe('GetWorkflowDefinitionsUseCase', () => {
  let repository: InMemoryWorkflowDefinitionRepository
  let useCase: GetWorkflowDefinitionsUseCase

  const teamId = UniqueEntityID.create()
  const actorId = UniqueEntityID.create()

  beforeEach(() => {
    repository = new InMemoryWorkflowDefinitionRepository()
    useCase = new GetWorkflowDefinitionsUseCase(repository)
  })

  it('should return workflows when actor is team_admin', async () => {
    const first = makeWorkflowDefinition(teamId, { name: 'Workflow 1', isDefault: true })
    const second = makeWorkflowDefinition(teamId, { name: 'Workflow 2' })
    await repository.create(first)
    await repository.create(second)
    await repository.create(makeWorkflowDefinition(UniqueEntityID.create()))

    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      teamId,
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.workflows).toEqual([first, second])
    }
  })

  it('should return error when actor is not team_admin', async () => {
    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'member',
      teamId,
    })

    expect(result.isLeft()).toBe(true)
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(UnauthorizedWorkflowAccessError)
    }
  })

  it('should return empty array when team has no workflows', async () => {
    const result = await useCase.execute({
      actorId,
      actorTeamRole: 'team_admin',
      teamId,
    })

    expect(result.isRight()).toBe(true)
    if (result.isRight()) {
      expect(result.value.workflows).toHaveLength(0)
    }
  })
})
