import {
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Req,
} from '@nestjs/common'
import {
  type PendingCorrectionParams,
  type PendingCorrectionResponse,
  pendingCorrectionParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotAssetService } from '@/domains/production/application/services/pilot-asset.service'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { GetPendingCorrectionOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toAssetSummary as pendingCorrectionAsset } from '@/infra/http/presenters/production/asset-summary.presenter'
import { RELEASES_ROUTE } from '@/infra/http/routes'

@Controller(RELEASES_ROUTE)
export class GetPendingCorrectionController {
  constructor(@Inject(PilotAssetService) private readonly assets: PilotAssetService) {}

  @Get(':releaseId/correction')
  @HttpCode(HttpStatus.OK)
  @GetPendingCorrectionOpenApi()
  async handle(
    @Param(new ZodValidationPipe(pendingCorrectionParamsSchema)) {
      releaseId,
    }: PendingCorrectionParams,
    @Req() request: AuthenticatedRequest
  ): Promise<PendingCorrectionResponse> {
    const result = await this.assets.pendingCorrection(
      request.user.id,
      UniqueEntityID.createFromString(releaseId.toLowerCase())
    )
    if (result.isLeft()) {
      switch (result.value) {
        case 'forbidden':
          throw new ForbiddenException('Only administrators of the pilot team can view corrections')
        case 'not-found':
          throw new NotFoundException('Release not found')
      }
    }
    const { pending } = result.value
    return {
      pending: pending && { ...pending, asset: pendingCorrectionAsset(pending.asset) },
    }
  }
}
