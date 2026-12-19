import { and, eq, exists, type SQL } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { StageAdvancement } from '@/domains/production/application/repositories/progress.repository'
import type { ReleaseSummary } from '@/domains/production/application/repositories/release-queries'
import type { DB } from '@/infra/database/drizzle/client'
import { DrizzleChapterReleaseMapper } from '@/infra/database/drizzle/mappers/production/drizzle-chapter-release.mapper'
import {
  chapterReleases,
  workflowDefinitions,
  workflowStateHistory,
} from '@/infra/database/drizzle/schema/production'

export type Transaction = Parameters<Parameters<DB['transaction']>[0]>[0]

export interface ReleaseTransition {
  fromStageId: string
  toStageId: string
  status: 'in_progress' | 'in_review' | 'approved' | 'published'
}

export async function lockRelease(transaction: Transaction, teamId: UniqueEntityID, where: SQL) {
  // Coordinate with QA, task progression and asset writes on the same release.
  const [release] = await transaction
    .select()
    .from(chapterReleases)
    .where(
      and(
        eq(chapterReleases.teamId, teamId.value),
        where,
        exists(
          transaction
            .select({ id: workflowDefinitions.id })
            .from(workflowDefinitions)
            .where(
              and(
                eq(workflowDefinitions.id, chapterReleases.workflowDefinitionId),
                eq(workflowDefinitions.teamId, chapterReleases.teamId)
              )
            )
        )
      )
    )
    .for('no key update')
  return release
}

export async function recordReleaseTransition(
  transaction: Transaction,
  release: ReleaseSummary,
  next: ReleaseTransition,
  actorId: UniqueEntityID,
  reason:
    | 'manual'
    | 'tasks_completed'
    | 'qa_approved'
    | 'published'
    | 'correction_started'
    | 'correction_approved'
    | 'correction_rejected'
): Promise<StageAdvancement> {
  const changes = {
    currentWorkflowStageId: next.toStageId,
    status: next.status,
    updatedAt: new Date(),
  }
  await transaction.update(chapterReleases).set(changes).where(eq(chapterReleases.id, release.id))
  await transaction.insert(workflowStateHistory).values({
    chapterReleaseId: release.id,
    fromStageId: next.fromStageId,
    toStageId: next.toStageId,
    transitionedBy: actorId.value,
    reason,
  })
  return {
    release: DrizzleChapterReleaseMapper.toSummary({ ...release, ...changes }),
    fromStageId: next.fromStageId,
    toStageId: next.toStageId,
  }
}
