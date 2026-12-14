import {
  Controller,
  ForbiddenException,
  Get,
  Inject,
  Param,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common'
import {
  type PilotBoardParams,
  type PilotBoardResponse,
  pilotBoardParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotReleaseQueryService } from '@/domains/production/application/services/pilot-release-query.service'
import { PILOT_TEAM_ID } from '@/domains/production/enterprise/pilot-workflow-ids'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { GetPilotBoardOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { ChapterReleasePresenter } from '@/infra/http/presenters/production/chapter-release.presenter'
import { TEAM_BOARD_ROUTE } from '@/infra/http/routes'

@Controller(TEAM_BOARD_ROUTE)
export class GetPilotBoardController {
  constructor(
    @Inject(PilotReleaseQueryService) private readonly releases: PilotReleaseQueryService
  ) {}

  @Get()
  @GetPilotBoardOpenApi()
  async handle(
    @Param(new ZodValidationPipe(pilotBoardParamsSchema)) { teamId }: PilotBoardParams,
    @Req() request: AuthenticatedRequest
  ): Promise<PilotBoardResponse> {
    const team =
      teamId === 'solo-pilot'
        ? PILOT_TEAM_ID
        : UniqueEntityID.createFromString(teamId.toLowerCase())
    const result = await this.releases.board(request.user.id, team)
    if (result.isLeft()) {
      if (result.value === 'forbidden') {
        throw new ForbiddenException('Only administrators of the pilot team can view its board')
      }
      throw new ServiceUnavailableException('The fixed pilot workflow has not been provisioned')
    }
    return ChapterReleasePresenter.toBoardResponse(team.value, result.value)
  }
}
