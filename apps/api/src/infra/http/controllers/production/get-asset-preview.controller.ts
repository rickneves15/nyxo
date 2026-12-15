import {
  Controller,
  ForbiddenException,
  Get,
  Header,
  Inject,
  NotFoundException,
  Param,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common'
import {
  type AssetIdParams,
  type AssetPreviewResponse,
  assetIdParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotAssetService } from '@/domains/production/application/services/pilot-asset.service'
import { AssetStorageUnavailableError } from '@/domains/production/application/storage/asset-storage'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { GetAssetPreviewOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toAssetPreviewResponse } from '@/infra/http/presenters/production/asset.presenter'
import { ASSETS_ROUTE } from '@/infra/http/routes'

@Controller(ASSETS_ROUTE)
export class GetAssetPreviewController {
  constructor(@Inject(PilotAssetService) private readonly assets: PilotAssetService) {}

  @Get(':id/url')
  @Header('Cache-Control', 'no-store')
  @GetAssetPreviewOpenApi()
  async handle(
    @Param(new ZodValidationPipe(assetIdParamsSchema)) { id }: AssetIdParams,
    @Req() request: AuthenticatedRequest
  ): Promise<AssetPreviewResponse> {
    try {
      const result = await this.assets.preview(request.user.id, UniqueEntityID.createFromString(id))
      if (result.isLeft()) {
        if (result.value === 'forbidden') {
          throw new ForbiddenException('Only administrators of the pilot team can preview assets')
        }
        throw new NotFoundException('Asset not found')
      }
      return toAssetPreviewResponse(result.value)
    } catch (error) {
      if (error instanceof AssetStorageUnavailableError) {
        throw new ServiceUnavailableException(error.message, { cause: error })
      }
      throw error
    }
  }
}
