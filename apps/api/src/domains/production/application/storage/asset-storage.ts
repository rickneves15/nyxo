import type { ImageMimeType } from '@/domains/production/application/repositories/asset.repository'

export interface AssetPreview {
  url: string
  expiresAt: Date
}

export class AssetStorageUnavailableError extends Error {
  constructor(cause: unknown) {
    super('Asset storage is unavailable', { cause })
  }
}

export abstract class AssetStorage {
  abstract put(key: string, bytes: Uint8Array, mimeType: ImageMimeType): Promise<string>

  abstract preview(key: string): Promise<AssetPreview>

  abstract remove(key: string): Promise<void>
}
