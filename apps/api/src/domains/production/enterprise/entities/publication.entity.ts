import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

interface PublicationProps {
  id: UniqueEntityID
  chapterReleaseId: UniqueEntityID
  publishedBy: UniqueEntityID
  publishedAt: Date
}

export class Publication extends Entity<PublicationProps> {
  static publishPrivately(
    chapterReleaseId: UniqueEntityID,
    publishedBy: UniqueEntityID
  ): Publication {
    return new Publication({
      id: UniqueEntityID.create(),
      chapterReleaseId,
      publishedBy,
      publishedAt: new Date(),
    })
  }

  static reconstitute(props: PublicationProps): Publication {
    return new Publication(props)
  }

  readonly visibility = 'private'
  readonly status = 'live'

  get chapterReleaseId() {
    return this.props.chapterReleaseId
  }

  get publishedBy() {
    return this.props.publishedBy
  }

  get publishedAt() {
    return this.props.publishedAt
  }
}
