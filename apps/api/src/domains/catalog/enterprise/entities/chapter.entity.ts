import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

export type ReadingLayout = 'pages' | 'long_strip' | 'western'

export interface ChapterProps {
  id: UniqueEntityID
  serieId: UniqueEntityID
  chapterNumber: number
  title: string | null
  volumeNumber: number | null
  language: string
  pageCount: number | null
  publishedDate: Date | null
  isSpecial: boolean
  sortOrder: number
  readingLayoutOverride: ReadingLayout | null
  createdAt: Date
  updatedAt: Date
}

interface CreateChapterProps {
  serieId: UniqueEntityID
  chapterNumber: number
  title: string | null
  volumeNumber: number | null
  language: string
  pageCount: number | null
  publishedDate: Date | null
  isSpecial: boolean
  sortOrder: number
  readingLayoutOverride: ReadingLayout | null
}

export class Chapter extends Entity<ChapterProps> {
  static create(props: CreateChapterProps): Chapter {
    const now = new Date()
    return new Chapter({
      ...props,
      id: UniqueEntityID.create(),
      createdAt: now,
      updatedAt: now,
    })
  }

  static createWithId(id: UniqueEntityID, props: CreateChapterProps): Chapter {
    const now = new Date()
    return new Chapter({
      ...props,
      id,
      createdAt: now,
      updatedAt: now,
    })
  }

  static reconstitute(props: ChapterProps): Chapter {
    return new Chapter(props)
  }

  get serieId(): UniqueEntityID {
    return this.props.serieId
  }

  get chapterNumber(): number {
    return this.props.chapterNumber
  }

  get title(): string | null {
    return this.props.title
  }

  get volumeNumber(): number | null {
    return this.props.volumeNumber
  }

  get language(): string {
    return this.props.language
  }

  get pageCount(): number | null {
    return this.props.pageCount
  }

  get publishedDate(): Date | null {
    return this.props.publishedDate
  }

  get isSpecial(): boolean {
    return this.props.isSpecial
  }

  get sortOrder(): number {
    return this.props.sortOrder
  }

  get readingLayoutOverride(): ReadingLayout | null {
    return this.props.readingLayoutOverride
  }

  get createdAt(): Date {
    return this.props.createdAt
  }

  get updatedAt(): Date {
    return this.props.updatedAt
  }

  setTitle(title: string | null): void {
    this.props.title = title
    this.props.updatedAt = new Date()
  }

  setVolumeNumber(volumeNumber: number | null): void {
    this.props.volumeNumber = volumeNumber
    this.props.updatedAt = new Date()
  }

  setLanguage(language: string): void {
    this.props.language = language
    this.props.updatedAt = new Date()
  }

  setPageCount(pageCount: number | null): void {
    this.props.pageCount = pageCount
    this.props.updatedAt = new Date()
  }

  setPublishedDate(publishedDate: Date | null): void {
    this.props.publishedDate = publishedDate
    this.props.updatedAt = new Date()
  }

  setIsSpecial(isSpecial: boolean): void {
    this.props.isSpecial = isSpecial
    this.props.updatedAt = new Date()
  }

  setSortOrder(sortOrder: number): void {
    this.props.sortOrder = sortOrder
    this.props.updatedAt = new Date()
  }

  setReadingLayoutOverride(readingLayoutOverride: ReadingLayout | null): void {
    this.props.readingLayoutOverride = readingLayoutOverride
    this.props.updatedAt = new Date()
  }
}
