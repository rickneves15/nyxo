import { type Either, left, right } from '@/core/either'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  ReleaseBoardColumn,
  ReleaseDetail,
  ReleaseFilters,
  ReleasePage,
  ReleaseQueries,
} from '@/domains/production/application/repositories/release-queries'
import type { TeamMembershipRepository } from '@/domains/production/application/repositories/team-membership.repository'
import { PILOT_WORKFLOW_STAGES } from '@/domains/production/enterprise/entities/workflow-definition.entity'
import {
  PILOT_TEAM_ID,
  PILOT_WORKFLOW_ID,
} from '@/domains/production/enterprise/pilot-workflow-ids'

export class PilotReleaseQueryService {
  constructor(
    private readonly releases: ReleaseQueries,
    private readonly memberships: TeamMembershipRepository
  ) {}

  async list(
    actorId: UniqueEntityID,
    {
      privatePublication,
      ...filters
    }: Omit<ReleaseFilters, 'publisherId'> & {
      privatePublication?: 'live' | undefined
    }
  ): Promise<Either<'forbidden', ReleasePage>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')
    return right(
      await this.releases.list(PILOT_TEAM_ID, {
        ...filters,
        publisherId: privatePublication === 'live' ? actorId : undefined,
      })
    )
  }

  async get(
    actorId: UniqueEntityID,
    id: UniqueEntityID
  ): Promise<Either<'forbidden' | 'not-found', ReleaseDetail>> {
    if (!(await this.isPilotTeamAdmin(actorId))) return left('forbidden')

    const detail = await this.releases.findDetail(PILOT_TEAM_ID, id)
    return detail ? right(detail) : left('not-found')
  }

  async board(
    actorId: UniqueEntityID,
    teamId: UniqueEntityID
  ): Promise<Either<'forbidden' | 'workflow-unavailable', ReleaseBoardColumn[]>> {
    if (!teamId.equals(PILOT_TEAM_ID) || !(await this.isPilotTeamAdmin(actorId))) {
      return left('forbidden')
    }

    const columns = await this.releases.findBoard(teamId, PILOT_WORKFLOW_ID)
    if (
      columns.length !== PILOT_WORKFLOW_STAGES.length ||
      columns.some(
        ({ name, order }, index) => order !== index || name !== PILOT_WORKFLOW_STAGES[index]?.name
      )
    ) {
      return left('workflow-unavailable')
    }
    return right(columns)
  }

  private async isPilotTeamAdmin(actorId: UniqueEntityID) {
    const membership = await this.memberships.findByUserIdAndTeamId(actorId, PILOT_TEAM_ID)
    return membership?.role === 'team_admin'
  }
}
