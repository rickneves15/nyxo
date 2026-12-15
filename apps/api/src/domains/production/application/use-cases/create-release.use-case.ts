import { type Either, left, right } from '@/core/either'
import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { ChapterReleaseRepository } from '@/domains/production/application/repositories/chapter-release.repository'
import type { TeamMembershipRepository } from '@/domains/production/application/repositories/team-membership.repository'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import { ChapterRelease } from '@/domains/production/enterprise/entities/chapter-release.entity'
import { ReleaseCreatedEvent } from '@/domains/production/enterprise/events/release-created.event'
import {
  PILOT_TEAM_ID,
  PILOT_WORKFLOW_ID,
} from '@/domains/production/enterprise/pilot-workflow-ids'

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
    private readonly memberships: TeamMembershipRepository,
    private readonly workflows: WorkflowDefinitionRepository,
    private readonly publish: PublishDomainEvent<ReleaseCreatedEvent>
  ) {}

  async execute(input: CreateReleaseInput): Promise<Either<CreateReleaseFailure, ChapterRelease>> {
    if (!input.teamId.equals(PILOT_TEAM_ID)) {
      return left('forbidden')
    }
    const membership = await this.memberships.findByUserIdAndTeamId(input.actorId, input.teamId)
    if (membership?.role !== 'team_admin') {
      return left('forbidden')
    }

    const workflow = await this.workflows.findById(PILOT_WORKFLOW_ID)
    const draft = workflow?.stages[0]
    if (
      !workflow?.isActive ||
      !workflow.isDefault ||
      !workflow.teamId.equals(PILOT_TEAM_ID) ||
      draft?.order !== 0 ||
      draft.name !== 'Draft'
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
