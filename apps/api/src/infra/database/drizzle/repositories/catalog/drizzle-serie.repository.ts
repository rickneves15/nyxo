import { asc, eq } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  Chapter as RepoChapter,
  SerieRepository,
} from '@/domains/catalog/application/repositories/serie.repository'
import type { Serie } from '@/domains/catalog/enterprise/entities/serie.entity'
import type { DB } from '@/infra/database/drizzle/client'
import { DrizzleChapterMapper } from '@/infra/database/drizzle/mappers/catalog/chapter.mapper'
import { DrizzleSerieMapper } from '@/infra/database/drizzle/mappers/catalog/serie.mapper'
import { chapters, series } from '@/infra/database/drizzle/schema/catalog'
import { chapterOrderBy } from '@/infra/database/drizzle/schema/catalog-queries'

export class DrizzleSerieRepository implements SerieRepository {
  constructor(private readonly database: Pick<DB, 'select' | 'insert' | 'update' | 'delete'>) {}

  async findById(id: UniqueEntityID): Promise<Serie | null> {
    const rows = await this.database.select().from(series).where(eq(series.id, id.value)).limit(1)

    const row = rows[0]
    if (!row) {
      return null
    }

    return DrizzleSerieMapper.toEntity(row)
  }

  async findByIdWithChapters(
    id: UniqueEntityID
  ): Promise<{ serie: Serie; chapters: RepoChapter[] } | null> {
    const serieRow = await this.database
      .select()
      .from(series)
      .where(eq(series.id, id.value))
      .limit(1)

    const row = serieRow[0]
    if (!row) {
      return null
    }

    const chapterRows = await this.database
      .select()
      .from(chapters)
      .where(eq(chapters.serieId, id.value))
      .orderBy(...chapterOrderBy())

    const serie = DrizzleSerieMapper.toEntity(row)
    const chaptersEntities = chapterRows.map((row) =>
      this.mapToRepoChapter(DrizzleChapterMapper.toEntity(row))
    )

    return { serie, chapters: chaptersEntities }
  }

  private mapToRepoChapter(chapter: ReturnType<typeof DrizzleChapterMapper.toEntity>): RepoChapter {
    return {
      id: chapter.id,
      chapterNumber: String(chapter.chapterNumber),
      title: chapter.title,
      volumeNumber: chapter.volumeNumber,
      language: chapter.language,
      pageCount: chapter.pageCount,
      publishedDate: chapter.publishedDate,
      isSpecial: chapter.isSpecial,
      sortOrder: chapter.sortOrder,
      readingLayoutOverride: chapter.readingLayoutOverride,
    }
  }

  async findAll(): Promise<Serie[]> {
    const rows = await this.database.select().from(series).orderBy(asc(series.title))

    return rows.map(DrizzleSerieMapper.toEntity)
  }

  async findPublic(): Promise<Serie[]> {
    const rows = await this.database
      .select()
      .from(series)
      .where(eq(series.isPublic, true))
      .orderBy(asc(series.title))

    return rows.map(DrizzleSerieMapper.toEntity)
  }

  async findByTitle(title: string): Promise<Serie | null> {
    const rows = await this.database.select().from(series).where(eq(series.title, title)).limit(1)

    const row = rows[0]
    if (!row) {
      return null
    }

    return DrizzleSerieMapper.toEntity(row)
  }

  async save(serie: Serie): Promise<void> {
    const drizzleSerie = DrizzleSerieMapper.toDrizzle(serie)

    await this.database
      .insert(series)
      .values(drizzleSerie)
      .onConflictDoUpdate({
        target: series.id,
        set: {
          title: drizzleSerie.title,
          alternativeTitles: drizzleSerie.alternativeTitles,
          author: drizzleSerie.author,
          artist: drizzleSerie.artist,
          publisher: drizzleSerie.publisher,
          status: drizzleSerie.status,
          demographics: drizzleSerie.demographics,
          genres: drizzleSerie.genres,
          synopsis: drizzleSerie.synopsis,
          coverImageUrl: drizzleSerie.coverImageUrl,
          readingLayout: drizzleSerie.readingLayout,
          isFullColor: drizzleSerie.isFullColor,
          isPublic: drizzleSerie.isPublic,
          isOfficial: drizzleSerie.isOfficial,
          updatedAt: drizzleSerie.updatedAt,
        },
      })
  }
}
