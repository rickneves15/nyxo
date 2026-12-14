import {
  Controller,
  Get,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common'
import type { WorkflowDefinitionSingleResponse } from '@nyxo/types/http/production'
import { workflowDefinitionParamsSchema } from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import { GetWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/get-workflow-definition.use-case'
import { TeamAdminGuard, type TeamAdminRequest } from '@/infra/auth/team-admin.guard'
import { GetWorkflowDefinitionOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { WorkflowDefinitionPresenter } from '@/infra/http/presenters/production/workflow-definition.presenter'
import { WORKFLOWS_ROUTE } from '@/infra/http/routes'

@UseGuards(TeamAdminGuard)
@Controller(WORKFLOWS_ROUTE)
export class GetWorkflowDefinitionController {
  constructor(
    @Inject(GetWorkflowDefinitionUseCase)
    private readonly getWorkflowDefinition: GetWorkflowDefinitionUseCase
  ) {}

  @Get(':id')
  @GetWorkflowDefinitionOpenApi()
  async handle(
    @Param(new ZodValidationPipe(workflowDefinitionParamsSchema)) params: { id: string },
    @Req() request: TeamAdminRequest
  ): Promise<WorkflowDefinitionSingleResponse> {
    const workflowId = UniqueEntityID.createFromString(params.id)
    const teamId = request.teamId

    const result = await this.getWorkflowDefinition.execute({
      actorId: request.user.id,
      actorTeamRole: 'team_admin',
      workflowId,
      teamId,
    })

    if (result.isLeft()) {
      const error = result.value
      if (error instanceof WorkflowNotFoundError) {
        throw new NotFoundException({
          statusCode: HttpStatus.NOT_FOUND,
          message: error.message,
          error: 'Not Found',
        })
      }
      throw error
    }

    return {
      data: WorkflowDefinitionPresenter.toViewModel(result.value.workflow),
    }
  }
}
