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
import type { ProductionAccess } from '@/domains/production/application/services/production-access'
import type {
  AssetPreview,
  AssetStorage,
} from '@/domains/production/application/storage/asset-storage'
import { canEditReleaseAssets } from '@/domains/production/enterprise/can-edit-release-assets'
import { CorrectionStartedEvent } from '@/domains/production/enterprise/events/production-progress.events'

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

export class AssetService {
  constructor(
    private readonly assets: AssetRepository,
    private readonly access: ProductionAccess,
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
    const access = await this.access.authorize(actorId, 'create', 'Asset', 'Release', releaseId)
    if (access.isLeft()) return left(access.value)
    const { teamId, resource } = access.value
    const release = resource as { status: string; publisherId: string | null }
    if (!canEditReleaseAssets(release.status) || release.publisherId) return left('locked')

    const { bytes, mimeType, type, pageNumber, width, height } = await readUpload()
    const id = UniqueEntityID.create().value
    const key = `releases/${releaseId.value}/${type}/${pageNumber}/${id}.${extensionByMimeType[mimeType]}`
    const asset = { id, type, pageNumber, mimeType, fileSizeBytes: bytes.length, width, height }

    const preview = await this.storage.preview(key)
    const fileUrl = await this.storage.put(key, bytes, mimeType)
    const outcome = await this.assets.insert(teamId, {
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
    const access = await this.access.authorize(actorId, 'correct', 'Asset', 'Release', releaseId)
    if (access.isLeft()) return left(access.value)
    const { teamId } = access.value

    const { bytes, mimeType, type, pageNumber, width, height, correctsAssetId } = await readUpload()
    const id = UniqueEntityID.create().value
    const key = `releases/${releaseId.value}/${type}/${pageNumber}/${id}.${extensionByMimeType[mimeType]}`
    const asset = { id, type, pageNumber, mimeType, fileSizeBytes: bytes.length, width, height }

    const preview = await this.storage.preview(key)
    const fileUrl = await this.storage.put(key, bytes, mimeType)
    const outcome = await this.assets.insert(
      teamId,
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
    const access = await this.access.authorize(actorId, 'correct', 'Asset', 'Release', releaseId)
    if (access.isLeft()) return left(access.value)
    const result = await this.assets.findPendingCorrection(access.value.teamId, releaseId, actorId)
    if (!result) return left('not-found')
    return right(result)
  }

  async preview(
    actorId: UniqueEntityID,
    assetId: UniqueEntityID
  ): Promise<Either<'forbidden' | 'not-found', AssetPreview>> {
    const access = await this.access.authorize(actorId, 'read', 'Asset', 'Asset', assetId)
    if (access.isLeft()) return left(access.value)
    const key = await this.assets.findPreviewKey(access.value.teamId, assetId, actorId)
    if (!key) return left('not-found')

    return right(await this.storage.preview(key))
  }

  async list(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID,
    filters: AssetFilters
  ): Promise<Either<'forbidden' | 'not-found', AssetSummary[]>> {
    const access = await this.access.authorize(actorId, 'read', 'Asset', 'Release', releaseId)
    if (access.isLeft()) return left(access.value)
    const items = await this.assets.list(access.value.teamId, releaseId, filters)
    return items ? right(items) : left('not-found')
  }

  async remove(
    actorId: UniqueEntityID,
    assetId: UniqueEntityID
  ): Promise<Either<'forbidden' | 'not-found' | 'locked', void>> {
    const access = await this.access.authorize(actorId, 'delete', 'Asset', 'Asset', assetId)
    if (access.isLeft()) return left(access.value)
    const { teamId, resource } = access.value
    const release = resource as { status: string; publisherId: string | null }
    if (!canEditReleaseAssets(release.status) || release.publisherId) return left('locked')
    const outcome = await this.assets.softDelete(teamId, assetId)
    return outcome === 'deleted' ? right(undefined) : left(outcome)
  }
}
