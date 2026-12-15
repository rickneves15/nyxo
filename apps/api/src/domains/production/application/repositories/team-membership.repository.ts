import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'

export type TeamRole = 'team_admin' | 'member'

export abstract class TeamMembershipRepository {
  abstract findByUserIdAndTeamId(
    userId: UniqueEntityID,
    teamId: UniqueEntityID
  ): Promise<{ role: TeamRole } | null>
}
