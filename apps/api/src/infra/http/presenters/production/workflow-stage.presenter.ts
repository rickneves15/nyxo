import type {
  SerieRole,
  WorkflowStage,
} from '@/domains/production/enterprise/entities/workflow-stage.entity'

export interface WorkflowStageViewModel {
  id: string
  name: string
  order: number
  requiredRole: SerieRole | undefined
  isSkippable: boolean
  isQaStage: boolean
}

export class WorkflowStagePresenter {
  static toViewModel(stage: WorkflowStage): WorkflowStageViewModel {
    return {
      id: stage.id.toString(),
      name: stage.name,
      order: stage.order,
      requiredRole: stage.requiredRole,
      isSkippable: stage.isSkippable,
      isQaStage: stage.isQaStage,
    }
  }

  static toViewModelList(stages: WorkflowStage[]): WorkflowStageViewModel[] {
    return stages.map(this.toViewModel)
  }
}
