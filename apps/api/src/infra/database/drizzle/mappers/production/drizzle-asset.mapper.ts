import type {
  AssetSummary,
  NewImageAsset,
} from '@/domains/production/application/repositories/asset.repository'
import type { Asset as AssetRow, NewAsset } from '@/infra/database/drizzle/schema/production'

export function toDrizzleAsset(asset: NewImageAsset): NewAsset {
  return {
    ...asset.metadata,
    chapterReleaseId: asset.chapterReleaseId.value,
    fileKey: asset.fileKey,
    fileUrl: asset.fileUrl,
    uploadedBy: asset.uploadedBy.value,
  }
}

export function toAssetSummary(row: Pick<AssetRow, keyof AssetSummary>): AssetSummary {
  return {
    id: row.id,
    type: row.type,
    pageNumber: row.pageNumber,
    mimeType: row.mimeType,
    fileSizeBytes: row.fileSizeBytes,
    width: row.width,
    height: row.height,
    uploadedAt: row.uploadedAt,
  }
}
