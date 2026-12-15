import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import type { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'

export class InMemoryWorkflowDefinitionRepository implements WorkflowDefinitionRepository {
  private readonly workflows = new Map<string, WorkflowDefinition>()
  private readonly inUseIds = new Set<string>()

  async create(workflow: WorkflowDefinition) {
    await this.save(workflow)
  }

  async save(workflow: WorkflowDefinition) {
    this.workflows.set(workflow.id.value, workflow)
  }

  async findById(id: UniqueEntityID) {
    return this.workflows.get(id.value) ?? null
  }

  async findByTeamId(teamId: UniqueEntityID) {
    return [...this.workflows.values()].filter((workflow) => workflow.teamId.equals(teamId))
  }

  async findDefaultByTeamId(teamId: UniqueEntityID) {
    const workflows = await this.findByTeamId(teamId)
    return workflows.find((workflow) => workflow.isDefault) ?? null
  }

  async delete(id: UniqueEntityID) {
    this.workflows.delete(id.value)
  }

  async existsById(id: UniqueEntityID) {
    return this.workflows.has(id.value)
  }

  async isInUseByNonArchivedRelease(id: UniqueEntityID) {
    return this.inUseIds.has(id.value)
  }

  markInUse(id: UniqueEntityID) {
    this.inUseIds.add(id.value)
  }
}
