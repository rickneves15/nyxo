import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import {
  PILOT_TEAM_ID,
  PILOT_WORKFLOW_ID,
} from '@/domains/production/enterprise/pilot-workflow-ids'
import { SerieRole, WorkflowStage } from './workflow-stage.entity'

export const PILOT_WORKFLOW_STAGES = [
  { name: 'Draft', requiredRole: undefined, isQaStage: false },
  { name: 'Translation', requiredRole: SerieRole.TRANSLATOR, isQaStage: false },
  { name: 'Cleaning', requiredRole: SerieRole.CLEANER, isQaStage: false },
  { name: 'Typesetting', requiredRole: SerieRole.TYPESETTER, isQaStage: false },
  { name: 'QA', requiredRole: SerieRole.QA, isQaStage: true },
  { name: 'Approved', requiredRole: undefined, isQaStage: false },
  { name: 'Published', requiredRole: undefined, isQaStage: false },
] as const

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

  static createPilot() {
    return new WorkflowDefinition({
      id: PILOT_WORKFLOW_ID,
      teamId: PILOT_TEAM_ID,
      name: 'Solo Pilot Workflow',
      isDefault: true,
      isActive: true,
      version: 1,
      stages: PILOT_WORKFLOW_STAGES.map((stage, order) =>
        WorkflowStage.create({
          ...stage,
          workflowDefinitionId: PILOT_WORKFLOW_ID,
          order,
          isSkippable: false,
        })
      ),
      createdAt: new Date(),
    })
  }
}
