import { productionSubject, releaseReadScopes } from '@nyxo/authorization/production'
import { type Either, left, right } from '@/core/either'
import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { ChapterReleaseRepository } from '@/domains/production/application/repositories/chapter-release.repository'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import type { ProductionAccess } from '@/domains/production/application/services/production-access'
import { ChapterRelease } from '@/domains/production/enterprise/entities/chapter-release.entity'
import { matchesProductionStages } from '@/domains/production/enterprise/entities/workflow-definition.entity'
import { ReleaseCreatedEvent } from '@/domains/production/enterprise/events/release-created.event'

interface CreateReleaseInput {
  chapterId: UniqueEntityID
  teamId: UniqueEntityID
  language: string
  actorId: UniqueEntityID
}

type CreateReleaseFailure = 'forbidden' | 'chapter-not-found' | 'duplicate' | 'workflow-unavailable'

export class CreateReleaseUseCase {
  constructor(
    private readonly releases: ChapterReleaseRepository,
    private readonly access: ProductionAccess,
    private readonly workflows: WorkflowDefinitionRepository,
    private readonly publish: PublishDomainEvent<ReleaseCreatedEvent>
  ) {}

  async execute(input: CreateReleaseInput): Promise<Either<CreateReleaseFailure, ChapterRelease>> {
    const ability = await this.access.forActor(input.actorId)
    const teamId = input.teamId.value
    if (!releaseReadScopes(ability).some((scope) => scope.teamId === teamId))
      return left('forbidden')
    const serieId = await this.access.chapterSerie(input.chapterId)
    if (!serieId) return left('chapter-not-found')
    const target = productionSubject('Release', { teamId, serieId })
    if (!['chapterId', 'teamId', 'language'].every((field) => ability.can('create', target, field)))
      return left('forbidden')

    const workflow = await this.workflows.findDefaultByTeamId(input.teamId)
    const draft = workflow?.stages[0]
    if (
      !workflow?.isActive ||
      !workflow.teamId.equals(input.teamId) ||
      !draft ||
      !matchesProductionStages(workflow.stages)
    ) {
      return left('workflow-unavailable')
    }

    const release = ChapterRelease.createDraft({
      chapterId: input.chapterId,
      teamId: input.teamId,
      language: input.language,
      workflowDefinitionId: workflow.id,
      currentWorkflowStageId: draft.id,
      createdBy: input.actorId,
    })
    const outcome = await this.releases.create(release)
    if (outcome !== 'created') {
      return left(outcome)
    }

    await this.publish(new ReleaseCreatedEvent(release))
    return right(release)
  }
}
