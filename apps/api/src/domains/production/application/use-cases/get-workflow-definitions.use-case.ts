import { type Either, left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import type { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'

export interface GetWorkflowDefinitionsRequest {
  actorId: UniqueEntityID
  actorTeamRole: 'team_admin' | 'member'
  teamId: UniqueEntityID
}

export type GetWorkflowDefinitionsResponse = Either<
  UnauthorizedWorkflowAccessError,
  { workflows: WorkflowDefinition[] }
>

export class GetWorkflowDefinitionsUseCase {
  constructor(private workflowDefinitionRepository: WorkflowDefinitionRepository) {}

  async execute(request: GetWorkflowDefinitionsRequest): Promise<GetWorkflowDefinitionsResponse> {
    if (request.actorTeamRole !== 'team_admin') {
      return left(new UnauthorizedWorkflowAccessError())
    }

    const workflows = await this.workflowDefinitionRepository.findByTeamId(request.teamId)

    return right({ workflows })
  }
}
