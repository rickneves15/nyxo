import { Body, Controller, HttpCode, HttpStatus, Inject, Param, Post, Req } from '@nestjs/common'
import {
  type AdvanceReleaseBody,
  type AdvanceReleaseResponse,
  advanceReleaseBodySchema,
  type ReleaseIdParams,
  releaseIdParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { ProgressService } from '@/domains/production/application/services/progress.service'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { toProgressException } from '@/infra/http/errors/progress-error'
import { AdvanceReleaseOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { ChapterReleasePresenter } from '@/infra/http/presenters/production/chapter-release.presenter'
import { RELEASES_ROUTE } from '@/infra/http/routes'

@Controller(RELEASES_ROUTE)
export class AdvanceReleaseController {
  constructor(@Inject(ProgressService) private readonly progress: ProgressService) {}

  @Post(':id/advance')
  @HttpCode(HttpStatus.OK)
  @AdvanceReleaseOpenApi()
  async handle(
    @Param(new ZodValidationPipe(releaseIdParamsSchema)) { id }: ReleaseIdParams,
    @Body(new ZodValidationPipe(advanceReleaseBodySchema)) { targetStageId }: AdvanceReleaseBody,
    @Req() request: AuthenticatedRequest
  ): Promise<AdvanceReleaseResponse> {
    const result = await this.progress.advance(
      request.user.id,
      UniqueEntityID.createFromString(id),
      UniqueEntityID.createFromString(targetStageId.toLowerCase())
    )
    if (result.isLeft()) throw toProgressException(result.value, 'Release')
    return ChapterReleasePresenter.toReleaseResponse(result.value)
  }
}
