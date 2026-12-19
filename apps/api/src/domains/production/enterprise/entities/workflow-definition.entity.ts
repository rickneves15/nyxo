import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { SerieRole, type WorkflowStage } from './workflow-stage.entity'

export const DEFAULT_WORKFLOW_STAGES = [
  { name: 'Draft', requiredRole: undefined, isQaStage: false },
  { name: 'Translation', requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
  { name: 'Cleaning', requiredRole: SerieRole.CLEANER, isQaStage: false },
  { name: 'Typesetting', requiredRole: SerieRole.TYPESETTER, isQaStage: false },
  { name: 'QA', requiredRole: SerieRole.QA, isQaStage: true },
  { name: 'Approved', requiredRole: undefined, isQaStage: false },
  { name: 'Published', requiredRole: undefined, isQaStage: false },
] as const

export function matchesProductionStages(
  stages: readonly { name: string; order: number; isQaStage?: boolean }[]
) {
  return (
    stages.length === DEFAULT_WORKFLOW_STAGES.length &&
    stages.every((stage, order) => {
      const expected = DEFAULT_WORKFLOW_STAGES[order]
      return (
        stage.order === order &&
        stage.name === expected?.name &&
        (stage.isQaStage === undefined || stage.isQaStage === expected.isQaStage)
      )
    })
  )
}

export interface WorkflowDefinitionProps {
  id: UniqueEntityID
  teamId: UniqueEntityID
  name: string
  isDefault: boolean
  isActive: boolean
  version: number
  stages: WorkflowStage[]
  createdAt: Date
}

export class WorkflowDefinition extends Entity<WorkflowDefinitionProps> {
  get teamId() {
    return this.props.teamId
  }

  get name() {
    return this.props.name
  }

  get isDefault() {
    return this.props.isDefault
  }

  get isActive() {
    return this.props.isActive
  }

  get version() {
    return this.props.version
  }

  get stages() {
    return [...this.props.stages].sort((a, b) => a.order - b.order)
  }

  get createdAt() {
    return this.props.createdAt
  }

  get qaStage() {
    return this.props.stages.find((stage) => stage.isQaStage)
  }

  static create(props: Omit<WorkflowDefinitionProps, 'id'>, id?: UniqueEntityID) {
    const workflowId = id ?? UniqueEntityID.create()
    return new WorkflowDefinition({ ...props, id: workflowId })
  }
}
