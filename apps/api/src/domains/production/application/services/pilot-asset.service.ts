import { type Either, left, right } from '@/core/either'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  AssetFilters,
  AssetRepository,
  AssetSummary,
  ImageAsset,
  ImageAssetType,
  ImageMimeType,
} from '@/domains/production/application/repositories/asset.repository'
import type { TeamMembershipRepository } from '@/domains/production/application/repositories/team-membership.repository'
import type {
  AssetPreview,
  AssetStorage,
} from '@/domains/production/application/storage/asset-storage'
import { canEditReleaseAssets } from '@/domains/production/enterprise/can-edit-release-assets'
import { PILOT_TEAM_ID } from '@/domains/production/enterprise/pilot-workflow-ids'

export interface ImageUpload {
  type: ImageAssetType
  pageNumber: number
  mimeType: ImageMimeType
  bytes: Uint8Array
  width: number
  height: number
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
    private readonly storage: AssetStorage
  ) {}

  async upload(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID,
    readUpload: () => Promise<ImageUpload>
  ): Promise<
    Either<
      'forbidden' | 'not-found' | 'duplicate' | 'locked',
      { asset: ImageAsset; preview: AssetPreview }
    >
  > {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')
    const release = await this.assets.findReleaseStatus(PILOT_TEAM_ID, releaseId)
    if (!release) return left('not-found')
    if (!canEditReleaseAssets(release.status)) return left('locked')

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
