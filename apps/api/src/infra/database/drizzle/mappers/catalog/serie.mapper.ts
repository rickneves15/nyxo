import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { type Demographic, Serie } from '@/domains/catalog/enterprise/entities/serie.entity'
import type { NewSerie, Serie as SerieRow } from '@/infra/database/drizzle/schema/catalog'

export class DrizzleSerieMapper {
  static toEntity(row: SerieRow): Serie {
    return Serie.reconstitute({
      id: UniqueEntityID.createFromString(row.id),
      title: row.title,
      alternativeTitles: row.alternativeTitles ?? [],
      author: row.author,
      artist: row.artist,
      publisher: row.publisher,
      status: row.status,
      demographics: (row.demographics ?? []) as Demographic[],
      genres: row.genres ?? [],
      synopsis: row.synopsis,
      coverImageUrl: row.coverImageUrl,
      readingLayout: row.readingLayout,
      isFullColor: row.isFullColor,
      isPublic: row.isPublic,
      isOfficial: row.isOfficial,
      createdBy: UniqueEntityID.createFromString(row.createdBy),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    })
  }

  static toDrizzle(serie: Serie): NewSerie {
    return {
      id: serie.id.value,
      title: serie.title,
      alternativeTitles: serie.alternativeTitles,
      author: serie.author,
      artist: serie.artist,
      publisher: serie.publisher,
      status: serie.status,
      demographics: serie.demographics as NewSerie['demographics'],
      genres: serie.genres,
      synopsis: serie.synopsis,
      coverImageUrl: serie.coverImageUrl,
      readingLayout: serie.readingLayout,
      isFullColor: serie.isFullColor,
      isPublic: serie.isPublic,
      isOfficial: serie.isOfficial,
      createdBy: serie.createdBy.value,
      createdAt: serie.createdAt,
      updatedAt: serie.updatedAt,
    }
  }
}
