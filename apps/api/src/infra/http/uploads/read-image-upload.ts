import {
  BadRequestException,
  HttpException,
  PayloadTooLargeException,
  UnprocessableEntityException,
  UnsupportedMediaTypeException,
} from '@nestjs/common'
import '@fastify/multipart'
import { assetUploadFieldsSchema } from '@nyxo/types/http/production'
import type { FastifyRequest } from 'fastify'
import sharp from 'sharp'
import type { ImageUpload } from '@/domains/production/application/services/asset.service'

const maxImageBytes = 50 * 1024 * 1024
const mimeByFormat = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const

export async function readImageUpload(
  request: FastifyRequest
): Promise<ImageUpload & { correctsAssetId?: string | undefined }> {
  if (!request.isMultipart()) throw new BadRequestException('Expected multipart/form-data')

  const { file, fields } = await readParts(request)
  return processImageUpload(file, fields)
}

async function processImageUpload(
  file: { bytes: Buffer; mimeType: string } | undefined,
  fields: { type?: unknown; pageNumber?: unknown; correction?: unknown; correctsAssetId?: unknown }
): Promise<ImageUpload & { correctsAssetId?: string | undefined }> {
  const result = assetUploadFieldsSchema.safeParse(fields)
  if (!file || !result.success) {
    throw new BadRequestException(
      'Exactly one file, an image asset type, and a positive page number are required'
    )
  }
  if (!Object.values(mimeByFormat).some((mimeType) => mimeType === file.mimeType)) {
    throw new UnsupportedMediaTypeException('Only JPEG, PNG, and WebP images are accepted')
  }

  try {
    const image = sharp(file.bytes, { limitInputPixels: 40_000_000, failOn: 'warning' })
    const { format, width, height } = await image.metadata()
    const mimeType =
      format && Object.hasOwn(mimeByFormat, format)
        ? mimeByFormat[format as keyof typeof mimeByFormat]
        : undefined
    if (mimeType === undefined || mimeType !== file.mimeType) {
      throw new UnsupportedMediaTypeException('The image format must match the declared MIME type')
    }
    if (!width || !height || Math.min(width, height) < 800) {
      throw new UnprocessableEntityException(
        'The shorter side of the image must be at least 800 pixels'
      )
    }
    await image.stats()
    const base = { ...result.data, mimeType, bytes: file.bytes, width, height }
    return { ...base, correctsAssetId: result.data.correctsAssetId?.toLowerCase() }
  } catch (error) {
    if (error instanceof HttpException) throw error
    throw new UnprocessableEntityException('The image is invalid or exceeds the decoder limits')
  }
}

async function readParts(request: FastifyRequest) {
  const fields: {
    type?: unknown
    pageNumber?: unknown
    correction?: unknown
    correctsAssetId?: unknown
  } = {}
  let file: { bytes: Buffer; mimeType: string } | undefined
  try {
    for await (const part of request.parts({
      limits: { files: 1, fields: 4, parts: 6, fieldSize: 128, fileSize: maxImageBytes + 1 },
    })) {
      if (part.type === 'file') {
        const bytes = await part.toBuffer()
        if (bytes.length > maxImageBytes) throw tooLarge()
        if (part.fieldname !== 'file')
          throw new BadRequestException('The image field must be named file')
        if (!part.mimetype) throw new BadRequestException('File MIME type is required')
        file = { bytes, mimeType: part.mimetype }
      } else {
        const { fieldname } = part
        if (
          (fieldname !== 'type' &&
            fieldname !== 'pageNumber' &&
            fieldname !== 'correction' &&
            fieldname !== 'correctsAssetId') ||
          Object.hasOwn(fields, fieldname) ||
          part.fieldnameTruncated ||
          part.valueTruncated
        ) {
          throw new BadRequestException('Unexpected or repeated multipart field')
        }
        fields[fieldname] = part.value
      }
    }
  } catch (error) {
    if (error instanceof HttpException) throw error
    if (error instanceof request.server.multipartErrors.RequestFileTooLargeError) throw tooLarge()
    throw new BadRequestException('Malformed multipart upload')
  }
  return { file, fields }
}

function tooLarge() {
  return new PayloadTooLargeException('The image must be at most 50 MiB')
}
