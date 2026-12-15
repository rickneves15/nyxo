import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

export enum SerieRole {
  TRANSLATOR = 'translator',
  CLEANER = 'cleaner',
  TYPESETTER = 'typesetter',
  QA = 'qa',
  REDRAWER = 'redrawer',
}

export interface WorkflowStageProps {
  id: UniqueEntityID
  workflowDefinitionId: UniqueEntityID
  name: string
  order: number
  requiredRole: SerieRole | undefined
  isSkippable: boolean
  isQaStage: boolean
}

export interface CreateWorkflowStageProps {
  workflowDefinitionId: UniqueEntityID
  name: string
  order: number
  requiredRole: SerieRole | undefined
  isSkippable: boolean
  isQaStage: boolean
}

export class WorkflowStage extends Entity<WorkflowStageProps> {
  get workflowDefinitionId() {
    return this.props.workflowDefinitionId
  }

  get name() {
    return this.props.name
  }

  get order() {
    return this.props.order
  }

  get requiredRole() {
    return this.props.requiredRole
  }

  get isSkippable() {
    return this.props.isSkippable
  }

  get isQaStage() {
    return this.props.isQaStage
  }

  static create(props: CreateWorkflowStageProps, id?: UniqueEntityID) {
    const stageId = id ?? UniqueEntityID.create()
    return new WorkflowStage({ ...props, id: stageId })
  }
}
