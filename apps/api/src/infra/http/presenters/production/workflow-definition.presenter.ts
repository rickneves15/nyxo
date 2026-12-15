import type { WorkflowDefinitionViewModel } from '@nyxo/types/http/production'
import type { WorkflowDefinition } from '@/domains/production/enterprise/entities/workflow-definition.entity'
import { WorkflowStagePresenter } from './workflow-stage.presenter'

export class WorkflowDefinitionPresenter {
  static toViewModel(workflow: WorkflowDefinition): WorkflowDefinitionViewModel {
    return {
      id: workflow.id.toString(),
      name: workflow.name,
      isDefault: workflow.isDefault,
      isActive: workflow.isActive,
      version: workflow.version,
      stages: WorkflowStagePresenter.toViewModelList(workflow.stages),
      createdAt: workflow.createdAt.toISOString(),
    }
  }

  static toViewModelList(workflows: WorkflowDefinition[]): WorkflowDefinitionViewModel[] {
    return workflows.map(this.toViewModel)
  }
}
