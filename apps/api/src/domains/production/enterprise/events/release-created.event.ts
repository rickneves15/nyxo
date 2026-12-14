import { DomainEvent } from '@/core/events/domain-event'
import type { ChapterRelease } from '@/domains/production/enterprise/entities/chapter-release.entity'

export class ReleaseCreatedEvent extends DomainEvent {
  constructor(release: ChapterRelease) {
    super('production.release.created', release.id, {
      chapterId: release.chapterId.value,
      teamId: release.teamId.value,
      language: release.language,
    })
  }
}
