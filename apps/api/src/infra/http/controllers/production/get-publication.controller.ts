import {
  Controller,
  Get,
  Header,
  Inject,
  NotFoundException,
  Param,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common'
import {
  type PrivatePublicationResponse,
  type ReleaseIdParams,
  releaseIdParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotPublicationService } from '@/domains/production/application/services/pilot-publication.service'
import { AssetStorageUnavailableError } from '@/domains/production/application/storage/asset-storage'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { GetPublicationOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toPrivatePublicationResponse } from '@/infra/http/presenters/production/publication.presenter'
import { RELEASES_ROUTE } from '@/infra/http/routes'

@Controller(RELEASES_ROUTE)
export class GetPublicationController {
  constructor(
    @Inject(PilotPublicationService) private readonly publications: PilotPublicationService
  ) {}

  @Get(':id/publication')
  @Header('Cache-Control', 'no-store')
  @GetPublicationOpenApi()
  async handle(
    @Param(new ZodValidationPipe(releaseIdParamsSchema)) { id }: ReleaseIdParams,
    @Req() request: AuthenticatedRequest
  ): Promise<PrivatePublicationResponse> {
    try {
      const content = await this.publications.read(
        request.user.id,
        UniqueEntityID.createFromString(id)
      )
      if (!content) throw new NotFoundException('Publication not found')
      return toPrivatePublicationResponse(content)
    } catch (error) {
      if (error instanceof AssetStorageUnavailableError) {
        throw new ServiceUnavailableException(error.message, { cause: error })
      }
      throw error
    }
  }
}
