import { and, eq } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { ChapterRepository } from '@/domains/catalog/application/repositories/chapter.repository'
import type { Chapter } from '@/domains/catalog/enterprise/entities/chapter.entity'
import type { DB } from '@/infra/database/drizzle/client'
import { DrizzleChapterMapper } from '@/infra/database/drizzle/mappers/catalog/chapter.mapper'
import { chapters } from '@/infra/database/drizzle/schema/catalog'
import { chapterOrderBy } from '@/infra/database/drizzle/schema/catalog-queries'

export class DrizzleChapterRepository implements ChapterRepository {
  constructor(private readonly database: Pick<DB, 'select' | 'insert' | 'update' | 'delete'>) {}

  async findById(id: UniqueEntityID): Promise<Chapter | null> {
    const rows = await this.database
      .select()
      .from(chapters)
      .where(eq(chapters.id, id.value))
      .limit(1)

    const row = rows[0]
    if (!row) {
      return null
    }

    return DrizzleChapterMapper.toEntity(row)
  }

  async findBySerieId(serieId: UniqueEntityID): Promise<Chapter[]> {
    const rows = await this.database
      .select()
      .from(chapters)
      .where(eq(chapters.serieId, serieId.value))
      .orderBy(...chapterOrderBy())

    return rows.map(DrizzleChapterMapper.toEntity)
  }

  async findBySerieIdAndNumber(
    serieId: UniqueEntityID,
    number: number,
    language: string
  ): Promise<Chapter | null> {
    const rows = await this.database
      .select()
      .from(chapters)
      .where(
        and(
          eq(chapters.serieId, serieId.value),
          eq(chapters.chapterNumber, number),
          eq(chapters.language, language)
        )
      )
      .limit(1)

    const row = rows[0]
    if (!row) {
      return null
    }

    return DrizzleChapterMapper.toEntity(row)
  }

  async findBySerieIdOrdered(serieId: UniqueEntityID): Promise<Chapter[]> {
    const rows = await this.database
      .select()
      .from(chapters)
      .where(eq(chapters.serieId, serieId.value))
      .orderBy(...chapterOrderBy())

    return rows.map(DrizzleChapterMapper.toEntity)
  }

  async save(chapter: Chapter): Promise<void> {
    const drizzleChapter = DrizzleChapterMapper.toDrizzle(chapter)

    await this.database
      .insert(chapters)
      .values(drizzleChapter)
      .onConflictDoUpdate({
        target: [chapters.serieId, chapters.chapterNumber, chapters.language],
        set: {
          title: drizzleChapter.title,
          volumeNumber: drizzleChapter.volumeNumber,
          pageCount: drizzleChapter.pageCount,
          publishedDate: drizzleChapter.publishedDate,
          isSpecial: drizzleChapter.isSpecial,
          sortOrder: drizzleChapter.sortOrder,
          readingLayoutOverride: drizzleChapter.readingLayoutOverride,
          updatedAt: drizzleChapter.updatedAt,
        },
      })
  }
}
