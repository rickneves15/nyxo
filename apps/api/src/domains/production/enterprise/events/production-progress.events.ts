import { DomainEvent } from '@/core/events/domain-event'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { QaReview } from '@/domains/production/enterprise/entities/qa-review'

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

export class QaDecisionRecordedEvent extends DomainEvent {
  constructor(review: QaReview) {
    super(`production.release.${review.decision}`, review.chapterReleaseId, {
      reviewId: review.id.value,
      reviewedBy: review.reviewedBy.value,
    })
  }
}
