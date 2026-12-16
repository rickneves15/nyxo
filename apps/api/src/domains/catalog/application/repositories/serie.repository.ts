import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { Serie } from '@/domains/catalog/enterprise/entities/serie.entity'

export abstract class SerieRepository {
  abstract findById(id: UniqueEntityID): Promise<Serie | null>
  abstract findByIdWithChapters(
    id: UniqueEntityID
  ): Promise<{ serie: Serie; chapters: Chapter[] } | null>
  abstract findAll(): Promise<Serie[]>
  abstract findPublic(): Promise<Serie[]>
  abstract findByTitle(title: string): Promise<Serie | null>
  abstract save(serie: Serie): Promise<void>
}

export interface Chapter {
  id: UniqueEntityID
  chapterNumber: string
  title: string | null
  volumeNumber: number | null
  language: string
  pageCount: number | null
  publishedDate: Date | null
  isSpecial: boolean
  sortOrder: number
  readingLayoutOverride: 'pages' | 'long_strip' | 'western' | null
}
