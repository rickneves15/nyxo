import type { ReleaseDetailResponse } from '@nyxo/types/http/production'
import type { ReleaseDetail } from '@/domains/production/application/repositories/release-queries'

export function toAssetSummary(
  asset: ReleaseDetail['assets'][number]
): ReleaseDetailResponse['assets'][number] {
  return { ...asset, uploadedAt: asset.uploadedAt.toISOString() }
}
