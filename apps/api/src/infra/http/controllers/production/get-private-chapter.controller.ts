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
  type PrivateChapterParams,
  type PrivateChapterResponse,
  privateChapterParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotPublicationService } from '@/domains/production/application/services/pilot-publication.service'
import { AssetStorageUnavailableError } from '@/domains/production/application/storage/asset-storage'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { GetPrivateChapterOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toPrivateChapterResponse } from '@/infra/http/presenters/production/publication.presenter'
import { CHAPTER_ROUTE } from '@/infra/http/routes'

@Controller(CHAPTER_ROUTE)
export class GetPrivateChapterController {
  constructor(
    @Inject(PilotPublicationService) private readonly publications: PilotPublicationService
  ) {}

  @Get(':chapterReleaseId')
  @Header('Cache-Control', 'no-store')
  @GetPrivateChapterOpenApi()
  async handle(
    @Param(new ZodValidationPipe(privateChapterParamsSchema)) {
      chapterReleaseId,
    }: PrivateChapterParams,
    @Req() request: AuthenticatedRequest
  ): Promise<PrivateChapterResponse> {
    try {
      const content = await this.publications.read(
        request.user.id,
        UniqueEntityID.createFromString(chapterReleaseId)
      )
      if (!content) throw new NotFoundException('Publication not found')
      return toPrivateChapterResponse(content)
    } catch (error) {
      if (error instanceof AssetStorageUnavailableError) {
        throw new ServiceUnavailableException(error.message, { cause: error })
      }
      throw error
    }
  }
}
