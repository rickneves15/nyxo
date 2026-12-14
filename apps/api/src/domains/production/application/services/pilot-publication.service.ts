import { type Either, left, right } from '@/core/either'
import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  PrivatePublicationContent,
  PublicationRepository,
} from '@/domains/production/application/repositories/publication.repository'
import type { TeamMembershipRepository } from '@/domains/production/application/repositories/team-membership.repository'
import type {
  AssetPreview,
  AssetStorage,
} from '@/domains/production/application/storage/asset-storage'
import type { Publication } from '@/domains/production/enterprise/entities/publication.entity'
import { ReleasePublishedEvent } from '@/domains/production/enterprise/events/release-published.event'
import { PILOT_TEAM_ID } from '@/domains/production/enterprise/pilot-workflow-ids'

export interface PrivatePublicationView extends Omit<PrivatePublicationContent, 'pages'> {
  pages: (AssetPreview & {
    id: string
    pageNumber: number
    width: number | null
    height: number | null
  })[]
}

export class PilotPublicationService {
  constructor(
    private readonly publications: PublicationRepository,
    private readonly memberships: TeamMembershipRepository,
    private readonly storage: AssetStorage,
    private readonly publishEvent: PublishDomainEvent<ReleasePublishedEvent>
  ) {}

  async publish(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID
  ): Promise<Either<'forbidden' | 'not-found' | 'invalid-transition', Publication>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')
    const result = await this.publications.publish(releaseId, actorId)
    if (result.isLeft()) return left(result.value)
    const { publication, created } = result.value
    if (created) await this.publishEvent(new ReleasePublishedEvent(publication))
    return right(publication)
  }

  async read(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID
  ): Promise<PrivatePublicationView | null> {
    if (!(await this.isPilotTeamAdmin(actorId))) return null
    const content = await this.publications.findReadable(releaseId, actorId)
    if (!content) return null

    const pages = await Promise.all(
      content.pages.map(async ({ fileKey, ...page }) => ({
        ...page,
        ...(await this.storage.preview(fileKey)),
      }))
    )
    return { ...content, pages }
  }

  private async isPilotTeamAdmin(actorId: UniqueEntityID) {
    const membership = await this.memberships.findByUserIdAndTeamId(actorId, PILOT_TEAM_ID)
    return membership?.role === 'team_admin'
  }
}
