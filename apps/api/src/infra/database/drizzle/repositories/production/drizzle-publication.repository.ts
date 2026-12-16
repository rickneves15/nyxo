import { and, asc, eq, inArray, isNull, sql } from 'drizzle-orm'
import { left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  PrivatePublicationContent,
  PublicationRepository,
} from '@/domains/production/application/repositories/publication.repository'
import { Publication } from '@/domains/production/enterprise/entities/publication.entity'
import {
  PILOT_QA_STAGE_ORDER,
  PILOT_TEAM_ID,
  PILOT_WORKFLOW_ID,
} from '@/domains/production/enterprise/pilot-workflow-ids'
import type { DB } from '@/infra/database/drizzle/client'
import {
  toDomainPublication,
  toDrizzlePublication,
} from '@/infra/database/drizzle/mappers/production/drizzle-publication.mapper'
import { chapters, series } from '@/infra/database/drizzle/schema/catalog'
import {
  assets,
  chapterReleases,
  publications,
  workflowStages,
} from '@/infra/database/drizzle/schema/production'
import { lockPilotRelease, recordPilotReleaseTransition } from './drizzle-pilot-release-transitions'

export class DrizzlePublicationRepository implements PublicationRepository {
  constructor(private readonly database: Pick<DB, 'select' | 'transaction'>) {}

  publish(
    releaseId: UniqueEntityID,
    actorId: UniqueEntityID
  ): ReturnType<PublicationRepository['publish']> {
    return this.database.transaction(async (transaction) => {
      const release = await lockPilotRelease(transaction, eq(chapterReleases.id, releaseId.value))
      if (!release) return left('not-found')
      if (release.workflowDefinitionId !== PILOT_WORKFLOW_ID.value)
        return left('invalid-transition')

      if (release.status === 'published') {
        const [existing] = await transaction
          .select()
          .from(publications)
          .where(eq(publications.chapterReleaseId, release.id))
        if (!existing) return left('invalid-transition')
        if (existing.publishedBy !== actorId.value) return left('not-found')
        return right({ publication: toDomainPublication(existing), created: false })
      }

      if (release.status !== 'approved') return left('invalid-transition')

      const [approved, published] = await transaction
        .select({ id: workflowStages.id, name: workflowStages.name })
        .from(workflowStages)
        .where(
          and(
            eq(workflowStages.workflowDefinitionId, release.workflowDefinitionId),
            inArray(workflowStages.order, [PILOT_QA_STAGE_ORDER + 1, PILOT_QA_STAGE_ORDER + 2])
          )
        )
        .orderBy(asc(workflowStages.order))
      if (
        approved?.name !== 'Approved' ||
        release.currentWorkflowStageId !== approved.id ||
        published?.name !== 'Published'
      ) {
        return left('invalid-transition')
      }

      const publication = Publication.publishPrivately(releaseId, actorId)
      const [inserted] = await transaction
        .insert(publications)
        .values(toDrizzlePublication(publication))
        .onConflictDoNothing({ target: publications.chapterReleaseId })
        .returning({ id: publications.id })
      if (!inserted) return left('invalid-transition')

      await recordPilotReleaseTransition(
        transaction,
        release,
        { fromStageId: approved.id, toStageId: published.id, status: 'published' },
        actorId,
        'published'
      )
      return right({ publication, created: true })
    })
  }

  async findReadable(
    releaseId: UniqueEntityID,
    actorId: UniqueEntityID
  ): Promise<PrivatePublicationContent | null> {
    const rows = await this.database
      .select({
        publication: publications,
        chapter: {
          serieTitle: series.title,
          number: sql<string>`${chapters.chapterNumber}::text`,
          title: chapters.title,
        },
        fallbackLayout: series.readingLayout,
        override: chapterReleases.readingLayoutOverride,
        isFullColor: series.isFullColor,
        page: {
          id: assets.id,
          pageNumber: assets.pageNumber,
          fileKey: assets.fileKey,
          width: assets.width,
          height: assets.height,
        },
      })
      .from(publications)
      .innerJoin(chapterReleases, eq(chapterReleases.id, publications.chapterReleaseId))
      .innerJoin(chapters, eq(chapters.id, chapterReleases.chapterId))
      .innerJoin(series, eq(series.id, chapters.serieId))
      .leftJoin(
        assets,
        and(
          eq(assets.chapterReleaseId, chapterReleases.id),
          eq(assets.type, 'final'),
          isNull(assets.deletedAt),
          isNull(assets.pendingCorrectionAt)
        )
      )
      .where(
        and(
          eq(publications.chapterReleaseId, releaseId.value),
          eq(publications.publishedBy, actorId.value),
          eq(publications.status, 'live'),
          eq(publications.visibility, 'private'),
          eq(chapterReleases.teamId, PILOT_TEAM_ID.value),
          eq(chapterReleases.workflowDefinitionId, PILOT_WORKFLOW_ID.value)
        )
      )
      .orderBy(asc(assets.pageNumber))
    const [first] = rows
    if (!first) return null

    const { override, fallbackLayout, chapter, isFullColor, publication } = first
    const readingLayout =
      override === 'pages' || override === 'long_strip' || override === 'western'
        ? override
        : fallbackLayout
    return {
      publication: toDomainPublication(publication),
      chapter,
      readingLayout,
      isFullColor,
      pages: rows.flatMap(({ page }) => (page ? [page] : [])),
    }
  }
}
