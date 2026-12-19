import { type Either, left } from '@/core/either'
import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { TaskRepository } from '@/domains/production/application/repositories/task.repository'
import {
  type ProductionAccess,
  providedFields,
} from '@/domains/production/application/services/production-access'
import type { Task, TaskPriority } from '@/domains/production/enterprise/entities/task.entity'
import { TaskCreatedEvent } from '@/domains/production/enterprise/events/task-created.event'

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
    private readonly access: ProductionAccess,
    private readonly publish: PublishDomainEvent<TaskCreatedEvent>
  ) {}

  async execute(input: CreateTaskInput): Promise<Either<CreateTaskFailure, Task>> {
    const { actorId, chapterReleaseId, ...fields } = input
    const access = await this.access.authorize(
      actorId,
      'create',
      'Task',
      'Release',
      chapterReleaseId,
      providedFields(fields)
    )
    if (access.isLeft())
      return left(access.value === 'not-found' ? 'release-not-found' : access.value)
    const { teamId, resource, ability } = access.value
    const assigneeId = input.assigneeId ?? actorId
    const assigneeAbility = assigneeId.equals(actorId)
      ? ability
      : await this.access.forActor(assigneeId)
    if (!assigneeAbility.can('receiveTask', productionSubject('Task', resource)))
      return left('forbidden')

    const pageRange = input.pageRange === undefined ? null : parsePageRange(input.pageRange)
    if (input.pageRange !== undefined && !pageRange) return left('invalid-page-range')

    const result = await this.tasks.createForRelease(teamId, {
      chapterReleaseId: input.chapterReleaseId,
      workflowStageId: input.workflowStageId,
      assigneeId,
      actorId,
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

import { productionSubject } from '@nyxo/authorization/production'
