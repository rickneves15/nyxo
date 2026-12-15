import { and, eq, inArray } from 'drizzle-orm'
import { left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { TaskRepository } from '@/domains/production/application/repositories/task.repository'
import { type NewTaskProps, Task } from '@/domains/production/enterprise/entities/task.entity'
import type { DB } from '@/infra/database/drizzle/client'
import { toDrizzleTask } from '@/infra/database/drizzle/mappers/production/drizzle-task.mapper'
import { chapterReleases, tasks, workflowStages } from '@/infra/database/drizzle/schema/production'

export class DrizzleTaskRepository implements TaskRepository {
  constructor(private readonly database: Pick<DB, 'transaction'>) {}

  createForRelease(
    teamId: UniqueEntityID,
    props: NewTaskProps
  ): ReturnType<TaskRepository['createForRelease']> {
    return this.database.transaction(async (transaction) => {
      const [release] = await transaction
        .select({
          workflowDefinitionId: chapterReleases.workflowDefinitionId,
          currentStageId: chapterReleases.currentWorkflowStageId,
        })
        .from(chapterReleases)
        .where(
          and(
            eq(chapterReleases.id, props.chapterReleaseId.value),
            eq(chapterReleases.teamId, teamId.value)
          )
        )
        .for('share')
      if (!release) return left('release-not-found')

      const requestedStageId = props.workflowStageId.value.toLowerCase()
      const stageIds = [requestedStageId]
      if (release.currentStageId) stageIds.push(release.currentStageId)
      const stages = await transaction
        .select({ id: workflowStages.id, name: workflowStages.name, order: workflowStages.order })
        .from(workflowStages)
        .where(
          and(
            inArray(workflowStages.id, stageIds),
            eq(workflowStages.workflowDefinitionId, release.workflowDefinitionId)
          )
        )
        .for('share')
      const stage = stages.find(({ id }) => id === requestedStageId)
      if (!stage) return left('invalid-stage')
      const currentStage = stages.find(({ id }) => id === release.currentStageId)
      if (currentStage && stage.order < currentStage.order) {
        return left('stage-passed')
      }

      const task = Task.create(props, stage.name)
      await transaction.insert(tasks).values(toDrizzleTask(task))
      return right(task)
    })
  }
}
