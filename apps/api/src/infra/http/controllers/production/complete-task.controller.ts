import { Controller, Inject, Param, Patch, Req } from '@nestjs/common'
import {
  type TaskIdParams,
  type TaskProgressResponse,
  taskIdParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { ProgressService } from '@/domains/production/application/services/progress.service'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { toProgressException } from '@/infra/http/errors/progress-error'
import { CompleteTaskOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toTaskProgressResponse } from '@/infra/http/presenters/production/task.presenter'
import { TASKS_ROUTE } from '@/infra/http/routes'

@Controller(TASKS_ROUTE)
export class CompleteTaskController {
  constructor(@Inject(ProgressService) private readonly progress: ProgressService) {}

  @Patch(':id/complete')
  @CompleteTaskOpenApi()
  async handle(
    @Param(new ZodValidationPipe(taskIdParamsSchema)) { id }: TaskIdParams,
    @Req() request: AuthenticatedRequest
  ): Promise<TaskProgressResponse> {
    const result = await this.progress.changeTask(
      request.user.id,
      UniqueEntityID.createFromString(id),
      'complete'
    )
    if (result.isLeft()) throw toProgressException(result.value, 'Task')
    return toTaskProgressResponse(result.value)
  }
}
