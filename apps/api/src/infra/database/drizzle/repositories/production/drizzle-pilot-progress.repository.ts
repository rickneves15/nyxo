import { and, eq, inArray, isNotNull, notInArray } from 'drizzle-orm'
import { left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  PilotProgressRepository,
  StageAdvancement,
} from '@/domains/production/application/repositories/pilot-progress.repository'
import type { ReleaseSummary } from '@/domains/production/application/repositories/release-queries'
import type { QaReview } from '@/domains/production/enterprise/entities/qa-review'
import {
  PILOT_QA_STAGE_ORDER,
  PILOT_WORKFLOW_ID,
} from '@/domains/production/enterprise/pilot-workflow-ids'
import type { DB } from '@/infra/database/drizzle/client'
import { DrizzleChapterReleaseMapper } from '@/infra/database/drizzle/mappers/production/drizzle-chapter-release.mapper'
import { toDrizzleQaReview } from '@/infra/database/drizzle/mappers/production/drizzle-qa-review.mapper'
import { toTaskSummary } from '@/infra/database/drizzle/mappers/production/drizzle-task.mapper'
import {
  assets,
  chapterReleases,
  publications,
  qaReviews,
  tasks,
  workflowStages,
} from '@/infra/database/drizzle/schema/production'
import {
  lockPilotRelease,
  type ReleaseTransition,
  recordPilotReleaseTransition,
  type Transaction,
} from './drizzle-pilot-release-transitions'

export class DrizzlePilotProgressRepository implements PilotProgressRepository {
  constructor(private readonly database: Pick<DB, 'transaction'>) {}

  changeTask(
    taskId: UniqueEntityID,
    actorId: UniqueEntityID,
    action: 'start' | 'complete'
  ): ReturnType<PilotProgressRepository['changeTask']> {
    return this.database.transaction(async (transaction) => {
      const taskRelease = transaction
        .select({ id: tasks.chapterReleaseId })
        .from(tasks)
        .where(eq(tasks.id, taskId.value))
      const release = await lockPilotRelease(transaction, inArray(chapterReleases.id, taskRelease))
      if (!release) return left('not-found')

      // Read the task after taking the release lock so a concurrent completion is visible.
      const [task] = await transaction
        .select()
        .from(tasks)
        .where(and(eq(tasks.id, taskId.value), eq(tasks.chapterReleaseId, release.id)))
        .for('no key update')
      if (!task) return left('not-found')

      const status = action === 'start' ? 'in_progress' : 'done'
      if (task.status === status) {
        return right({
          task: toTaskSummary(task),
          chapterReleaseId: release.id,
          completed: false,
          advancement: null,
        })
      }
      const canChangeStatus =
        action === 'start'
          ? task.status === 'todo' || task.status === 'reopened'
          : task.status === 'in_progress'
      if (
        !canChangeStatus ||
        task.workflowStageId !== release.currentWorkflowStageId ||
        (release.status !== 'draft' &&
          release.status !== 'in_progress' &&
          release.status !== 'in_review')
      ) {
        return left('invalid-transition')
      }

      const now = new Date()
      const timestamps =
        action === 'start' ? { startedAt: now, completedAt: null } : { completedAt: now }
      await transaction
        .update(tasks)
        .set({ status, ...timestamps })
        .where(eq(tasks.id, task.id))

      let advancement: StageAdvancement | null = null
      if (
        status === 'done' &&
        !(await this.hasOutstandingTasks(transaction, release.id, task.workflowStageId))
      ) {
        const next = await this.findNextStage(transaction, release)
        if (next) {
          advancement = await recordPilotReleaseTransition(
            transaction,
            release,
            next,
            actorId,
            'tasks_completed'
          )
        }
      }
      return right({
        task: toTaskSummary({ ...task, status }),
        chapterReleaseId: release.id,
        completed: status === 'done',
        advancement,
      })
    })
  }

  advance(
    releaseId: UniqueEntityID,
    targetStageId: UniqueEntityID,
    actorId: UniqueEntityID
  ): ReturnType<PilotProgressRepository['advance']> {
    return this.database.transaction(async (transaction) => {
      const release = await lockPilotRelease(transaction, eq(chapterReleases.id, releaseId.value))
      if (!release) return left('not-found')

      const next = await this.findNextStage(transaction, release)
      if (
        !next ||
        next.toStageId !== targetStageId.value ||
        (await this.hasOutstandingTasks(transaction, release.id, next.fromStageId))
      ) {
        return left('invalid-transition')
      }
      return right(
        await recordPilotReleaseTransition(transaction, release, next, actorId, 'manual')
      )
    })
  }

