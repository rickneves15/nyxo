import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'
import type {
  WorkflowDefinition as WorkflowDefinitionRow,
  WorkflowStage as WorkflowStageRow,
} from '@/infra/database/drizzle/schema/production'
import { toDomainWorkflowStage } from './drizzle-workflow-stage.mapper'

export function toDomainWorkflowDefinition(
  row: WorkflowDefinitionRow,
  stages: WorkflowStageRow[]
): WorkflowDefinition {
  return WorkflowDefinition.create(
    {
      teamId: UniqueEntityID.createFromString(row.teamId),
      name: row.name,
      isDefault: row.isDefault,
      isActive: row.isActive,
      version: row.version,
      stages: stages.map(toDomainWorkflowStage),
      createdAt: row.createdAt,
    },
    UniqueEntityID.createFromString(row.id)
  )
}

export function toDrizzleWorkflowDefinition(workflow: WorkflowDefinition): WorkflowDefinitionRow {
  return {
    id: workflow.id.value,
    teamId: workflow.teamId.value,
    name: workflow.name,
    isDefault: workflow.isDefault,
    isActive: workflow.isActive,
    version: workflow.version,
    createdAt: workflow.createdAt,
  }
}
