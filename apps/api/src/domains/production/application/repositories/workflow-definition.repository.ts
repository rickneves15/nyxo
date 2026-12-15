import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'

export abstract class WorkflowDefinitionRepository {
  abstract create(workflow: WorkflowDefinition): Promise<void>
  abstract findById(id: UniqueEntityID): Promise<WorkflowDefinition | null>
}
