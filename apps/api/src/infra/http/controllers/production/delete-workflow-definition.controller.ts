import {
  ConflictException,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common'
import { workflowDefinitionParamsSchema } from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { FixedPilotWorkflowError } from '@/domains/production/application/errors/fixed-pilot-workflow.error'
import { WorkflowInUseError } from '@/domains/production/application/errors/workflow-in-use.error'
import { WorkflowNotFoundError } from '@/domains/production/application/errors/workflow-not-found.error'
import { DeleteWorkflowDefinitionUseCase } from '@/domains/production/application/use-cases/delete-workflow-definition.use-case'
import { TeamAdminGuard, type TeamAdminRequest } from '@/infra/auth/team-admin.guard'
import { DeleteWorkflowDefinitionOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { WORKFLOWS_ROUTE } from '@/infra/http/routes'

@UseGuards(TeamAdminGuard)
@Controller(WORKFLOWS_ROUTE)
export class DeleteWorkflowDefinitionController {
  constructor(
    @Inject(DeleteWorkflowDefinitionUseCase)
    private readonly deleteWorkflowDefinition: DeleteWorkflowDefinitionUseCase
  ) {}

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @DeleteWorkflowDefinitionOpenApi()
  async handle(
    @Param(new ZodValidationPipe(workflowDefinitionParamsSchema)) params: { id: string },
    @Req() request: TeamAdminRequest
  ): Promise<void> {
    const workflowId = UniqueEntityID.createFromString(params.id)
    const teamId = request.teamId

    const result = await this.deleteWorkflowDefinition.execute({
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
      if (error instanceof WorkflowInUseError || error instanceof FixedPilotWorkflowError) {
        throw new ConflictException({
          statusCode: HttpStatus.CONFLICT,
          message: error.message,
          error: 'Conflict',
        })
      }
      throw error
    }
  }
}
