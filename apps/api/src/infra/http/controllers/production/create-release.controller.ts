import {
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  HttpCode,
  HttpStatus,
  Inject,
  NotFoundException,
  Post,
  Req,
  ServiceUnavailableException,
} from '@nestjs/common'
import {
  type CreateReleaseBody,
  type CreateReleaseResponse,
  createReleaseBodySchema,
} from '@nyxo/types/http/production'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { CreateReleaseUseCase } from '@/domains/production/application/use-cases/create-release.use-case'
import type { AuthenticatedRequest } from '@/infra/auth/auth.guard'
import { CreateReleaseOpenApi } from '@/infra/http/openapi/production.openapi'
import { ZodValidationPipe } from '@/infra/http/pipes/zod-validation.pipe'
import { ChapterReleasePresenter } from '@/infra/http/presenters/production/chapter-release.presenter'
import { RELEASES_ROUTE } from '@/infra/http/routes'

@Controller(RELEASES_ROUTE)
export class CreateReleaseController {
  constructor(
    @Inject(CreateReleaseUseCase)
    private readonly createRelease: CreateReleaseUseCase
  ) {}

  @Post()
  @CreateReleaseOpenApi()
  @HttpCode(HttpStatus.CREATED)
  async handle(
    @Body(new ZodValidationPipe(createReleaseBodySchema)) body: CreateReleaseBody,
    @Req() request: AuthenticatedRequest
  ): Promise<CreateReleaseResponse> {
    const result = await this.createRelease.execute({
      chapterId: UniqueEntityID.createFromString(body.chapterId.toLowerCase()),
      teamId: UniqueEntityID.createFromString(body.teamId.toLowerCase()),
      language: body.language,
      actorId: request.user.id,
    })

    if (result.isLeft()) {
      switch (result.value) {
        case 'forbidden':
          throw new ForbiddenException('Only administrators of the pilot team can create releases')
        case 'chapter-not-found':
          throw new NotFoundException('Chapter not found')
        case 'duplicate':
          throw new ConflictException(
            'A release already exists for this team, chapter, and language'
          )
        case 'workflow-unavailable':
          throw new ServiceUnavailableException('The fixed pilot workflow has not been provisioned')
      }
    }

    return ChapterReleasePresenter.toCreateResponse(result.value)
  }
}
