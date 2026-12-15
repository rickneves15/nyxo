import { Controller, Get, Inject } from '@nestjs/common'
import type { CatalogChaptersResponse } from '@nyxo/types/http/catalog'
import { CatalogChaptersRepository } from '@/domains/catalog/application/repositories/catalog-chapters.repository'
import { ListCatalogChaptersOpenApi } from '@/infra/http/openapi/catalog.openapi'
import { CATALOG_CHAPTERS_ROUTE } from '@/infra/http/routes'

@Controller(CATALOG_CHAPTERS_ROUTE)
export class ListCatalogChaptersController {
  constructor(
    @Inject(CatalogChaptersRepository) private readonly chapters: CatalogChaptersRepository
  ) {}

  @Get()
  @ListCatalogChaptersOpenApi()
  async handle(): Promise<CatalogChaptersResponse> {
    return { data: await this.chapters.listPublic() }
  }
}
