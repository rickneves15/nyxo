import { Controller, Get, Inject, Req, UseGuards } from '@nestjs/common'
import type { WorkflowDefinitionListResponse } from '@nyxo/types/http/production'
import { GetWorkflowDefinitionsUseCase } from '@/domains/production/application/use-cases/get-workflow-definitions.use-case'
import { TeamAdminGuard, type TeamAdminRequest } from '@/infra/auth/team-admin.guard'
import { GetWorkflowDefinitionsOpenApi } from '@/infra/http/openapi/production.openapi'
import { WorkflowDefinitionPresenter } from '@/infra/http/presenters/production/workflow-definition.presenter'
import { TEAM_WORKFLOWS_ROUTE } from '@/infra/http/routes'

@UseGuards(TeamAdminGuard)
@Controller(TEAM_WORKFLOWS_ROUTE)
export class ListWorkflowDefinitionsController {
  constructor(
    @Inject(GetWorkflowDefinitionsUseCase)
    private readonly getWorkflowDefinitions: GetWorkflowDefinitionsUseCase
  ) {}

  @Get()
  @GetWorkflowDefinitionsOpenApi()
  async handle(@Req() request: TeamAdminRequest): Promise<WorkflowDefinitionListResponse> {
    const teamId = request.teamId

    const result = await this.getWorkflowDefinitions.execute({
      actorId: request.user.id,
      actorTeamRole: 'team_admin',
      teamId,
    })

    if (result.isLeft()) {
      throw result.value
    }

    return {
      data: WorkflowDefinitionPresenter.toViewModelList(result.value.workflows),
    }
  }
}
