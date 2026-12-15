import {
  ConflictException,
  Controller,
  Delete,
  ForbiddenException,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Req,
} from '@nestjs/common'
import { type AssetIdParams, assetIdParamsSchema } from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotAssetService } from '@/domains/production/application/services/pilot-asset.service'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { DeleteAssetOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { ASSETS_ROUTE } from '@/infra/http/routes'

@Controller(ASSETS_ROUTE)
export class DeleteAssetController {
  constructor(@Inject(PilotAssetService) private readonly assets: PilotAssetService) {}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @DeleteAssetOpenApi()
  async handle(
    @Param(new ZodValidationPipe(assetIdParamsSchema)) { id }: AssetIdParams,
    @Req() request: AuthenticatedRequest
  ): Promise<void> {
    const result = await this.assets.remove(request.user.id, UniqueEntityID.createFromString(id))
    if (result.isLeft()) {
      switch (result.value) {
        case 'forbidden':
          throw new ForbiddenException('Only administrators of the pilot team can remove assets')
        case 'not-found':
          throw new NotFoundException('Asset not found')
        case 'locked':
          throw new ConflictException('Assets cannot be changed in this release status')
      }
    }
  }
}
