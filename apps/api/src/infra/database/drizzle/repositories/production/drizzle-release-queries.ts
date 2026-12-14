import { and, asc, desc, eq, exists, isNull } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  ReleaseBoardColumn,
  ReleaseDetail,
  ReleaseFilters,
  ReleasePage,
  ReleaseQueries,
} from '@/domains/production/application/repositories/release-queries'
import type { DB } from '@/infra/database/drizzle/client'
import { toAssetSummary } from '@/infra/database/drizzle/mappers/production/drizzle-asset.mapper'
import { DrizzleChapterReleaseMapper } from '@/infra/database/drizzle/mappers/production/drizzle-chapter-release.mapper'
import { toTaskSummary } from '@/infra/database/drizzle/mappers/production/drizzle-task.mapper'
import {
  assets,
  chapterReleases,
  publications,
  tasks,
  workflowDefinitions,
  workflowStages,
} from '@/infra/database/drizzle/schema/production'

export class DrizzleReleaseQueries implements ReleaseQueries {
  constructor(private readonly database: Pick<DB, 'query' | 'select' | 'transaction'>) {}

  async findBoard(
    teamId: UniqueEntityID,
    workflowId: UniqueEntityID
  ): Promise<ReleaseBoardColumn[]> {
    const rows = await this.database
      .select({
        stageId: workflowStages.id,
        name: workflowStages.name,
        order: workflowStages.order,
        release: chapterReleases,
      })
      .from(workflowStages)
      .innerJoin(
        workflowDefinitions,
        eq(workflowDefinitions.id, workflowStages.workflowDefinitionId)
      )
      .leftJoin(
        chapterReleases,
        and(
          eq(chapterReleases.currentWorkflowStageId, workflowStages.id),
          eq(chapterReleases.workflowDefinitionId, workflowDefinitions.id),
          eq(chapterReleases.teamId, workflowDefinitions.teamId)
        )
      )
      .where(
        and(
          eq(workflowDefinitions.id, workflowId.value),
          eq(workflowDefinitions.teamId, teamId.value),
          eq(workflowDefinitions.isActive, true),
          eq(workflowDefinitions.isDefault, true)
        )
      )
      .orderBy(asc(workflowStages.order), desc(chapterReleases.createdAt), desc(chapterReleases.id))

    const columns = new Map<string, ReleaseBoardColumn>()
    for (const { stageId, name, order, release } of rows) {
      const column = columns.get(stageId)
      if (column) {
        if (release) column.releases.push(DrizzleChapterReleaseMapper.toSummary(release))
      } else {
        columns.set(stageId, {
          stageId,
          name,
          order,
          releases: release ? [DrizzleChapterReleaseMapper.toSummary(release)] : [],
        })
      }
    }
    return [...columns.values()]
  }

  list(teamId: UniqueEntityID, filters: ReleaseFilters): Promise<ReleasePage> {
    const { page, limit, status, stage, publisherId } = filters
    const where = and(
      eq(chapterReleases.teamId, teamId.value),
      status === undefined ? undefined : eq(chapterReleases.status, status),
      stage === undefined ? undefined : eq(chapterReleases.currentWorkflowStageId, stage),
      publisherId &&
        exists(
          this.database
            .select({ id: publications.id })
            .from(publications)
            .where(
              and(
                eq(publications.chapterReleaseId, chapterReleases.id),
                eq(publications.publishedBy, publisherId.value),
                eq(publications.status, 'live'),
                eq(publications.visibility, 'private')
              )
            )
        )
    )

    return this.database.transaction(
      async (transaction) => {
        const total = await transaction.$count(chapterReleases, where)
        const data = await transaction
          .select()
          .from(chapterReleases)
          .where(where)
          .orderBy(desc(chapterReleases.createdAt), desc(chapterReleases.id))
          .limit(limit)
          .offset((page - 1) * limit)

        return {
          data: data.map(DrizzleChapterReleaseMapper.toSummary),
          pagination: { page, limit, total },
        }
      },
      { isolationLevel: 'repeatable read', accessMode: 'read only' }
    )
  }

  async findDetail(teamId: UniqueEntityID, id: UniqueEntityID): Promise<ReleaseDetail | null> {
    const row = await this.database.query.chapterReleases.findFirst({
      where: and(eq(chapterReleases.teamId, teamId.value), eq(chapterReleases.id, id.value)),
      with: {
        currentWorkflowStage: { columns: { id: true, name: true, order: true, isQaStage: true } },
        tasks: {
          columns: {
            id: true,
            workflowStageId: true,
            type: true,
            assignees: true,
            startPage: true,
            endPage: true,
            status: true,
            priority: true,
          },
          orderBy: [asc(tasks.createdAt), asc(tasks.id)],
        },
        assets: {
          columns: {
            id: true,
            type: true,
            pageNumber: true,
            fileSizeBytes: true,
            mimeType: true,
            width: true,
            height: true,
            uploadedAt: true,
          },
          where: and(isNull(assets.deletedAt), isNull(assets.pendingCorrectionAt)),
          orderBy: [asc(assets.pageNumber), asc(assets.id)],
        },
      },
    })
    if (!row) return null

    const { currentWorkflowStage, tasks: releaseTasks, assets: releaseAssets, ...release } = row
    return {
      release: DrizzleChapterReleaseMapper.toSummary(release),
      tasks: releaseTasks.map(toTaskSummary),
      assets: releaseAssets.map(toAssetSummary),
      currentStage: currentWorkflowStage,
    }
  }
}
