import { type Either, left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import { WorkflowInUseError } from '@/domains/production/application/errors/workflow-in-use.error'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'

export interface DeleteWorkflowDefinitionRequest {
  actorId: UniqueEntityID
  actorTeamRole: 'team_admin' | 'member'
  workflowId: UniqueEntityID
  teamId: UniqueEntityID
}

export type DeleteWorkflowDefinitionResponse = Either<
  WorkflowNotFoundError | WorkflowInUseError | UnauthorizedWorkflowAccessError,
  void
>

export class DeleteWorkflowDefinitionUseCase {
  constructor(private workflowDefinitionRepository: WorkflowDefinitionRepository) {}

  async execute(
    request: DeleteWorkflowDefinitionRequest
  ): Promise<DeleteWorkflowDefinitionResponse> {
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

    const inUse = await this.workflowDefinitionRepository.isInUseByNonArchivedRelease(
      request.workflowId
    )
    if (inUse) {
      return left(new WorkflowInUseError(request.workflowId.toString()))
    }

    await this.workflowDefinitionRepository.delete(request.workflowId)

    return right(undefined)
  }
}
