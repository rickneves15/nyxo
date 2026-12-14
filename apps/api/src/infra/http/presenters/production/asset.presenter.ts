import type { AssetPreviewResponse, AssetUploadResponse } from '@nyxo/types/http/production'
import type { ImageAsset } from '@/domains/production/application/repositories/asset.repository'
import type { AssetPreview } from '@/domains/production/application/storage/asset-storage'

export function toAssetPreviewResponse(preview: AssetPreview): AssetPreviewResponse {
  return { url: preview.url, expiresAt: preview.expiresAt.toISOString() }
}

export function toAssetUploadResponse(
  asset: ImageAsset,
  preview: AssetPreview
): AssetUploadResponse {
  const { url, expiresAt } = toAssetPreviewResponse(preview)
  return { asset: { ...asset, previewUrl: url, expiresAt } }
}
