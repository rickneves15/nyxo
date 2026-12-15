import { and, asc, eq, inArray, isNotNull, isNull, ne, or, sql } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  AssetFilters,
  AssetInsertOutcome,
  AssetRepository,
  AssetSummary,
  NewImageAsset,
} from '@/domains/production/application/repositories/asset.repository'
import { canEditReleaseAssets } from '@/domains/production/enterprise/can-edit-release-assets'
import {
  PILOT_QA_STAGE_ORDER,
  PILOT_TEAM_ID,
  PILOT_WORKFLOW_ID,
} from '@/domains/production/enterprise/pilot-workflow-ids'
import type { DB } from '@/infra/database/drizzle/client'
import {
  toAssetSummary,
  toDrizzleAsset,
} from '@/infra/database/drizzle/mappers/production/drizzle-asset.mapper'
import {
  assets,
  chapterReleases,
  publications,
  workflowStages,
} from '@/infra/database/drizzle/schema/production'
import { recordPilotReleaseTransition, type Transaction } from './drizzle-pilot-release-transitions'

const activeAsset = and(isNull(assets.deletedAt), isNull(assets.pendingCorrectionAt))

export class DrizzleAssetRepository implements AssetRepository {
  constructor(private readonly database: Pick<DB, 'select' | 'transaction'>) {}

  async findReleaseStatus(teamId: UniqueEntityID, releaseId: UniqueEntityID) {
    const [release] = await this.database
      .select({ status: chapterReleases.status, publisherId: publications.publishedBy })
      .from(chapterReleases)
      .leftJoin(publications, eq(publications.chapterReleaseId, chapterReleases.id))
      .where(and(eq(chapterReleases.id, releaseId.value), eq(chapterReleases.teamId, teamId.value)))
    return release ?? null
  }

  insert(
    teamId: UniqueEntityID,
    asset: NewImageAsset,
    correctionOf?: string
  ): ReturnType<AssetRepository['insert']> {
    return this.database.transaction(async (transaction) => {
      const [release] = await transaction
        .select()
        .from(chapterReleases)
        .where(
          and(
            eq(chapterReleases.id, asset.chapterReleaseId.value),
            eq(chapterReleases.teamId, teamId.value)
          )
        )
        .for('no key update')
      if (!release) return 'not-found'
      const publisherId = await this.findPublisher(transaction, release.id)
      if (correctionOf) {
        if (publisherId !== asset.uploadedBy.value) return 'not-found'
        return this.startCorrection(transaction, release, asset, correctionOf)
      }
      if (publisherId || !canEditReleaseAssets(release.status)) return 'locked'

      const [inserted] = await transaction
        .insert(assets)
        .values(toDrizzleAsset(asset))
        .onConflictDoNothing({
          target: [assets.chapterReleaseId, assets.pageNumber, assets.type],
          where: sql`${assets.deletedAt} is null and ${assets.pendingCorrectionAt} is null`,
        })
        .returning({ id: assets.id })
      return inserted ? 'inserted' : 'duplicate'
    })
  }

  private async startCorrection(
    transaction: Transaction,
    release: typeof chapterReleases.$inferSelect,
    asset: NewImageAsset,
    correctsAssetId: string
  ): Promise<AssetInsertOutcome> {
    if (release.workflowDefinitionId !== PILOT_WORKFLOW_ID.value) return 'invalid-correction'
    const [qa, published] = await transaction
      .select({
        id: workflowStages.id,
        name: workflowStages.name,
        isQaStage: workflowStages.isQaStage,
      })
      .from(workflowStages)
      .where(
        and(
          eq(workflowStages.workflowDefinitionId, release.workflowDefinitionId),
          inArray(workflowStages.order, [PILOT_QA_STAGE_ORDER, PILOT_QA_STAGE_ORDER + 2])
        )
      )
      .orderBy(workflowStages.order)
    if (!qa?.isQaStage || published?.name !== 'Published') return 'invalid-correction'
    const fromPublished =
      release.status === 'published' && release.currentWorkflowStageId === published.id
    const inCorrection = release.status === 'in_review' && release.currentWorkflowStageId === qa.id
    if (!fromPublished && !inCorrection) return 'invalid-correction'

    const [original] = await transaction
      .select({ id: assets.id })
      .from(assets)
      .where(
        and(
          eq(assets.id, correctsAssetId),
          eq(assets.chapterReleaseId, release.id),
          eq(assets.type, asset.metadata.type),
          eq(assets.pageNumber, asset.metadata.pageNumber),
          activeAsset
        )
      )
    if (!original) return 'invalid-correction'

    const [inserted] = await transaction
      .insert(assets)
      .values({
        ...toDrizzleAsset(asset),
        correctionOf: original.id,
        pendingCorrectionAt: new Date(),
      })
      .onConflictDoNothing({
        target: assets.chapterReleaseId,
        where: isNotNull(assets.pendingCorrectionAt),
      })
      .returning({ id: assets.id })
    if (!inserted) return 'correction-pending'

    await recordPilotReleaseTransition(
      transaction,
      release,
      { fromStageId: fromPublished ? published.id : qa.id, toStageId: qa.id, status: 'in_review' },
      asset.uploadedBy,
      'correction_started'
    )
    return 'inserted'
  }

