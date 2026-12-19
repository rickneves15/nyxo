import { type Either, left, right } from '@/core/either'
import type { PublishDomainEvent } from '@/core/events/publish-domain-event'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  PrivatePublicationContent,
  PublicationRepository,
} from '@/domains/production/application/repositories/publication.repository'
import type { ProductionAccess } from '@/domains/production/application/services/production-access'
import type {
  AssetPreview,
  AssetStorage,
} from '@/domains/production/application/storage/asset-storage'
import type { Publication } from '@/domains/production/enterprise/entities/publication.entity'
import { ReleasePublishedEvent } from '@/domains/production/enterprise/events/release-published.event'

export interface PrivatePublicationView extends Omit<PrivatePublicationContent, 'pages'> {
  pages: (AssetPreview & Omit<PrivatePublicationContent['pages'][number], 'fileKey'>)[]
}

export class PublicationService {
  constructor(
    private readonly publications: PublicationRepository,
    private readonly access: ProductionAccess,
    private readonly storage: AssetStorage,
    private readonly publishEvent: PublishDomainEvent<ReleasePublishedEvent>
  ) {}

  async publish(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID
  ): Promise<Either<'forbidden' | 'not-found' | 'invalid-transition', Publication>> {
    const access = await this.access.authorize(
      actorId,
      'publish',
      'Publication',
      'Release',
      releaseId
    )
    if (access.isLeft()) return left(access.value)
    const result = await this.publications.publish(access.value.teamId, releaseId, actorId)
    if (result.isLeft()) return left(result.value)
    const { publication, created } = result.value
    if (created) await this.publishEvent(new ReleasePublishedEvent(publication))
    return right(publication)
  }

  async read(
    actorId: UniqueEntityID,
    releaseId: UniqueEntityID
  ): Promise<PrivatePublicationView | null> {
    const access = await this.access.authorize(actorId, 'read', 'Publication', 'Release', releaseId)
    if (access.isLeft()) return null
    const content = await this.publications.findReadable(access.value.teamId, releaseId)
    if (!content) return null

    const pages = await Promise.all(
      content.pages.map(async ({ fileKey, ...page }) => ({
        ...page,
        ...(await this.storage.preview(fileKey)),
      }))
    )
    return { ...content, pages }
  }
}
