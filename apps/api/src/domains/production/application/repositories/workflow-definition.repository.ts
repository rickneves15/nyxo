import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'

export abstract class WorkflowDefinitionRepository {
  abstract create(workflow: WorkflowDefinition): Promise<void>
  abstract findById(id: UniqueEntityID): Promise<WorkflowDefinition | null>
  abstract findByTeamId(teamId: UniqueEntityID): Promise<WorkflowDefinition[]>
  abstract findDefaultByTeamId(teamId: UniqueEntityID): Promise<WorkflowDefinition | null>
  abstract save(workflow: WorkflowDefinition): Promise<void>
  abstract delete(id: UniqueEntityID): Promise<void>
  abstract existsById(id: UniqueEntityID): Promise<boolean>
  abstract isInUseByNonArchivedRelease(id: UniqueEntityID): Promise<boolean>
}
