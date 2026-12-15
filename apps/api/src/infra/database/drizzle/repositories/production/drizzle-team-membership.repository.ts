import { and, eq } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type {
  TeamMembershipRepository,
  TeamRole,
} from '@/domains/production/application/repositories/team-membership.repository'
import type { DB } from '@/infra/database/drizzle/client'
import { teamMemberships } from '@/infra/database/drizzle/schema/collaboration'

export class DrizzleTeamMembershipRepository implements TeamMembershipRepository {
  constructor(private readonly database: Pick<DB, 'select'>) {}

  async findByUserIdAndTeamId(
    userId: UniqueEntityID,
    teamId: UniqueEntityID
  ): Promise<{ role: TeamRole } | null> {
    const [result] = await this.database
      .select({ role: teamMemberships.teamRole })
      .from(teamMemberships)
      .where(
        and(
          eq(teamMemberships.userId, userId.value),
          eq(teamMemberships.teamId, teamId.value),
          eq(teamMemberships.status, 'active')
        )
      )
      .limit(1)

    return result ?? null
  }
}
