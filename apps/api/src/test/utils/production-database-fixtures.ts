import { eq, inArray } from 'drizzle-orm'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { Email } from '@/domains/identity/enterprise/value-objects/email.vo'
import type { PasswordHash } from '@/domains/identity/enterprise/value-objects/password-hash.vo'
import type { DB } from '@/infra/database/drizzle/client'
import { chapters, series } from '@/infra/database/drizzle/schema/catalog'
import {
  type NewTeamMembership,
  teamMemberships,
  teams,
} from '@/infra/database/drizzle/schema/collaboration'
import { users } from '@/infra/database/drizzle/schema/identity'
import { chapterReleases, type NewChapterRelease } from '@/infra/database/drizzle/schema/production'
import { makeActiveUser } from '@/test/factories/make-user'

export class ProductionDatabaseFixtures {
  private readonly users: string[] = []
  private readonly teams: string[] = []
  private readonly series: string[] = []

  constructor(private readonly database: DB) {}

  async createUser(passwordHash: PasswordHash) {
    const id = UniqueEntityID.create()
    const user = await makeActiveUser(
      { email: Email.create(`${id.value}@example.test`), passwordHash },
      id
    )
    await this.database.insert(users).values({
      id: user.id.value,
      email: user.email.value,
      passwordHash: user.passwordHash.value,
      userType: user.userType,
      status: user.status,
    })
    this.users.push(id.value)
    return user
  }

  async createTeam(ownerId: UniqueEntityID) {
    const id = UniqueEntityID.create()
    await this.database.insert(teams).values({
      id: id.value,
      name: `Test team ${id.value}`,
      slug: `test-team-${id.value}`,
      createdBy: ownerId.value,
    })
    this.teams.push(id.value)
    return id
  }

  async addMember(
    teamId: UniqueEntityID,
    userId: UniqueEntityID,
    role: NonNullable<NewTeamMembership['teamRole']>,
    status: NewTeamMembership['status'] = 'active'
  ) {
    await this.database
      .insert(teamMemberships)
      .values({ teamId: teamId.value, userId: userId.value, teamRole: role, status })
  }

  async createRelease(
    input: Pick<NewChapterRelease, 'teamId' | 'workflowDefinitionId' | 'createdBy' | 'status'>
  ) {
    const serieId = UniqueEntityID.create().value
    const chapterId = UniqueEntityID.create().value
    const releaseId = UniqueEntityID.create().value
    await this.database.transaction(async (tx) => {
      await tx.insert(series).values({
        id: serieId,
        title: `Test serie ${serieId}`,
        author: 'Test author',
        readingLayout: 'pages',
        createdBy: input.createdBy,
      })
      await tx.insert(chapters).values({
        id: chapterId,
        serieId,
        chapterNumber: '1',
        language: 'en',
      })
      await tx
        .insert(chapterReleases)
        .values({ ...input, id: releaseId, chapterId, language: 'en' })
    })
    this.series.push(serieId)
    return releaseId
  }

  async archiveRelease(id: string) {
    await this.database
      .update(chapterReleases)
      .set({ status: 'archived' })
      .where(eq(chapterReleases.id, id))
  }

  async cleanup() {
    await this.database.transaction(async (tx) => {
      if (this.teams.length) {
        await tx.delete(chapterReleases).where(inArray(chapterReleases.teamId, this.teams))
        await tx.delete(teams).where(inArray(teams.id, this.teams))
      }
      if (this.series.length) {
        await tx.delete(chapters).where(inArray(chapters.serieId, this.series))
        await tx.delete(series).where(inArray(series.id, this.series))
      }
      if (this.users.length) {
        await tx.delete(users).where(inArray(users.id, this.users))
      }
    })
  }
}
