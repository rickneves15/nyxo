import {
  ConflictException,
  Controller,
  ForbiddenException,
  Header,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Post,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common'
import {
  type AssetUploadParams,
  type AssetUploadResponse,
  assetUploadParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotAssetService } from '@/domains/production/application/services/pilot-asset.service'
import { AssetStorageUnavailableError } from '@/domains/production/application/storage/asset-storage'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { UploadAssetOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toAssetUploadResponse } from '@/infra/http/presenters/production/asset.presenter'
import { ASSETS_ROUTE, RELEASES_ROUTE } from '@/infra/http/routes'
import { readImageUpload } from '@/infra/http/uploads/read-image-upload'

@Controller(RELEASES_ROUTE)
export class UploadAssetController {
  constructor(@Inject(PilotAssetService) private readonly assets: PilotAssetService) {}

  @Post(`:releaseId/${ASSETS_ROUTE}`)
  @HttpCode(HttpStatus.CREATED)
  @Header('Cache-Control', 'no-store')
  @UploadAssetOpenApi()
  async handle(
    @Param(new ZodValidationPipe(assetUploadParamsSchema)) { releaseId }: AssetUploadParams,
    @Req() request: AuthenticatedRequest
  ): Promise<AssetUploadResponse> {
    try {
      const actorId = request.user.id
      const release = UniqueEntityID.createFromString(releaseId.toLowerCase())
      const { correctsAssetId, ...upload } = await readImageUpload(request)
      const resultEither = correctsAssetId
        ? await this.assets.correction(actorId, release, async () => ({
            ...upload,
            correctsAssetId,
          }))
        : await this.assets.upload(actorId, release, async () => upload)

      if (resultEither.isLeft()) {
        switch (resultEither.value) {
          case 'forbidden':
            throw new ForbiddenException('Only administrators of the pilot team can upload assets')
          case 'not-found':
            throw new NotFoundException('Release not found')
          case 'duplicate':
            throw new ConflictException(
              'This release already has an asset of this type on that page'
            )
          case 'invalid-correction':
            throw new ConflictException('The correction request is invalid for this release')
          case 'correction-pending':
            throw new ConflictException('A correction for this release is already pending')
          case 'locked':
            throw new ConflictException('Assets cannot be changed in this release status')
        }
      }
      return toAssetUploadResponse(resultEither.value.asset, resultEither.value.preview)
    } catch (error) {
      if (error instanceof AssetStorageUnavailableError) {
        throw new ServiceUnavailableException(error.message, { cause: error })
      }
      throw error
    }
  }
}
