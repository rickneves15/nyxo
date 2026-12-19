import {
  AbilityBuilder,
  createMongoAbility,
  type ForcedSubject,
  type MongoAbility,
  type MongoQuery,
  subject,
} from '@casl/ability'

export type ProductionAction =
  | 'read'
  | 'create'
  | 'update'
  | 'delete'
  | 'advance'
  | 'progress'
  | 'review'
  | 'publish'
  | 'correct'
  | 'receiveTask'

export type ProductionSubject = 'Release' | 'Workflow' | 'Task' | 'Asset' | 'Publication' | 'Review'
type ScopedSubject = {
  [Kind in ProductionSubject]: ProductionResource & ForcedSubject<Kind>
}[ProductionSubject]
export type ProductionAbility = MongoAbility<
  [ProductionAction, ProductionSubject | ScopedSubject],
  MongoQuery<ProductionResource>
>

export interface ProductionScope {
  teamId: string
  serieId?: string | undefined
}

export interface ProductionMembership {
  teamId: string
  role: 'team_admin' | 'member'
  ledSeries: readonly string[]
  reviewedSeries: readonly string[]
  contributorSeries: readonly string[]
}

export interface ProductionResource extends ProductionScope {
  publisherId?: string | null | undefined
  assignees?: string[] | undefined
  status?: string | undefined
  workflowDefinitionId?: string | undefined
  currentWorkflowStageId?: string | null | undefined
}

const releaseFields = [
  'id',
  'chapterId',
  'teamId',
  'language',
  'status',
  'currentWorkflowStageId',
  'createdAt',
  'updatedAt',
]
const taskInputs = ['workflowStageId', 'assigneeId', 'pageRange', 'priority']
const reviewInputs = [
  'notes',
  'correctionAssetId',
  'pageAnnotations',
  'pageAnnotations.pageNumber',
  'pageAnnotations.text',
  'pageAnnotations.x',
  'pageAnnotations.y',
]

export function productionSubject(
  kind: ProductionSubject,
  resource: ProductionResource
): ScopedSubject {
  return subject(kind, { ...resource }) as ScopedSubject
}

export function defineProductionAbility(
  actorId: string,
  memberships: readonly ProductionMembership[]
) {
  const { can, build } = new AbilityBuilder<ProductionAbility>(createMongoAbility)

  function allowProduction(scope: ProductionScope) {
    can('read', 'Release', [...releaseFields, 'workflowDefinitionId'], scope)
    can('create', 'Release', ['teamId', 'chapterId', 'language'], scope)
    can('advance', 'Release', ['targetStageId'], scope)
    can('create', 'Task', taskInputs, scope)
    can('progress', 'Task', scope)
    can(['read', 'create', 'delete'], 'Asset', scope)
  }

  for (const membership of memberships) {
    const { teamId } = membership
    can('read', 'Publication', { teamId })

    if (membership.role === 'team_admin') {
      allowProduction({ teamId })
      can('read', 'Workflow', { teamId })
      can(
        'create',
        'Workflow',
        [
          'name',
          'isDefault',
          'stages',
          'stages.name',
          'stages.order',
          'stages.requiredRole',
          'stages.isQaStage',
        ],
        { teamId }
      )
      can(
        'update',
        'Workflow',
        [
          'name',
          'isActive',
          'stages',
          'stages.name',
          'stages.order',
          'stages.requiredRole',
          'stages.isQaStage',
        ],
        { teamId }
      )
      can('delete', 'Workflow', { teamId })
      can('publish', 'Publication', { teamId })
      can('receiveTask', 'Task', { teamId })
      can('correct', 'Asset', { teamId, publisherId: actorId })
    } else {
      for (const serieId of membership.ledSeries) allowProduction({ teamId, serieId })
    }

    for (const serieId of membership.reviewedSeries) {
      can('read', 'Release', releaseFields, { teamId, serieId })
      can('read', 'Asset', { teamId, serieId })
      can('review', 'Review', reviewInputs, { teamId, serieId })
    }
    for (const serieId of membership.contributorSeries) {
      can('receiveTask', 'Task', { teamId, serieId })
      can('progress', 'Task', { teamId, serieId, assignees: { $in: [actorId] } })
    }
  }
  return build()
}

// The release SQL adapter handles only positive equality scopes. A policy change
// requiring a different translation must fail closed until the adapter supports it.
export function releaseReadScopes(ability: ProductionAbility): ProductionScope[] {
  const scopes: ProductionScope[] = []
  for (const rule of ability.rulesFor('read', 'Release', 'id')) {
    const scope = rule.conditions
    if (
      rule.inverted ||
      !scope ||
      Object.keys(scope).some((key) => key !== 'teamId' && key !== 'serieId') ||
      typeof scope.teamId !== 'string' ||
      ('serieId' in scope && typeof scope.serieId !== 'string')
    )
      return []
    scopes.push({ teamId: scope.teamId, serieId: scope.serieId as string | undefined })
  }
  return scopes
}
