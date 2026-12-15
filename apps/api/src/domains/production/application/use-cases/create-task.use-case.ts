import { type Either, left } from '@/core/either'
import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { TaskRepository } from '@/domains/production/application/repositories/task.repository'
import type { TeamMembershipRepository } from '@/domains/production/application/repositories/team-membership.repository'
import type { Task, TaskPriority } from '@/domains/production/enterprise/entities/task.entity'
import { TaskCreatedEvent } from '@/domains/production/enterprise/events/task-created.event'
import { PILOT_TEAM_ID } from '@/domains/production/enterprise/pilot-workflow-ids'

interface CreateTaskInput {
  actorId: UniqueEntityID
  chapterReleaseId: UniqueEntityID
  workflowStageId: UniqueEntityID
  assigneeId?: UniqueEntityID | undefined
  pageRange?: string | undefined
  priority?: TaskPriority | undefined
}

type CreateTaskFailure =
  | 'forbidden'
  | 'invalid-page-range'
  | 'release-not-found'
  | 'invalid-stage'
  | 'stage-passed'

export class CreateTaskUseCase {
  constructor(
    private readonly tasks: TaskRepository,
    private readonly memberships: TeamMembershipRepository,
    private readonly publish: PublishDomainEvent<TaskCreatedEvent>
  ) {}

  async execute(input: CreateTaskInput): Promise<Either<CreateTaskFailure, Task>> {
    const membership = await this.memberships.findByUserIdAndTeamId(input.actorId, PILOT_TEAM_ID)
    if (
      membership?.role !== 'team_admin' ||
      (input.assigneeId && !input.assigneeId.equals(input.actorId))
    ) {
      return left('forbidden')
    }

    const pageRange = input.pageRange === undefined ? null : parsePageRange(input.pageRange)
    if (input.pageRange !== undefined && !pageRange) return left('invalid-page-range')

    const result = await this.tasks.createForRelease(PILOT_TEAM_ID, {
      chapterReleaseId: input.chapterReleaseId,
      workflowStageId: input.workflowStageId,
      assigneeId: input.actorId,
      pageRange,
      priority: input.priority ?? 'normal',
    })
    if (result.isRight()) await this.publish(new TaskCreatedEvent(result.value))
    return result
  }
}

function parsePageRange(value: string): { start: number; end: number } | null {
  const match = /^([1-9][0-9]{0,9})-([1-9][0-9]{0,9})$/.exec(value)
  if (!match) return null

  const start = Number(match[1])
  const end = Number(match[2])
  return start <= end && end <= 2_147_483_647 ? { start, end } : null
}
