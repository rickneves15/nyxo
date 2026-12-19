import {
  type ProductionAbility,
  type ProductionResource,
  productionSubject,
  releaseReadScopes,
} from '@nyxo/authorization/production'
import { type Either, left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  ReleaseBoardColumn,
  ReleaseDetail,
  ReleaseFilters,
  ReleasePage,
  ReleaseQueries,
  ReleaseSummary,
  ReleaseView,
} from '@/domains/production/application/repositories/release-queries'
import type { WorkflowDefinitionRepository } from '@/domains/production/application/repositories/workflow-definition.repository'
import type { ProductionAccess } from '@/domains/production/application/services/production-access'
import { matchesProductionStages } from '@/domains/production/enterprise/entities/workflow-definition.entity'

export class ReleaseQueryService {
  constructor(
    private readonly releases: ReleaseQueries,
    private readonly access: ProductionAccess,
    private readonly workflows: WorkflowDefinitionRepository
  ) {}

  async list(
    actorId: UniqueEntityID,
    {
      privatePublication,
      teamId,
      ...filters
    }: Omit<ReleaseFilters, 'publisherId'> & {
      privatePublication?: 'live' | undefined
      teamId?: string | undefined
    }
  ): Promise<Either<'forbidden', ReleasePage<ReleaseView>>> {
    const ability = await this.access.forActor(actorId)
    const scopes = releaseReadScopes(ability).filter(
      (scope) => teamId === undefined || scope.teamId === teamId.toLowerCase()
    )
    if (!scopes.length) return left('forbidden')
    const page = await this.releases.list(scopes, {
      ...filters,
      publisherId: privatePublication === 'live' ? actorId : undefined,
    })
    return right({
      pagination: page.pagination,
      data: page.data.map(({ serieId, ...release }) =>
        projectRelease(ability, { teamId: release.teamId, serieId }, release)
      ),
    })
  }

  async get(
    actorId: UniqueEntityID,
    id: UniqueEntityID
  ): Promise<Either<'forbidden' | 'not-found', ReleaseDetail<ReleaseView>>> {
    const access = await this.access.authorize(actorId, 'read', 'Release', 'Release', id)
    if (access.isLeft()) return left(access.value)
    const { teamId, ability, resource } = access.value
    const detail = await this.releases.findDetail(teamId, id)
    if (!detail) return left('not-found')
    return right({ ...detail, release: projectRelease(ability, resource, detail.release) })
  }

  async board(
    actorId: UniqueEntityID,
    teamId: UniqueEntityID
  ): Promise<Either<'forbidden' | 'workflow-unavailable', ReleaseBoardColumn[]>> {
    const ability = await this.access.forActor(actorId)
    if (!ability.can('read', productionSubject('Workflow', { teamId: teamId.value }))) {
      return left('forbidden')
    }

    const workflow = await this.workflows.findDefaultByTeamId(teamId)
    if (!workflow?.isActive) {
      return left('workflow-unavailable')
    }
    const scopes = releaseReadScopes(ability).filter((scope) => scope.teamId === teamId.value)
    const columns = await this.releases.findBoard(teamId, workflow.id, scopes)
    if (!matchesProductionStages(columns)) return left('workflow-unavailable')
    return right(columns)
  }
}

function projectRelease(
  ability: ProductionAbility,
  resource: ProductionResource,
  release: ReleaseSummary
): ReleaseView {
  const { workflowDefinitionId, ...fields } = release
  return ability.can('read', productionSubject('Release', resource), 'workflowDefinitionId')
    ? { ...fields, workflowDefinitionId }
    : fields
}
