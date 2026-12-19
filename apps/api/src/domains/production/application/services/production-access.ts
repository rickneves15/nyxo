import {
  defineProductionAbility,
  type ProductionAction,
  type ProductionResource,
  type ProductionSubject,
  productionSubject,
} from '@nyxo/authorization/production'
import { type Either, left, right } from '@/core/either'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { ProductionAccessRepository } from '@/domains/production/application/repositories/production-access.repository'

export class ProductionAccess {
  constructor(private readonly records: ProductionAccessRepository) {}

  async forActor(actorId: UniqueEntityID) {
    const memberships = await this.records.memberships(actorId)
    return defineProductionAbility(actorId.value, memberships)
  }

  chapterSerie(chapterId: UniqueEntityID) {
    return this.records.chapterSerie(chapterId)
  }

  async authorize(
    actorId: UniqueEntityID,
    action: ProductionAction,
    subject: ProductionSubject,
    kind: 'Release' | 'Task' | 'Asset',
    id: UniqueEntityID,
    fields?: readonly string[]
  ): Promise<
    Either<
      'forbidden' | 'not-found',
      {
        resource: ProductionResource
        ability: ReturnType<typeof defineProductionAbility>
        teamId: UniqueEntityID
      }
    >
  > {
    const ability = await this.forActor(actorId)
    const resource = await this.records.resource(kind, id)
    const canActSomewhere = ability.can(action, subject)
    const hasProduction = ability.can('read', 'Release')
    if (!resource)
      return canActSomewhere || hasProduction
        ? left('not-found' as const)
        : left('forbidden' as const)

    const teamId = UniqueEntityID.createFromString(resource.teamId)
    const target = productionSubject(subject, resource)
    if (!ability.can(action, target)) {
      const canSeeProduction = ability.can('read', productionSubject('Release', resource))
      return canSeeProduction || (!canActSomewhere && !hasProduction)
        ? left('forbidden' as const)
        : left('not-found' as const)
    }
    if (fields?.some((field) => !ability.can(action, target, field))) {
      return left('forbidden' as const)
    }
    return right({ resource, ability, teamId })
  }
}

export function providedFields(value: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, entry]) => {
    if (entry === undefined) return []
    const field = `${prefix}${key}`
    if (!Array.isArray(entry)) return [field]
    return [field, ...entry.flatMap((item) => providedFields(item, `${field}.`))]
  })
}

export function workflowTarget(teamId: UniqueEntityID, resource?: ProductionResource) {
  return productionSubject('Workflow', resource ?? { teamId: teamId.value })
}
