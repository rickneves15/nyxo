interface CatalogChapter {
  id: string
  number: string
  title: string | null
  language: string
  pageCount: number | null
  serie: { id: string; title: string }
}

export abstract class CatalogChaptersRepository {
  abstract listPublic(): Promise<CatalogChapter[]>
}
