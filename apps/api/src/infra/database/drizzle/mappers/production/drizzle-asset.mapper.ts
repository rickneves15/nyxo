import type { ReleaseDetail } from '@/domains/production/application/repositories/release-queries'
import type { Asset as AssetRow } from '@/infra/database/drizzle/schema/production'

type AssetSummary = ReleaseDetail['assets'][number]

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
