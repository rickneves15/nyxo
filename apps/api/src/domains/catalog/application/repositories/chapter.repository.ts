import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { Chapter } from '@/domains/catalog/enterprise/entities/chapter.entity'

export abstract class ChapterRepository {
  abstract findById(id: UniqueEntityID): Promise<Chapter | null>
  abstract findBySerieId(serieId: UniqueEntityID): Promise<Chapter[]>
  abstract findBySerieIdAndNumber(
    serieId: UniqueEntityID,
    number: number,
    language: string
  ): Promise<Chapter | null>
  abstract findBySerieIdOrdered(serieId: UniqueEntityID): Promise<Chapter[]>
  abstract save(chapter: Chapter): Promise<void>
}
