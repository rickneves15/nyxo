import { DomainEvent } from '@/core/events/domain-event'
import type { Publication } from '@/domains/production/enterprise/entities/publication.entity'

export class ReleasePublishedEvent extends DomainEvent {
  constructor(publication: Publication) {
    super('production.release.published', publication.chapterReleaseId, {
      publicationId: publication.id.value,
      publishedBy: publication.publishedBy.value,
    })
  }
}
