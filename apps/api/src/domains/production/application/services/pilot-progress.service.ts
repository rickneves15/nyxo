import { type Either, left, right } from '@/core/either'
import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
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
import {
  StageAdvancedEvent,
  TaskCompletedEvent,
} from '@/domains/production/enterprise/events/production-progress.events'
import { PILOT_TEAM_ID } from '@/domains/production/enterprise/pilot-workflow-ids'

export class PilotProgressService {
  constructor(
    private readonly progress: PilotProgressRepository,
    private readonly memberships: TeamMembershipRepository,
    private readonly publish: PublishDomainEvent<TaskCompletedEvent | StageAdvancedEvent>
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

  private async isPilotTeamAdmin(actorId: UniqueEntityID) {
    const membership = await this.memberships.findByUserIdAndTeamId(actorId, PILOT_TEAM_ID)
    return membership?.role === 'team_admin'
  }

  private async publishAdvancement({ release, fromStageId, toStageId }: StageAdvancement) {
    await this.publish(new StageAdvancedEvent(release.id, fromStageId, toStageId))
  }
}
