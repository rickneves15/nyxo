import type { ProductionMembership } from '@nyxo/authorization/production'
import { and, eq, inArray } from 'drizzle-orm'
import type { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import type { ProductionAccessRepository } from '@/domains/production/application/repositories/production-access.repository'
import type { DB } from '@/infra/database/drizzle/client'
import { chapters } from '@/infra/database/drizzle/schema/catalog'
import {
  projectLeaderAssignments,
  serieScopedRoles,
  teamMemberships,
  teams,
} from '@/infra/database/drizzle/schema/collaboration'
import {
  assets,
  chapterReleases,
  publications,
  tasks,
} from '@/infra/database/drizzle/schema/production'

export class DrizzleProductionAccessRepository implements ProductionAccessRepository {
  constructor(private readonly database: Pick<DB, 'select'>) {}

  async memberships(actorId: UniqueEntityID): Promise<ProductionMembership[]> {
    const rows = await this.database
      .select({
        teamId: teamMemberships.teamId,
        role: teamMemberships.teamRole,
        ledSerieId: projectLeaderAssignments.serieId,
        scopedSerieId: serieScopedRoles.serieId,
        scopedRole: serieScopedRoles.role,
      })
      .from(teamMemberships)
      .innerJoin(teams, and(eq(teams.id, teamMemberships.teamId), eq(teams.status, 'active')))
      .leftJoin(
        projectLeaderAssignments,
        and(
          eq(projectLeaderAssignments.teamId, teamMemberships.teamId),
          eq(projectLeaderAssignments.userId, teamMemberships.userId),
          eq(projectLeaderAssignments.status, 'active')
        )
      )
      .leftJoin(
        serieScopedRoles,
        and(
          eq(serieScopedRoles.teamId, teamMemberships.teamId),
          eq(serieScopedRoles.userId, teamMemberships.userId)
        )
      )
      .where(and(eq(teamMemberships.userId, actorId.value), eq(teamMemberships.status, 'active')))

    const memberships = new Map<
      string,
      Omit<ProductionMembership, 'ledSeries' | 'reviewedSeries' | 'contributorSeries'> & {
        ledSeries: Set<string>
        reviewedSeries: Set<string>
        contributorSeries: Set<string>
      }
    >()
    // Sets avoid duplicate grants when a user has both leadership and scoped roles.
    for (const row of rows) {
      let membership = memberships.get(row.teamId)
      if (!membership) {
        membership = {
          teamId: row.teamId,
          role: row.role,
          ledSeries: new Set(),
          reviewedSeries: new Set(),
          contributorSeries: new Set(),
        }
        memberships.set(row.teamId, membership)
      }
      if (row.ledSerieId) membership.ledSeries.add(row.ledSerieId)
      if (row.scopedSerieId) {
        membership.contributorSeries.add(row.scopedSerieId)
        if (row.scopedRole === 'qa') membership.reviewedSeries.add(row.scopedSerieId)
      }
    }
    return Array.from(memberships.values(), (membership) => ({
      ...membership,
      ledSeries: [...membership.ledSeries],
      reviewedSeries: [...membership.reviewedSeries],
      contributorSeries: [...membership.contributorSeries],
    }))
  }

  async resource(kind: 'Release' | 'Task' | 'Asset', id: UniqueEntityID) {
    const query = this.database
      .select({
        teamId: chapterReleases.teamId,
        serieId: chapters.serieId,
        publisherId: publications.publishedBy,
        assignees: tasks.assignees,
        status: chapterReleases.status,
        workflowDefinitionId: chapterReleases.workflowDefinitionId,
        currentWorkflowStageId: chapterReleases.currentWorkflowStageId,
      })
      .from(chapterReleases)
      .innerJoin(chapters, eq(chapters.id, chapterReleases.chapterId))
      .leftJoin(publications, eq(publications.chapterReleaseId, chapterReleases.id))
      .leftJoin(tasks, and(eq(tasks.chapterReleaseId, chapterReleases.id), eq(tasks.id, id.value)))

    const where = {
      Release: eq(chapterReleases.id, id.value),
      Task: eq(tasks.id, id.value),
      Asset: inArray(
        chapterReleases.id,
        this.database
          .select({ id: assets.chapterReleaseId })
          .from(assets)
          .where(eq(assets.id, id.value))
      ),
    }[kind]
    const [resource] = await query.where(where)
    return resource ? { ...resource, assignees: resource.assignees ?? undefined } : null
  }

  async chapterSerie(chapterId: UniqueEntityID) {
    const [chapter] = await this.database
      .select({ serieId: chapters.serieId })
      .from(chapters)
      .where(eq(chapters.id, chapterId.value))
    return chapter?.serieId ?? null
  }
}
