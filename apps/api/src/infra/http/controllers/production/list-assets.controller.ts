import {
  Controller,
  ForbiddenException,
  Get,
  Inject,
  NotFoundException,
  Param,
  Query,
  Req,
} from '@nestjs/common'
import {
  type AssetUploadParams,
  assetUploadParamsSchema,
  type ListAssetsQuery,
  type ListAssetsResponse,
  listAssetsQuerySchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotAssetService } from '@/domains/production/application/services/pilot-asset.service'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { ListAssetsOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toAssetSummary } from '@/infra/http/presenters/production/asset-summary.presenter'
import { ASSETS_ROUTE, RELEASES_ROUTE } from '@/infra/http/routes'

@Controller(RELEASES_ROUTE)
export class ListAssetsController {
  constructor(@Inject(PilotAssetService) private readonly assets: PilotAssetService) {}

  @Get(`:releaseId/${ASSETS_ROUTE}`)
  @ListAssetsOpenApi()
  async handle(
    @Param(new ZodValidationPipe(assetUploadParamsSchema)) { releaseId }: AssetUploadParams,
    @Query(new ZodValidationPipe(listAssetsQuerySchema)) query: ListAssetsQuery,
    @Req() request: AuthenticatedRequest
  ): Promise<ListAssetsResponse> {
    const result = await this.assets.list(
      request.user.id,
      UniqueEntityID.createFromString(releaseId),
      query
    )
    if (result.isLeft()) {
      if (result.value === 'forbidden') {
        throw new ForbiddenException('Only administrators of the pilot team can list assets')
      }
      throw new NotFoundException('Release not found')
    }
    return { data: result.value.map(toAssetSummary) }
  }
}
