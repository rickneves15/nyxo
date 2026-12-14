import { type Either, left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import type { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'

export interface GetWorkflowDefinitionRequest {
  actorId: UniqueEntityID
  actorTeamRole: 'team_admin' | 'member'
  workflowId: UniqueEntityID
  teamId: UniqueEntityID
}

export type GetWorkflowDefinitionResponse = Either<
  WorkflowNotFoundError | UnauthorizedWorkflowAccessError,
  { workflow: WorkflowDefinition }
>

export class GetWorkflowDefinitionUseCase {
  constructor(private workflowDefinitionRepository: WorkflowDefinitionRepository) {}

  async execute(request: GetWorkflowDefinitionRequest): Promise<GetWorkflowDefinitionResponse> {
    if (request.actorTeamRole !== 'team_admin') {
      return left(new UnauthorizedWorkflowAccessError())
    }

    const workflow = await this.workflowDefinitionRepository.findById(request.workflowId)

    if (!workflow) {
      return left(new WorkflowNotFoundError(request.workflowId.toString()))
    }

    if (!workflow.teamId.equals(request.teamId)) {
      return left(new UnauthorizedWorkflowAccessError())
    }

    return right({ workflow })
  }
}
