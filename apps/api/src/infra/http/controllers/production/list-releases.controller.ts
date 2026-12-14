import { Controller, ForbiddenException, Get, Inject, Query, Req } from '@nestjs/common'
import {
  type ListReleasesQuery,
  type ListReleasesResponse,
  listReleasesQuerySchema,
} from '@nyxo/types/http/production'
import { PilotReleaseQueryService } from '@/domains/production/application/services/pilot-release-query.service'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { ListReleasesOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { ChapterReleasePresenter } from '@/infra/http/presenters/production/chapter-release.presenter'
import { RELEASES_ROUTE } from '@/infra/http/routes'

@Controller(RELEASES_ROUTE)
export class ListReleasesController {
  constructor(
    @Inject(PilotReleaseQueryService) private readonly releases: PilotReleaseQueryService
  ) {}

  @Get()
  @ListReleasesOpenApi()
  async handle(
    @Query(new ZodValidationPipe(listReleasesQuerySchema)) query: ListReleasesQuery,
    @Req() request: AuthenticatedRequest
  ): Promise<ListReleasesResponse> {
    const result = await this.releases.list(request.user.id, query)
    if (result.isLeft()) {
      throw new ForbiddenException('Only administrators of the pilot team can view releases')
    }
    return ChapterReleasePresenter.toListResponse(result.value)
  }
}
