import { type Either, left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { FixedPilotWorkflowError } from '@/domains/production/application/errors/fixed-pilot-workflow.error'
import { UnauthorizedWorkflowAccessError } from '@/domains/production/application/errors/unauthorized-workflow-access.error'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import { WorkflowValidationError } from '@/domains/production/application/errors/workflow-validation.error'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import type {
  WorkflowDefinitionService,
  WorkflowStageInput,
} from '@/domains/production/application/services/workflow-definition.service'
import type { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'
import { PILOT_TEAM_ID } from '@/domains/production/enterprise/pilot-workflow-ids'

export interface UpdateWorkflowDefinitionRequest {
  actorId: UniqueEntityID
  actorTeamRole: 'team_admin' | 'member'
  workflowId: UniqueEntityID
  teamId: UniqueEntityID
  name?: string
  isActive?: boolean
  stages?: WorkflowStageInput[]
}

export type UpdateWorkflowDefinitionResponse = Either<
  | WorkflowValidationError
  | WorkflowNotFoundError
  | UnauthorizedWorkflowAccessError
  | FixedPilotWorkflowError,
  { workflow: WorkflowDefinition }
>

export class UpdateWorkflowDefinitionUseCase {
  constructor(
    private workflowDefinitionRepository: WorkflowDefinitionRepository,
    private workflowDefinitionService: WorkflowDefinitionService
  ) {}

  async execute(
    request: UpdateWorkflowDefinitionRequest
  ): Promise<UpdateWorkflowDefinitionResponse> {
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

    try {
      const updates: { name?: string; isActive?: boolean; stages?: WorkflowStageInput[] } = {}
      if (request.name !== undefined) updates.name = request.name
      if (request.isActive !== undefined) updates.isActive = request.isActive
      if (request.stages !== undefined) updates.stages = request.stages

      const updatedWorkflow = this.workflowDefinitionService.updateWorkflowDefinition(
        workflow,
        updates
      )

      if (updatedWorkflow.isDefault && !workflow.isDefault) {
        const existingDefault = await this.workflowDefinitionRepository.findDefaultByTeamId(
          request.teamId
        )
        if (existingDefault && !existingDefault.id.equals(workflow.id)) {
          // The repository's save method handles unsetting the existing default
        }
      }

      await this.workflowDefinitionRepository.save(updatedWorkflow)

      return right({ workflow: updatedWorkflow })
    } catch (error) {
      if (error instanceof WorkflowValidationError) {
        return left(error)
      }
      throw error
    }
  }
}