  submitReview(review: QaReview): ReturnType<PilotProgressRepository['submitReview']> {
    return this.database.transaction(async (transaction) => {
      const release = await lockPilotRelease(
        transaction,
        eq(chapterReleases.id, review.chapterReleaseId.value)
      )
      if (!release) return left('not-found')
      if (release.workflowDefinitionId !== PILOT_WORKFLOW_ID.value) {
        return left('invalid-transition')
      }

      const [qa, approved, published] = await transaction
        .select({
          id: workflowStages.id,
          name: workflowStages.name,
          isQaStage: workflowStages.isQaStage,
        })
        .from(workflowStages)
        .where(
          and(
            eq(workflowStages.workflowDefinitionId, release.workflowDefinitionId),
            inArray(workflowStages.order, [
              PILOT_QA_STAGE_ORDER,
              PILOT_QA_STAGE_ORDER + 1,
              PILOT_QA_STAGE_ORDER + 2,
            ])
          )
        )
        .orderBy(workflowStages.order)
      if (!qa?.isQaStage || release.currentWorkflowStageId !== qa.id) {
        return left('invalid-transition')
      }

      if (release.status !== 'in_review') return left('invalid-transition')
      const [publication] = await transaction
        .select({ publishedBy: publications.publishedBy })
        .from(publications)
        .where(eq(publications.chapterReleaseId, release.id))
      const correctionAssetId = review.correctionAssetId
      if (publication && publication.publishedBy !== review.reviewedBy.value) {
        return left('not-found')
      }
      if (Boolean(publication) !== Boolean(correctionAssetId)) return left('invalid-transition')

      const [candidate] = correctionAssetId
        ? await transaction
            .select({ id: assets.id, correctionOf: assets.correctionOf })
            .from(assets)
            .where(
              and(
                eq(assets.id, correctionAssetId),
                eq(assets.chapterReleaseId, release.id),
                isNotNull(assets.pendingCorrectionAt)
              )
            )
        : []
      if (correctionAssetId && !candidate?.correctionOf) return left('invalid-transition')

      if (review.decision === 'approved') {
        if (
          approved?.name !== 'Approved' ||
          approved.isQaStage ||
          (await this.hasOutstandingTasks(transaction, release.id, qa.id))
        ) {
          return left('invalid-transition')
        }

        if (candidate?.correctionOf) {
          if (published?.name !== 'Published') return left('invalid-transition')
          // Soft delete the original asset (correctionOf)
          await transaction
            .update(assets)
            .set({ deletedAt: new Date() })
            .where(
              and(eq(assets.id, candidate.correctionOf), eq(assets.chapterReleaseId, release.id))
            )

          // Promote candidate: clear pendingCorrectionAt
          await transaction
            .update(assets)
            .set({ pendingCorrectionAt: null })
            .where(eq(assets.id, candidate.id))

          await transaction.insert(qaReviews).values(toDrizzleQaReview(review))
          const advancement = await recordPilotReleaseTransition(
            transaction,
            release,
            { fromStageId: qa.id, toStageId: published.id, status: 'published' },
            review.reviewedBy,
            'correction_approved'
          )
          return right(advancement.release)
        }

        await transaction.insert(qaReviews).values(toDrizzleQaReview(review))
        const advancement = await recordPilotReleaseTransition(
          transaction,
          release,
          { fromStageId: qa.id, toStageId: approved.id, status: 'approved' },
          review.reviewedBy,
          'qa_approved'
        )
        return right(advancement.release)
      }

      // Rejection
      await transaction.insert(qaReviews).values(toDrizzleQaReview(review))

      if (candidate) {
        await transaction
          .update(assets)
          .set({ deletedAt: new Date(), pendingCorrectionAt: null })
          .where(eq(assets.id, candidate.id))
        await recordPilotReleaseTransition(
          transaction,
          release,
          { fromStageId: qa.id, toStageId: qa.id, status: 'in_review' },
          review.reviewedBy,
          'correction_rejected'
        )
      }

      await transaction
        .update(tasks)
        .set({ status: 'reopened', rejectionReason: review.notes })
        .where(
          and(
            eq(tasks.chapterReleaseId, release.id),
            eq(tasks.workflowStageId, qa.id),
            eq(tasks.status, 'done')
          )
        )
      return right(DrizzleChapterReleaseMapper.toSummary(release))
    })
  }

  private async findNextStage(
    transaction: Transaction,
    release: ReleaseSummary
  ): Promise<ReleaseTransition | null> {
    if (
      !release.currentWorkflowStageId ||
      release.workflowDefinitionId !== PILOT_WORKFLOW_ID.value ||
      (release.status !== 'draft' && release.status !== 'in_progress')
    ) {
      return null
    }

    const [current] = await transaction
      .select({
        id: workflowStages.id,
        order: workflowStages.order,
        isQaStage: workflowStages.isQaStage,
      })
      .from(workflowStages)
      .where(
        and(
          eq(workflowStages.id, release.currentWorkflowStageId),
          eq(workflowStages.workflowDefinitionId, release.workflowDefinitionId)
        )
      )
    if (!current || current.isQaStage || current.order >= PILOT_QA_STAGE_ORDER) return null

    const [next] = await transaction
      .select({ id: workflowStages.id, isQaStage: workflowStages.isQaStage })
      .from(workflowStages)
      .where(
        and(
          eq(workflowStages.workflowDefinitionId, release.workflowDefinitionId),
          eq(workflowStages.order, current.order + 1)
        )
      )
    if (!next || next.isQaStage !== (current.order + 1 === PILOT_QA_STAGE_ORDER)) return null

    return {
      fromStageId: current.id,
      toStageId: next.id,
      status: next.isQaStage ? 'in_review' : 'in_progress',
    }
  }

  private async hasOutstandingTasks(transaction: Transaction, releaseId: string, stageId: string) {
    const [outstanding] = await transaction
      .select({ id: tasks.id })
      .from(tasks)
      .where(
        and(
          eq(tasks.chapterReleaseId, releaseId),
          eq(tasks.workflowStageId, stageId),
          notInArray(tasks.status, ['done', 'cancelled'])
        )
      )
      .limit(1)
    return outstanding !== undefined
  }
}
