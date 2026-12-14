import { describe, expect, it } from 'vitest'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import { WorkflowValidationError } from '@/domains/production/application/errors/workflow-validation.error'
import { WorkflowDefinitionService } from '@/domains/production/application/services/workflow-definition.service'
import { SerieRole } from '@/domains/production/enterprise/entities/workflow-stage.entity'
import { InMemoryWorkflowDefinitionRepository } from '@/test/repositories/in-memory-workflow-definition-repository'
import { CreateWorkflowDefinitionUseCase } from './create-workflow-definition.use-case'

const request = {
  actorId: UniqueEntityID.create(),
  actorTeamRole: 'team_admin' as const,
  teamId: UniqueEntityID.create(),
  name: 'Test Workflow',
  stages: [
    { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
    { name: 'QA', order: 2, requiredRole: SerieRole.QA, isQaStage: true },
  ],
}

describe('CreateWorkflowDefinitionUseCase', () => {
  it('persists a valid workflow and links its stages to the created definition', async () => {
    const repository = new InMemoryWorkflowDefinitionRepository()
    const useCase = new CreateWorkflowDefinitionUseCase(repository, new WorkflowDefinitionService())

    const result = await useCase.execute(request)

    expect(result.isRight()).toBe(true)
    const [stored] = await repository.findByTeamId(request.teamId)
    expect(stored?.name).toBe(request.name)
    expect(stored?.stages.map((stage) => stage.workflowDefinitionId)).toEqual([
      stored?.id,
      stored?.id,
    ])
  })

  it.each([
    { update: { actorTeamRole: 'member' as const }, error: UnauthorizedWorkflowAccessError },
    { update: { stages: [] }, error: WorkflowValidationError },
  ])('rejects $error.name without persisting a workflow', async ({ update, error }) => {
    const repository = new InMemoryWorkflowDefinitionRepository()
    const useCase = new CreateWorkflowDefinitionUseCase(repository, new WorkflowDefinitionService())

    const result = await useCase.execute({ ...request, ...update })

    expect(result.isLeft()).toBe(true)
    expect(result.value).toBeInstanceOf(error)
    expect(await repository.findByTeamId(request.teamId)).toEqual([])
  })
})
