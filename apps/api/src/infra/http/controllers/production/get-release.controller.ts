import {
  Controller,
  ForbiddenException,
  Get,
  Inject,
  NotFoundException,
  Param,
  Req,
} from '@nestjs/common'
import {
  type ReleaseDetailResponse,
  type ReleaseIdParams,
  releaseIdParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotReleaseQueryService } from '@/domains/production/application/services/pilot-release-query.service'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { GetReleaseOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { ChapterReleasePresenter } from '@/infra/http/presenters/production/chapter-release.presenter'
import { RELEASES_ROUTE } from '@/infra/http/routes'

@Controller(RELEASES_ROUTE)
export class GetReleaseController {
  constructor(
    @Inject(PilotReleaseQueryService) private readonly releases: PilotReleaseQueryService
  ) {}

  @Get(':id')
  @GetReleaseOpenApi()
  async handle(
    @Param(new ZodValidationPipe(releaseIdParamsSchema)) params: ReleaseIdParams,
    @Req() request: AuthenticatedRequest
  ): Promise<ReleaseDetailResponse> {
    const result = await this.releases.get(
      request.user.id,
      UniqueEntityID.createFromString(params.id)
    )
    if (result.isLeft()) {
      if (result.value === 'forbidden') {
        throw new ForbiddenException('Only administrators of the pilot team can view releases')
      }
      throw new NotFoundException('Release not found')
    }
    return ChapterReleasePresenter.toDetailResponse(result.value)
  }
}
