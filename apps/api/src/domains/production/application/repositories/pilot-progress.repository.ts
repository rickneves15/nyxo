import type { Either } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { QaReview } from '@/domains/production/enterprise/entities/qa-review'
import type { ReleaseSummary, TaskSummary } from './release-queries'

export interface StageAdvancement {
  release: ReleaseSummary
  fromStageId: string
  toStageId: string
}

interface TaskProgress {
  task: TaskSummary
  chapterReleaseId: string
  completed: boolean
  advancement: StageAdvancement | null
}

export type ProgressFailure = 'not-found' | 'invalid-transition'

export abstract class PilotProgressRepository {
  abstract changeTask(
    taskId: UniqueEntityID,
    actorId: UniqueEntityID,
    action: 'start' | 'complete'
  ): Promise<Either<ProgressFailure, TaskProgress>>

  abstract advance(
    releaseId: UniqueEntityID,
    targetStageId: UniqueEntityID,
    actorId: UniqueEntityID
  ): Promise<Either<ProgressFailure, StageAdvancement>>

  abstract submitReview(review: QaReview): Promise<Either<ProgressFailure, ReleaseSummary>>
}
