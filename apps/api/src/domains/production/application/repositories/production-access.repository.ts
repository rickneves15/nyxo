import type { ProductionMembership, ProductionResource } from '@nyxo/authorization/production'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

export abstract class ProductionAccessRepository {
  abstract memberships(actorId: UniqueEntityID): Promise<ProductionMembership[]>

  abstract resource(
    kind: 'Release' | 'Task' | 'Asset',
    id: UniqueEntityID
  ): Promise<ProductionResource | null>

  abstract chapterSerie(chapterId: UniqueEntityID): Promise<string | null>
}
