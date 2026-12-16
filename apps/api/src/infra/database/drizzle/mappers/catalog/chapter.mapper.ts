import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { Chapter } from '@/domains/catalog/enterprise/entities/chapter.entity'
import type { Chapter as ChapterRow, NewChapter } from '@/infra/database/drizzle/schema/catalog'

export class DrizzleChapterMapper {
  static toEntity(row: ChapterRow): Chapter {
    return Chapter.reconstitute({
      id: UniqueEntityID.createFromString(row.id),
      serieId: UniqueEntityID.createFromString(row.serieId),
      chapterNumber: Number(row.chapterNumber),
      title: row.title,
      volumeNumber: row.volumeNumber,
      language: row.language,
      pageCount: row.pageCount,
      publishedDate: row.publishedDate ? new Date(row.publishedDate) : null,
      isSpecial: row.isSpecial,
      sortOrder: row.sortOrder,
      readingLayoutOverride: row.readingLayoutOverride,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    })
  }

  static toDrizzle(chapter: Chapter): NewChapter {
    return {
      id: chapter.id.value,
      serieId: chapter.serieId.value,
      chapterNumber: chapter.chapterNumber,
      title: chapter.title,
      volumeNumber: chapter.volumeNumber,
      language: chapter.language,
      pageCount: chapter.pageCount,
      publishedDate: chapter.publishedDate
        ? chapter.publishedDate.toISOString().split('T')[0]
        : null,
      isSpecial: chapter.isSpecial,
      sortOrder: chapter.sortOrder,
      readingLayoutOverride: chapter.readingLayoutOverride,
      updatedAt: chapter.updatedAt,
    }
  }
}
