import { Controller, HttpCode, HttpStatus, Inject, Param, Post, Req } from '@nestjs/common'
import {
  type PublishReleaseResponse,
  type ReleaseIdParams,
  releaseIdParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotPublicationService } from '@/domains/production/application/services/pilot-publication.service'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { toPilotProgressException } from '@/infra/http/errors/pilot-progress-error'
import { PublishReleaseOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toPublishReleaseResponse } from '@/infra/http/presenters/production/publication.presenter'
import { RELEASES_ROUTE } from '@/infra/http/routes'

@Controller(RELEASES_ROUTE)
export class PublishReleaseController {
  constructor(
    @Inject(PilotPublicationService) private readonly publications: PilotPublicationService
  ) {}

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @PublishReleaseOpenApi()
  async handle(
    @Param(new ZodValidationPipe(releaseIdParamsSchema)) { id }: ReleaseIdParams,
    @Req() request: AuthenticatedRequest
  ): Promise<PublishReleaseResponse> {
    const result = await this.publications.publish(
      request.user.id,
      UniqueEntityID.createFromString(id.toLowerCase())
    )
    if (result.isLeft()) throw toPilotProgressException(result.value, 'Release')
    return toPublishReleaseResponse(result.value)
  }
}
