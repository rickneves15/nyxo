import { type Either, left, right } from '@/core/either'
import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  PilotProgressRepository,
  ProgressFailure,
  StageAdvancement,
} from '@/domains/production/application/repositories/pilot-progress.repository'
import type {
  ReleaseSummary,
  TaskSummary,
} from '@/domains/production/application/repositories/release-queries'
import type { TeamMembershipRepository } from '@/domains/production/application/repositories/team-membership.repository'
import type {
  QaDecision,
  QaPageAnnotation,
  QaReview,
} from '@/domains/production/enterprise/entities/qa-review'
import {
  CorrectionApprovedEvent,
  CorrectionRejectedEvent,
  QaDecisionRecordedEvent,
  StageAdvancedEvent,
  TaskCompletedEvent,
} from '@/domains/production/enterprise/events/production-progress.events'
import { PILOT_TEAM_ID } from '@/domains/production/enterprise/pilot-workflow-ids'

export class PilotProgressService {
  constructor(
    private readonly progress: PilotProgressRepository,
    private readonly memberships: TeamMembershipRepository,
    private readonly publish: PublishDomainEvent<
      | TaskCompletedEvent
      | StageAdvancedEvent
      | QaDecisionRecordedEvent
      | CorrectionApprovedEvent
      | CorrectionRejectedEvent
    >
  ) {}

  async changeTask(
    actorId: UniqueEntityID,
    taskId: UniqueEntityID,
    action: 'start' | 'complete'
  ): Promise<Either<ProgressFailure | 'forbidden', TaskSummary>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')

    const result = await this.progress.changeTask(taskId, actorId, action)
    if (result.isLeft()) return left(result.value)

    const { task, chapterReleaseId, completed, advancement } = result.value
    if (completed) {
      await this.publish(new TaskCompletedEvent(taskId, chapterReleaseId, task.workflowStageId))
    }
    if (advancement) await this.publishAdvancement(advancement)
    return right(task)
  }

  async advance(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID,
    targetStageId: UniqueEntityID
  ): Promise<Either<ProgressFailure | 'forbidden', ReleaseSummary>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')

    const result = await this.progress.advance(releaseId, targetStageId, actorId)
    if (result.isLeft()) return left(result.value)

    await this.publishAdvancement(result.value)
    return right(result.value.release)
  }

  async review(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID,
    decision: QaDecision,
    input: {
      notes: string
      pageAnnotations?: QaPageAnnotation[] | undefined
      correctionAssetId?: string | undefined
    }
  ): Promise<Either<ProgressFailure | 'forbidden', ReleaseSummary>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')

    const review: QaReview = {
      id: UniqueEntityID.create(),
      chapterReleaseId: releaseId,
      reviewedBy: actorId,
      decision,
      notes: input.notes,
      pageAnnotations: input.pageAnnotations ?? [],
      reviewedAt: new Date(),
      correctionAssetId: input.correctionAssetId?.toLowerCase(),
    }
    const result = await this.progress.submitReview(review)
    if (result.isRight()) {
      const event = input.correctionAssetId
        ? decision === 'approved'
          ? new CorrectionApprovedEvent(review)
          : new CorrectionRejectedEvent(review)
        : new QaDecisionRecordedEvent(review)
      await this.publish(event)
    }
    return result
  }

  private async isPilotTeamAdmin(actorId: UniqueEntityID) {
    const membership = await this.memberships.findByUserIdAndTeamId(actorId, PILOT_TEAM_ID)
    return membership?.role === 'team_admin'
  }

  private async publishAdvancement({ release, fromStageId, toStageId }: StageAdvancement) {
    await this.publish(new StageAdvancedEvent(release.id, fromStageId, toStageId))
  }
}
