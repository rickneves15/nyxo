import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { ReleaseDetail, ReleaseSummary } from './release-queries'

export type ImageAssetType = 'raw' | 'cleaned' | 'redraw' | 'typeset' | 'final'
export type ImageMimeType = 'image/jpeg' | 'image/png' | 'image/webp'
export type AssetSummary = ReleaseDetail['assets'][number]

export interface AssetFilters {
  type?: AssetSummary['type'] | undefined
  pageNumber?: number | undefined
}

export interface ImageAsset {
  id: string
  type: ImageAssetType
  pageNumber: number
  mimeType: ImageMimeType
  fileSizeBytes: number
  width: number
  height: number
}

export interface NewImageAsset {
  metadata: ImageAsset
  chapterReleaseId: UniqueEntityID
  fileKey: string
  fileUrl: string
  uploadedBy: UniqueEntityID
}

export interface PendingCorrection {
  asset: AssetSummary
  correctsAssetId: string
}

export type AssetInsertOutcome =
  | 'inserted'
  | 'duplicate'
  | 'not-found'
  | 'locked'
  | 'invalid-correction'
  | 'correction-pending'

export abstract class AssetRepository {
  abstract findReleaseStatus(
    teamId: UniqueEntityID,
    releaseId: UniqueEntityID
  ): Promise<{ status: ReleaseSummary['status']; publisherId: string | null } | null>

  abstract insert(
    teamId: UniqueEntityID,
    asset: NewImageAsset,
    correctionOf?: string
  ): Promise<AssetInsertOutcome>

  abstract findPendingCorrection(
    teamId: UniqueEntityID,
    releaseId: UniqueEntityID,
    actorId: UniqueEntityID
  ): Promise<{ pending: PendingCorrection | null } | null>

  abstract findPreviewKey(
    teamId: UniqueEntityID,
    assetId: UniqueEntityID,
    actorId: UniqueEntityID
  ): Promise<string | null>

  abstract list(
    teamId: UniqueEntityID,
    releaseId: UniqueEntityID,
    filters: AssetFilters
  ): Promise<AssetSummary[] | null>

  abstract softDelete(
    teamId: UniqueEntityID,
    assetId: UniqueEntityID
  ): Promise<'deleted' | 'not-found' | 'locked'>
}
