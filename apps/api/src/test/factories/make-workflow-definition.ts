import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { WorkflowStageInput } from '@/domains/production/application/services/workflow-definition.service'
import {
  WorkflowDefinition,
  type WorkflowDefinitionProps,
} from '@/domains/production/enterprise/entities/workflow-definition.entity'
import {
  SerieRole,
  WorkflowStage,
} from '@/domains/production/enterprise/entities/workflow-stage.entity'

export function makeWorkflowDefinition(
  teamId: UniqueEntityID,
  overrides: Partial<Omit<WorkflowDefinitionProps, 'id' | 'teamId' | 'stages'>> = {},
  stageInputs: WorkflowStageInput[] = [
    { name: 'Translation', order: 1, requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
    { name: 'QA', order: 2, requiredRole: SerieRole.QA, isQaStage: true },
  ]
) {
  const id = UniqueEntityID.create()
  return WorkflowDefinition.create(
    {
      teamId,
      name: 'Test Workflow',
      isDefault: false,
      isActive: true,
      version: 1,
      createdAt: new Date(),
      ...overrides,
      stages: stageInputs.map((stage) =>
        WorkflowStage.create({ ...stage, workflowDefinitionId: id, isSkippable: false })
      ),
    },
    id
  )
}
