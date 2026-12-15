import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { WorkflowValidationError } from '@/domains/production/application/errors/workflow-validation.error'
import { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'
import {
  type SerieRole,
  WorkflowStage,
} from '@/domains/production/enterprise/entities/workflow-stage.entity'

export interface WorkflowStageInput {
  name: string
  order: number
  requiredRole: SerieRole | undefined
  isQaStage: boolean
}

export class WorkflowDefinitionService {
  validateStages(stages: WorkflowStageInput[]): void {
    if (stages.length < 2) {
      throw new WorkflowValidationError('Workflow must have at least 2 stages')
    }

    const qaStages = stages.filter((s) => s.isQaStage)
    if (qaStages.length !== 1) {
      throw new WorkflowValidationError('Workflow must have exactly one QA stage')
    }

    const orders = stages.map((s) => s.order)
    const uniqueOrders = new Set(orders)
    if (uniqueOrders.size !== orders.length) {
      throw new WorkflowValidationError('Stage order must be unique')
    }

    const sortedOrders = [...orders].sort((a, b) => a - b)
    for (let i = 0; i < sortedOrders.length; i++) {
      if (sortedOrders[i] !== i + 1) {
        throw new WorkflowValidationError(
          'Stage order must be sequential starting at 1 with no gaps or repeats'
        )
      }
    }

    const uniqueNames = new Set(stages.map((s) => s.name))
    if (uniqueNames.size !== stages.length) {
      throw new WorkflowValidationError('Stage names must be unique')
    }
  }

  createWorkflowDefinition(
    teamId: UniqueEntityID,
    name: string,
    stagesInput: WorkflowStageInput[],
    isDefault = false,
    id?: UniqueEntityID
  ): WorkflowDefinition {
    this.validateStages(stagesInput)

    const workflowId = id ?? UniqueEntityID.create()

    const stages = stagesInput.map((input) =>
      WorkflowStage.create({
        workflowDefinitionId: workflowId,
        name: input.name,
        order: input.order,
        requiredRole: input.requiredRole ?? undefined,
        isSkippable: false,
        isQaStage: input.isQaStage,
      })
    )

    return WorkflowDefinition.create(
      {
        teamId,
        name,
        isDefault,
        isActive: true,
        version: 1,
        stages,
        createdAt: new Date(),
      },
      workflowId
    )
  }

  updateWorkflowDefinition(
    workflow: WorkflowDefinition,
    updates: { name?: string; isActive?: boolean; stages?: WorkflowStageInput[] }
  ): WorkflowDefinition {
    const newStages =
      updates.stages ??
      workflow.stages.map((s) => ({
        name: s.name,
        order: s.order,
        requiredRole: s.requiredRole ?? undefined,
        isQaStage: s.isQaStage,
      }))

    if (updates.stages) {
      this.validateStages(newStages)
    }

    const workflowId = workflow.id
    const stages = newStages.map((input) =>
      WorkflowStage.create({
        workflowDefinitionId: workflowId,
        name: input.name,
        order: input.order,
        requiredRole: input.requiredRole ?? undefined,
        isSkippable: false,
        isQaStage: input.isQaStage,
      })
    )

    return WorkflowDefinition.create(
      {
        teamId: workflow.teamId,
        name: updates.name ?? workflow.name,
        isDefault: workflow.isDefault,
        isActive: updates.isActive ?? workflow.isActive,
        version: workflow.version + 1,
        stages,
        createdAt: workflow.createdAt,
      },
      workflowId
    )
  }
}
