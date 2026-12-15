import {
  Body,
  ConflictException,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  UnprocessableEntityException,
  UseGuards,
} from '@nestjs/common'
import type {
  CreateWorkflowDefinitionBody,
  WorkflowDefinitionCreateResponse,
} from '@nyxo/types/http/production'
import { createWorkflowDefinitionBodySchema } from '@nyxo/types/http/production'
import { FixedPilotWorkflowError } from '@/domains/production/application/errors/fixed-pilot-workflow.error'
import { WorkflowValidationError } from '@/domains/production/application/errors/workflow-validation.error'
import { CreateWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/create-workflow-definition.use-case'
import { SerieRole } from '@/domains/production/enterprise/entities/workflow-stage.entity'
import { TeamAdminGuard, type TeamAdminRequest } from '@/infra/auth/team-admin.guard'
import { CreateWorkflowDefinitionOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { WorkflowDefinitionPresenter } from '@/infra/http/presenters/production/workflow-definition.presenter'
import { TEAM_WORKFLOWS_ROUTE } from '@/infra/http/routes'

@UseGuards(TeamAdminGuard)
@Controller(TEAM_WORKFLOWS_ROUTE)
export class CreateWorkflowDefinitionController {
  constructor(
    @Inject(CreateWorkflowDefinitionUseCase)
    private readonly createWorkflowDefinition: CreateWorkflowDefinitionUseCase
  ) {}

  @Post()
  @CreateWorkflowDefinitionOpenApi()
  @HttpCode(HttpStatus.CREATED)
  async handle(
    @Body(new ZodValidationPipe(createWorkflowDefinitionBodySchema))
    body: CreateWorkflowDefinitionBody,
    @Req() request: TeamAdminRequest
  ): Promise<WorkflowDefinitionCreateResponse> {
    const teamId = request.teamId
    const userId = request.user.id
    const stages = body.stages.map((s) => ({
      name: s.name,
      order: s.order,
      requiredRole: s.requiredRole
        ? SerieRole[s.requiredRole.toUpperCase() as keyof typeof SerieRole]
        : undefined,
      isQaStage: s.isQaStage,
    }))

    const result = await this.createWorkflowDefinition.execute({
      actorId: userId,
      actorTeamRole: 'team_admin',
      teamId,
      name: body.name,
      stages,
      isDefault: false,
    })

    if (result.isLeft()) {
      const error = result.value
      if (error instanceof FixedPilotWorkflowError) {
        throw new ConflictException(error.message)
      }
      if (error instanceof WorkflowValidationError) {
        throw new UnprocessableEntityException({
          statusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          message: error.message,
          error: 'Unprocessable Entity',
        })
      }
      throw error
    }

    return {
      data: WorkflowDefinitionPresenter.toViewModel(result.value.workflow),
    }
  }
}
