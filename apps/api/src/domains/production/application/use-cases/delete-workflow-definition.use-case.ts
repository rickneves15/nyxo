import { type Either, left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { FixedPilotWorkflowError } from '@/domains/production/application/errors/fixed-pilot-workflow.error'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import { WorkflowInUseError } from '@/domains/production/application/errors/workflow-in-use.error'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import { PILOT_TEAM_ID } from '@/domains/production/enterprise/pilot-workflow-ids'

export interface DeleteWorkflowDefinitionRequest {
  actorId: UniqueEntityID
  actorTeamRole: 'team_admin' | 'member'
  workflowId: UniqueEntityID
  teamId: UniqueEntityID
}

export type DeleteWorkflowDefinitionResponse = Either<
  | WorkflowNotFoundError
  | WorkflowInUseError
  | UnauthorizedWorkflowAccessError
  | FixedPilotWorkflowError,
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
    if (workflow.teamId.equals(PILOT_TEAM_ID)) {
      return left(new FixedPilotWorkflowError())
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
