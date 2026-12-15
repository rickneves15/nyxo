import { type Either, left, right } from '@/core/either'
import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  AssetFilters,
  AssetRepository,
  AssetSummary,
  ImageAsset,
  ImageAssetType,
  ImageMimeType,
  PendingCorrection,
} from '@/domains/production/application/repositories/asset.repository'
import type { TeamMembershipRepository } from '@/domains/production/application/repositories/team-membership.repository'
import type {
  AssetPreview,
  AssetStorage,
} from '@/domains/production/application/storage/asset-storage'
import { canEditReleaseAssets } from '@/domains/production/enterprise/can-edit-release-assets'
import { CorrectionStartedEvent } from '@/domains/production/enterprise/events/production-progress.events'
import { PILOT_TEAM_ID } from '@/domains/production/enterprise/pilot-workflow-ids'

export interface ImageUpload {
  type: ImageAssetType
  pageNumber: number
  mimeType: ImageMimeType
  bytes: Uint8Array
  width: number
  height: number
}

export interface CorrectionUpload extends ImageUpload {
  correctsAssetId: string
}

const extensionByMimeType = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
} satisfies Record<ImageMimeType, string>

export class PilotAssetService {
  constructor(
    private readonly assets: AssetRepository,
    private readonly memberships: TeamMembershipRepository,
    private readonly storage: AssetStorage,
    private readonly publish: PublishDomainEvent<CorrectionStartedEvent>
  ) {}

  async upload(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID,
    readUpload: () => Promise<ImageUpload>
  ): Promise<
    Either<
      | 'forbidden'
      | 'not-found'
      | 'duplicate'
      | 'locked'
      | 'invalid-correction'
      | 'correction-pending',
      { asset: ImageAsset; preview: AssetPreview }
    >
  > {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')
    const release = await this.assets.findReleaseStatus(PILOT_TEAM_ID, releaseId)
    if (!release) return left('not-found')
    if (release.publisherId || !canEditReleaseAssets(release.status)) return left('locked')

    const { bytes, mimeType, type, pageNumber, width, height } = await readUpload()
    const id = UniqueEntityID.create().value
    const key = `releases/${releaseId.value}/${type}/${pageNumber}/${id}.${extensionByMimeType[mimeType]}`
    const asset = { id, type, pageNumber, mimeType, fileSizeBytes: bytes.length, width, height }

    const preview = await this.storage.preview(key)
    const fileUrl = await this.storage.put(key, bytes, mimeType)
    const outcome = await this.assets.insert(PILOT_TEAM_ID, {
      metadata: asset,
      chapterReleaseId: releaseId,
      uploadedBy: actorId,
      fileKey: key,
      fileUrl,
    })
    if (outcome !== 'inserted') {
      await this.storage.remove(key)
      return left(outcome)
    }

    return right({ asset, preview })
  }

  async correction(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID,
    readUpload: () => Promise<CorrectionUpload>
  ): Promise<
    Either<
      | 'forbidden'
      | 'not-found'
      | 'invalid-correction'
      | 'correction-pending'
      | 'duplicate'
      | 'locked',
      { asset: ImageAsset & { correctionOf: string }; preview: AssetPreview }
    >
  > {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')
    const release = await this.assets.findReleaseStatus(PILOT_TEAM_ID, releaseId)
    if (release?.publisherId !== actorId.value) return left('not-found')

    const { bytes, mimeType, type, pageNumber, width, height, correctsAssetId } = await readUpload()
    const id = UniqueEntityID.create().value
    const key = `releases/${releaseId.value}/${type}/${pageNumber}/${id}.${extensionByMimeType[mimeType]}`
    const asset = { id, type, pageNumber, mimeType, fileSizeBytes: bytes.length, width, height }

    const preview = await this.storage.preview(key)
    const fileUrl = await this.storage.put(key, bytes, mimeType)
    const outcome = await this.assets.insert(
      PILOT_TEAM_ID,
      {
        metadata: asset,
        chapterReleaseId: releaseId,
        uploadedBy: actorId,
        fileKey: key,
        fileUrl,
      },
      correctsAssetId
    )
    if (outcome !== 'inserted') {
      await this.storage.remove(key)
      return left(outcome)
    }

    await this.publish(new CorrectionStartedEvent(releaseId, actorId, id))
    return right({ asset: { ...asset, correctionOf: correctsAssetId }, preview })
  }

  async pendingCorrection(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID
  ): Promise<Either<'forbidden' | 'not-found', { pending: PendingCorrection | null }>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')
    const result = await this.assets.findPendingCorrection(releaseId, actorId)
    if (!result) return left('not-found')
    return right(result)
  }

  async preview(
    actorId: UniqueEntityID,
    assetId: UniqueEntityID
  ): Promise<Either<'forbidden' | 'not-found', AssetPreview>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')
    const key = await this.assets.findPreviewKey(PILOT_TEAM_ID, assetId, actorId)
    if (!key) return left('not-found')

    return right(await this.storage.preview(key))
  }

  async list(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID,
    filters: AssetFilters
  ): Promise<Either<'forbidden' | 'not-found', AssetSummary[]>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')
    const items = await this.assets.list(PILOT_TEAM_ID, releaseId, filters)
    return items ? right(items) : left('not-found')
  }

  async remove(
    actorId: UniqueEntityID,
    assetId: UniqueEntityID
  ): Promise<Either<'forbidden' | 'not-found' | 'locked', void>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')
    const outcome = await this.assets.softDelete(PILOT_TEAM_ID, assetId)
    return outcome === 'deleted' ? right(undefined) : left(outcome)
  }

  private async isPilotTeamAdmin(actorId: UniqueEntityID) {
    const membership = await this.memberships.findByUserIdAndTeamId(actorId, PILOT_TEAM_ID)
    return membership?.role === 'team_admin'
  }
}
