import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import {
  SerieRole,
  WorkflowStage,
} from '@/domains/production/enterprise/entities/workflow-stage.entity'
import type { WorkflowStage as WorkflowStageRow } from '@/infra/database/drizzle/schema/production'

const roles = {
  translator: SerieRole.TRANSLATOR,
  cleaner: SerieRole.CLEANER,
  typesetter: SerieRole.TYPESETTER,
  qa: SerieRole.QA,
  redrawer: SerieRole.REDRAWER,
} satisfies Record<NonNullable<WorkflowStageRow['requiredRole']>, SerieRole>

export function toDomainWorkflowStage(row: WorkflowStageRow): WorkflowStage {
  return WorkflowStage.create(
    {
      workflowDefinitionId: UniqueEntityID.createFromString(row.workflowDefinitionId),
      name: row.name,
      order: row.order,
      requiredRole: row.requiredRole ? roles[row.requiredRole] : undefined,
      isSkippable: row.isSkippable,
      isQaStage: row.isQaStage,
    },
    UniqueEntityID.createFromString(row.id)
  )
}

export function toDrizzleWorkflowStage(
  stage: WorkflowStage,
  workflowId: UniqueEntityID
): WorkflowStageRow {
  return {
    id: stage.id.value,
    workflowDefinitionId: workflowId.value,
    name: stage.name,
    order: stage.order,
    requiredRole: stage.requiredRole ?? null,
    isSkippable: stage.isSkippable,
    isQaStage: stage.isQaStage,
  }
}
