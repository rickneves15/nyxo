import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { ImageMimeType } from '@/domains/production/application/repositories/asset.repository'
import {
  type AssetStorage,
  AssetStorageUnavailableError,
} from '@/domains/production/application/storage/asset-storage'
import { readAssetStorageEnv } from '@/infra/env/env'

const previewLifetimeSeconds = 3600

export class S3AssetStorage implements AssetStorage {
  private connection?: { client: S3Client; signer: S3Client; bucket: string }

  put(key: string, bytes: Uint8Array, mimeType: ImageMimeType) {
    return this.execute(async (client, bucket) => {
      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: key,
          Body: bytes,
          ContentType: mimeType,
        })
      )
      return `s3://${bucket}/${key}`
    })
  }

  preview(key: string) {
    return this.execute(async (_client, bucket, signer) => {
      const signingDate = new Date(Math.floor(Date.now() / 1000) * 1000)
      const url = await getSignedUrl(
        signer,
        new GetObjectCommand({
          Bucket: bucket,
          Key: key,
          ResponseCacheControl: 'private, no-store',
        }),
        { expiresIn: previewLifetimeSeconds, signingDate }
      )
      return { url, expiresAt: new Date(signingDate.getTime() + previewLifetimeSeconds * 1000) }
    })
  }

  remove(key: string) {
    return this.execute(async (client, bucket) => {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }))
    })
  }

  private async execute<T>(
    operation: (client: S3Client, bucket: string, signer: S3Client) => Promise<T>
  ): Promise<T> {
    try {
      if (!this.connection) {
        const { ASSET_BUCKET, ASSET_S3_ENDPOINT, ASSET_S3_PUBLIC_ENDPOINT, AWS_REGION } =
          readAssetStorageEnv()
        const client = new S3Client({
          region: AWS_REGION,
          ...(ASSET_S3_ENDPOINT ? { endpoint: ASSET_S3_ENDPOINT, forcePathStyle: true } : {}),
        })
        this.connection = {
          bucket: ASSET_BUCKET,
          client,
          signer: ASSET_S3_PUBLIC_ENDPOINT
            ? new S3Client({
                region: AWS_REGION,
                endpoint: ASSET_S3_PUBLIC_ENDPOINT,
                forcePathStyle: true,
              })
            : client,
        }
      }
      const { client, bucket, signer } = this.connection
      return await operation(client, bucket, signer)
    } catch (cause) {
      throw new AssetStorageUnavailableError(cause)
    }
  }
}
