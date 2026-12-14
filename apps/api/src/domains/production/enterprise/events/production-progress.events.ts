import { DomainEvent } from '@/core/events/domain-event'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

export class TaskCompletedEvent extends DomainEvent {
  constructor(taskId: UniqueEntityID, chapterReleaseId: string, workflowStageId: string) {
    super('production.task.completed', taskId, { chapterReleaseId, workflowStageId })
  }
}

export class StageAdvancedEvent extends DomainEvent {
  constructor(releaseId: string, fromStageId: string, toStageId: string) {
    super('production.stage.advanced', UniqueEntityID.createFromString(releaseId), {
      fromStageId,
      toStageId,
    })
  }
}
