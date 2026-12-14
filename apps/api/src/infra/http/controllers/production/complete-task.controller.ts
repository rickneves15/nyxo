import { Controller, Inject, Param, Patch, Req } from '@nestjs/common'
import {
  type TaskIdParams,
  type TaskProgressResponse,
  taskIdParamsSchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { PilotProgressService } from '@/domains/production/application/services/pilot-progress.service'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { toPilotProgressException } from '@/infra/http/errors/pilot-progress-error'
import { CompleteTaskOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { toTaskProgressResponse } from '@/infra/http/presenters/production/task.presenter'
import { TASKS_ROUTE } from '@/infra/http/routes'

@Controller(TASKS_ROUTE)
export class CompleteTaskController {
  constructor(@Inject(PilotProgressService) private readonly progress: PilotProgressService) {}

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
    if (result.isLeft()) throw toPilotProgressException(result.value, 'Task')
    return toTaskProgressResponse(result.value)
  }
}
