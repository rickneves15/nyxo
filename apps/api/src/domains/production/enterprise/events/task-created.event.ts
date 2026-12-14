import { DomainEvent } from '@/core/events/domain-event'
import type { Task } from '@/domains/production/enterprise/entities/task.entity'

export class TaskCreatedEvent extends DomainEvent {
  constructor(task: Task) {
    super('production.task.created', task.id, {
      chapterReleaseId: task.chapterReleaseId.value,
      workflowStageId: task.workflowStageId.value,
      assigneeId: task.assigneeId.value,
    })
  }
}
