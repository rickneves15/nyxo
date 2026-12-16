import { asc, eq, sql } from 'drizzle-orm'
import type { CatalogChaptersRepository } from '@/domains/catalog/application/repositories/catalog-chapters.repository'
import type { DB } from '@/infra/database/drizzle/client'
import { chapters, series } from '@/infra/database/drizzle/schema/catalog'

export class DrizzleCatalogChaptersRepository implements CatalogChaptersRepository {
  constructor(private readonly database: Pick<DB, 'select'>) {}

  async listPublic() {
    return this.database
      .select({
        id: chapters.id,
        number: sql<string>`${chapters.chapterNumber}::text`,
        title: chapters.title,
        language: chapters.language,
        pageCount: chapters.pageCount,
        publishedDate: chapters.publishedDate,
        isSpecial: chapters.isSpecial,
        sortOrder: chapters.sortOrder,
        serie: { id: series.id, title: series.title },
      })
      .from(chapters)
      .innerJoin(series, eq(chapters.serieId, series.id))
      .where(eq(series.isPublic, true))
      .orderBy(asc(series.title), asc(chapters.sortOrder), asc(chapters.id))
  }
}
