interface CatalogChapter {
  id: string
  number: string
  title: string | null
  language: string
  pageCount: number | null
  publishedDate: string | null
  isSpecial: boolean
  sortOrder: number
  serie: { id: string; title: string }
}

export abstract class CatalogChaptersRepository {
  abstract listPublic(): Promise<CatalogChapter[]>
}
