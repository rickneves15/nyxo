import type { Either } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { Publication } from '@/domains/production/enterprise/entities/publication.entity'

export interface PrivatePublicationContent {
  publication: Publication
  chapter: { serieTitle: string; number: string; title: string | null }
  readingLayout: 'pages' | 'long_strip' | 'western'
  isFullColor: boolean
  pages: {
    id: string
    pageNumber: number
    fileKey: string
    width: number | null
    height: number | null
  }[]
}

export abstract class PublicationRepository {
  abstract publish(
    teamId: UniqueEntityID,
    releaseId: UniqueEntityID,
    actorId: UniqueEntityID
  ): Promise<
    Either<'not-found' | 'invalid-transition', { publication: Publication; created: boolean }>
  >

  abstract findReadable(
    teamId: UniqueEntityID,
    releaseId: UniqueEntityID
  ): Promise<PrivatePublicationContent | null>
}