  async findPendingCorrection(releaseId: UniqueEntityID, actorId: UniqueEntityID) {
    const [result] = await this.database
      .select({ candidate: assets })
      .from(publications)
      .innerJoin(chapterReleases, eq(chapterReleases.id, publications.chapterReleaseId))
      .leftJoin(
        assets,
        and(eq(assets.chapterReleaseId, chapterReleases.id), isNotNull(assets.pendingCorrectionAt))
      )
      .where(
        and(
          eq(chapterReleases.id, releaseId.value),
          eq(chapterReleases.teamId, PILOT_TEAM_ID.value),
          eq(chapterReleases.workflowDefinitionId, PILOT_WORKFLOW_ID.value),
          inArray(chapterReleases.status, ['published', 'in_review']),
          eq(publications.publishedBy, actorId.value)
        )
      )
    if (!result) return null
    const { candidate } = result
    return {
      pending: candidate?.correctionOf
        ? { asset: toAssetSummary(candidate), correctsAssetId: candidate.correctionOf }
        : null,
    }
  }

  async findPreviewKey(
    teamId: UniqueEntityID,
    assetId: UniqueEntityID,
    actorId: UniqueEntityID
  ): Promise<string | null> {
    const [asset] = await this.database
      .select({ fileKey: assets.fileKey })
      .from(assets)
      .innerJoin(chapterReleases, eq(chapterReleases.id, assets.chapterReleaseId))
      .leftJoin(publications, eq(publications.chapterReleaseId, chapterReleases.id))
      .where(
        and(
          eq(assets.id, assetId.value),
          isNull(assets.deletedAt),
          eq(chapterReleases.teamId, teamId.value),
          or(
            and(isNull(publications.id), ne(chapterReleases.status, 'published')),
            eq(publications.publishedBy, actorId.value)
          )
        )
      )
    return asset?.fileKey ?? null
  }

  async list(
    teamId: UniqueEntityID,
    releaseId: UniqueEntityID,
    filters: AssetFilters
  ): Promise<AssetSummary[] | null> {
    const rows = await this.database
      .select({ asset: assets })
      .from(chapterReleases)
      .leftJoin(
        assets,
        and(
          eq(assets.chapterReleaseId, chapterReleases.id),
          activeAsset,
          filters.type === undefined ? undefined : eq(assets.type, filters.type),
          filters.pageNumber === undefined ? undefined : eq(assets.pageNumber, filters.pageNumber)
        )
      )
      .where(and(eq(chapterReleases.id, releaseId.value), eq(chapterReleases.teamId, teamId.value)))
      .orderBy(asc(assets.pageNumber), asc(assets.type), asc(assets.id))

    return rows.length ? rows.flatMap(({ asset }) => (asset ? [toAssetSummary(asset)] : [])) : null
  }

  softDelete(
    teamId: UniqueEntityID,
    assetId: UniqueEntityID
  ): ReturnType<AssetRepository['softDelete']> {
    return this.database.transaction(async (transaction) => {
      const assetRelease = transaction
        .select({ id: assets.chapterReleaseId })
        .from(assets)
        .where(eq(assets.id, assetId.value))
      const [release] = await transaction
        .select({ id: chapterReleases.id, status: chapterReleases.status })
        .from(chapterReleases)
        .where(
          and(eq(chapterReleases.teamId, teamId.value), inArray(chapterReleases.id, assetRelease))
        )
        .for('no key update')
      if (!release) return 'not-found'

      const filter = and(eq(assets.id, assetId.value), eq(assets.chapterReleaseId, release.id))
      const [asset] = await transaction
        .select({ deletedAt: assets.deletedAt })
        .from(assets)
        .where(filter)
      if (!asset) return 'not-found'
      if (asset.deletedAt) return 'deleted'
      if (
        !canEditReleaseAssets(release.status) ||
        (await this.findPublisher(transaction, release.id))
      ) {
        return 'locked'
      }

      await transaction.update(assets).set({ deletedAt: new Date() }).where(filter)
      return 'deleted'
    })
  }

  private async findPublisher(transaction: Transaction, releaseId: string) {
    const [publication] = await transaction
      .select({ actorId: publications.publishedBy })
      .from(publications)
      .where(eq(publications.chapterReleaseId, releaseId))
    return publication?.actorId
  }
}
