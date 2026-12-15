import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Param,
  Post,
  Req,
  UnprocessableEntityException,
} from '@nestjs/common'
import {
  type CreateTaskBody,
  type CreateTaskParams,
  type CreateTaskResponse,
  createTaskBodySchema,
  createTaskParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { CreateTaskUseCase } from '@/domains/production/application/use-cases/create-task.use-case'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { CreateTaskOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toCreateTaskResponse } from '@/infra/http/presenters/production/task.presenter'
import { RELEASES_ROUTE } from '@/infra/http/routes'

@Controller(RELEASES_ROUTE)
export class CreateTaskController {
  constructor(@Inject(CreateTaskUseCase) private readonly createTask: CreateTaskUseCase) {}

  @Post(':releaseId/tasks')
  @HttpCode(HttpStatus.CREATED)
  @CreateTaskOpenApi()
  async handle(
    @Param(new ZodValidationPipe(createTaskParamsSchema)) { releaseId }: CreateTaskParams,
    @Body(new ZodValidationPipe(createTaskBodySchema)) body: CreateTaskBody,
    @Req() request: AuthenticatedRequest
  ): Promise<CreateTaskResponse> {
    const result = await this.createTask.execute({
      actorId: request.user.id,
      chapterReleaseId: UniqueEntityID.createFromString(releaseId),
      workflowStageId: UniqueEntityID.createFromString(body.workflowStageId),
      assigneeId: body.assigneeId
        ? UniqueEntityID.createFromString(body.assigneeId.toLowerCase())
        : undefined,
      pageRange: body.pageRange,
      priority: body.priority,
    })

    if (result.isLeft()) {
      switch (result.value) {
        case 'forbidden':
          throw new ForbiddenException(
            'Only pilot team administrators can assign tasks to themselves'
          )
        case 'invalid-page-range':
          throw new BadRequestException('Page range must use ascending positive bounds, e.g. 1-10')
        case 'release-not-found':
          throw new NotFoundException('Release not found')
        case 'invalid-stage':
          throw new UnprocessableEntityException('Stage does not belong to the release workflow')
        case 'stage-passed':
          throw new ConflictException('The release has already passed this stage')
      }
    }
    return toCreateTaskResponse(result.value)
  }
}
