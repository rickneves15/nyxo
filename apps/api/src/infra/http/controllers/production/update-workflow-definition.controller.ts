import {
  Body,
  ConflictException,
  Controller,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Patch,
  Req,
  UnprocessableEntityException,
  UseGuards,
} from '@nestjs/common'
import type {
  UpdateWorkflowDefinitionBody,
  WorkflowDefinitionSingleResponse,
} from '@nyxo/types/http/production'
import {
  updateWorkflowDefinitionBodySchema,
  workflowDefinitionParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { FixedPilotWorkflowError } from '@/domains/production/application/errors/fixed-pilot-workflow.error'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import { WorkflowValidationError } from '@/domains/production/application/errors/workflow-validation.error'
import type { WorkflowStageInput } from '@/domains/production/application/services/workflow-definition.service'
import { UpdateWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/update-workflow-definition.use-case'
import { SerieRole } from '@/domains/production/enterprise/entities/workflow-stage.entity'
import { TeamAdminGuard, type TeamAdminRequest } from '@/infra/auth/team-admin.guard'
import { UpdateWorkflowDefinitionOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { WorkflowDefinitionPresenter } from '@/infra/http/presenters/production/workflow-definition.presenter'
import { WORKFLOWS_ROUTE } from '@/infra/http/routes'

@UseGuards(TeamAdminGuard)
@Controller(WORKFLOWS_ROUTE)
export class UpdateWorkflowDefinitionController {
  constructor(
    @Inject(UpdateWorkflowDefinitionUseCase)
    private readonly updateWorkflowDefinition: UpdateWorkflowDefinitionUseCase
  ) {}

  @Patch(':id')
  @UpdateWorkflowDefinitionOpenApi()
  async handle(
    @Param(new ZodValidationPipe(workflowDefinitionParamsSchema)) params: { id: string },
    @Body(new ZodValidationPipe(updateWorkflowDefinitionBodySchema))
    body: UpdateWorkflowDefinitionBody,
    @Req() request: TeamAdminRequest
  ): Promise<WorkflowDefinitionSingleResponse> {
    const workflowId = UniqueEntityID.createFromString(params.id)
    const teamId = request.teamId

    const stages = body.stages?.map((s) => ({
      name: s.name,
      order: s.order,
      requiredRole: s.requiredRole
        ? SerieRole[s.requiredRole.toUpperCase() as keyof typeof SerieRole]
        : undefined,
      isQaStage: s.isQaStage,
    }))

    const updates: { name?: string; isActive?: boolean; stages?: WorkflowStageInput[] } = {}
    if (body.name !== undefined) updates.name = body.name
    if (body.isActive !== undefined) updates.isActive = body.isActive
    if (stages !== undefined) updates.stages = stages

    const result = await this.updateWorkflowDefinition.execute({
      actorId: request.user.id,
      actorTeamRole: 'team_admin',
      workflowId,
      teamId,
      ...updates,
    })

    if (result.isLeft()) {
      const error = result.value
      if (error instanceof FixedPilotWorkflowError) {
        throw new ConflictException(error.message)
      }
      if (error instanceof WorkflowNotFoundError) {
        throw new NotFoundException({
          statusCode: HttpStatus.NOT_FOUND,
          message: error.message,
          error: 'Not Found',
        })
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
