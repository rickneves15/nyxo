import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { Publication } from '@/domains/production/enterprise/entities/publication.entity'
import type { Publication as PublicationRow } from '@/infra/database/drizzle/schema/production'

export function toDrizzlePublication(publication: Publication): PublicationRow {
  return {
    id: publication.id.value,
    chapterReleaseId: publication.chapterReleaseId.value,
    visibility: publication.visibility,
    status: publication.status,
    publishedBy: publication.publishedBy.value,
    publishedAt: publication.publishedAt,
  }
}

export function toDomainPublication(row: PublicationRow): Publication {
  return Publication.reconstitute({
    id: UniqueEntityID.createFromString(row.id),
    chapterReleaseId: UniqueEntityID.createFromString(row.chapterReleaseId),
    publishedBy: UniqueEntityID.createFromString(row.publishedBy),
    publishedAt: row.publishedAt,
  })
}
