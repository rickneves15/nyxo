import { Entity } from '@/core/entities/entity'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

export type SerieStatus = 'ongoing' | 'completed' | 'hiatus' | 'cancelled'
export type Demographic = 'shounen' | 'shoujo' | 'seinen' | 'josei' | 'kodomomuke'
export type ReadingLayout = 'pages' | 'long_strip' | 'western'

export interface SerieProps {
  id: UniqueEntityID
  title: string
  alternativeTitles: string[]
  author: string
  artist: string | null
  publisher: string | null
  status: SerieStatus
  demographics: Demographic[]
  genres: string[]
  synopsis: string | null
  coverImageUrl: string | null
  readingLayout: ReadingLayout
  isFullColor: boolean
  isPublic: boolean
  isOfficial: boolean
  createdBy: UniqueEntityID
  createdAt: Date
  updatedAt: Date
}

interface CreateSerieProps {
  title: string
  alternativeTitles: string[]
  author: string
  artist: string | null
  publisher: string | null
  status: SerieStatus
  demographics: Demographic[]
  genres: string[]
  synopsis: string | null
  coverImageUrl: string | null
  readingLayout: ReadingLayout
  isFullColor: boolean
  isPublic: boolean
  isOfficial: boolean
  createdBy: UniqueEntityID
}

export class Serie extends Entity<SerieProps> {
  static create(props: CreateSerieProps): Serie {
    const now = new Date()
    return new Serie({
      ...props,
      id: UniqueEntityID.create(),
      createdAt: now,
      updatedAt: now,
    })
  }

  static createWithId(id: UniqueEntityID, props: CreateSerieProps): Serie {
    const now = new Date()
    return new Serie({
      ...props,
      id,
      createdAt: now,
      updatedAt: now,
    })
  }

  static reconstitute(props: SerieProps): Serie {
    return new Serie(props)
  }

  get title(): string {
    return this.props.title
  }

  get alternativeTitles(): string[] {
    return this.props.alternativeTitles
  }

  get author(): string {
    return this.props.author
  }

  get artist(): string | null {
    return this.props.artist
  }

  get publisher(): string | null {
    return this.props.publisher
  }

  get status(): SerieStatus {
    return this.props.status
  }

  get demographics(): Demographic[] {
    return this.props.demographics
  }

  get genres(): string[] {
    return this.props.genres
  }

  get synopsis(): string | null {
    return this.props.synopsis
  }

  get coverImageUrl(): string | null {
    return this.props.coverImageUrl
  }

  get readingLayout(): ReadingLayout {
    return this.props.readingLayout
  }

  get isFullColor(): boolean {
    return this.props.isFullColor
  }

  get isPublic(): boolean {
    return this.props.isPublic
  }

  get isOfficial(): boolean {
    return this.props.isOfficial
  }

  get createdBy(): UniqueEntityID {
    return this.props.createdBy
  }

  get createdAt(): Date {
    return this.props.createdAt
  }

  get updatedAt(): Date {
    return this.props.updatedAt
  }

  setTitle(title: string): void {
    this.props.title = title
    this.props.updatedAt = new Date()
  }

  setAlternativeTitles(alternativeTitles: string[]): void {
    this.props.alternativeTitles = alternativeTitles
    this.props.updatedAt = new Date()
  }

  setAuthor(author: string): void {
    this.props.author = author
    this.props.updatedAt = new Date()
  }

  setArtist(artist: string | null): void {
    this.props.artist = artist
    this.props.updatedAt = new Date()
  }

  setPublisher(publisher: string | null): void {
    this.props.publisher = publisher
    this.props.updatedAt = new Date()
  }

  setStatus(status: SerieStatus): void {
    this.props.status = status
    this.props.updatedAt = new Date()
  }

  setDemographics(demographics: Demographic[]): void {
    this.props.demographics = demographics
    this.props.updatedAt = new Date()
  }

  setGenres(genres: string[]): void {
    this.props.genres = genres
    this.props.updatedAt = new Date()
  }

  setSynopsis(synopsis: string | null): void {
    this.props.synopsis = synopsis
    this.props.updatedAt = new Date()
  }

  setCoverImageUrl(coverImageUrl: string | null): void {
    this.props.coverImageUrl = coverImageUrl
    this.props.updatedAt = new Date()
  }

  setReadingLayout(readingLayout: ReadingLayout): void {
    this.props.readingLayout = readingLayout
    this.props.updatedAt = new Date()
  }

  setIsFullColor(isFullColor: boolean): void {
    this.props.isFullColor = isFullColor
    this.props.updatedAt = new Date()
  }

  setIsPublic(isPublic: boolean): void {
    this.props.isPublic = isPublic
    this.props.updatedAt = new Date()
  }

  setIsOfficial(isOfficial: boolean): void {
    this.props.isOfficial = isOfficial
    this.props.updatedAt = new Date()
  }
}
