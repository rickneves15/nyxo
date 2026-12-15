import { relations } from 'drizzle-orm'
import { pgEnum, pgTable, text, timestamp, unique, uuid, varchar } from 'drizzle-orm/pg-core'
import { UniqueEntityID } from '@/core/value-objects/unique-entity-id'
import { users } from './identity'

const generateId = () => UniqueEntityID.create().value

export const teamStatusEnum = pgEnum('team_status', ['pending', 'active', 'suspended', 'disbanded'])

export const teamRoleEnum = pgEnum('team_role', ['team_admin', 'member'])

export const teamMembershipStatusEnum = pgEnum('team_membership_status', ['active', 'removed'])

export const invitationStatusEnum = pgEnum('invitation_status', [
  'pending',
  'accepted',
  'expired',
  'revoked',
])

export const serieRoleEnum = pgEnum('serie_role', [
  'translator',
  'cleaner',
  'typesetter',
  'qa',
  'redrawer',
])

export const projectLeaderStatusEnum = pgEnum('project_leader_status', ['active', 'removed'])

export const partnershipStatusEnum = pgEnum('partnership_status', [
  'pending',
  'active',
  'declined',
  'revoked',
])

export const teamCreationRequestStatusEnum = pgEnum('team_creation_request_status', [
  'pending',
  'approved',
  'rejected',
])

export const teams = pgTable(
  'teams',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    name: varchar('name', { length: 60 }).notNull(),
    slug: varchar('slug', { length: 80 }).notNull().unique(),
    description: text('description'),
    avatarUrl: varchar('avatar_url', { length: 500 }),
    status: teamStatusEnum('status').notNull().default('active'),
    createdBy: uuid('created_by')
      .notNull()
      .references(() => users.id),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => ({
    uniqueName: unique().on(t.name),
  })
)

export const teamMemberships = pgTable(
  'team_memberships',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    teamId: uuid('team_id')
      .notNull()
      .references(() => teams.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    teamRole: teamRoleEnum('team_role').notNull().default('member'),
    status: teamMembershipStatusEnum('status').notNull().default('active'),
    invitedBy: uuid('invited_by').references(() => users.id),
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
    removedAt: timestamp('removed_at'),
  },
  (t) => ({
    uniqueTeamUser: unique().on(t.teamId, t.userId),
  })
)

export const invitations = pgTable('invitations', {
  id: uuid('id').primaryKey().$defaultFn(generateId),
  teamId: uuid('team_id')
    .notNull()
    .references(() => teams.id, { onDelete: 'cascade' }),
  email: varchar('email', { length: 320 }).notNull(),
  invitedBy: uuid('invited_by')
    .notNull()
    .references(() => users.id),
  status: invitationStatusEnum('status').notNull().default('pending'),
  token: varchar('token', { length: 64 }).notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  acceptedAt: timestamp('accepted_at'),
})

export const serieScopedRoles = pgTable(
  'serie_scoped_roles',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    teamId: uuid('team_id')
      .notNull()
      .references(() => teams.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    serieId: uuid('serie_id').notNull(),
    role: serieRoleEnum('role').notNull(),
    assignedBy: uuid('assigned_by')
      .notNull()
      .references(() => users.id),
    assignedAt: timestamp('assigned_at').defaultNow().notNull(),
  },
  (t) => ({
    uniqueTeamUserSerieRole: unique().on(t.teamId, t.userId, t.serieId, t.role),
  })
)

export const projectLeaderAssignments = pgTable(
  'project_leader_assignments',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    teamId: uuid('team_id')
      .notNull()
      .references(() => teams.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    serieId: uuid('serie_id').notNull(),
    assignedBy: uuid('assigned_by')
      .notNull()
      .references(() => users.id),
    assignedAt: timestamp('assigned_at').defaultNow().notNull(),
    status: projectLeaderStatusEnum('status').notNull().default('active'),
    removedAt: timestamp('removed_at'),
  },
  (t) => ({
    uniqueTeamUserSerie: unique().on(t.teamId, t.userId, t.serieId),
  })
)

export const partnerships = pgTable(
  'partnerships',
  {
    id: uuid('id').primaryKey().$defaultFn(generateId),
    initiatingTeamId: uuid('initiating_team_id')
      .notNull()
      .references(() => teams.id, { onDelete: 'cascade' }),
    receivingTeamId: uuid('receiving_team_id')
      .notNull()
      .references(() => teams.id, { onDelete: 'cascade' }),
    serieId: uuid('serie_id').notNull(),
    status: partnershipStatusEnum('status').notNull().default('pending'),
    permissions: text('permissions').default('{"canViewInProgress": true}'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    acceptedAt: timestamp('accepted_at'),
    revokedAt: timestamp('revoked_at'),
    canReinviteAt: timestamp('can_reinvite_at'),
  },
  (t) => ({
    uniquePartnership: unique().on(t.initiatingTeamId, t.receivingTeamId, t.serieId),
  })
)

export const teamCreationRequests = pgTable('team_creation_requests', {
  id: uuid('id').primaryKey().$defaultFn(generateId),
  requestedBy: uuid('requested_by')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  teamName: varchar('team_name', { length: 60 }).notNull(),
  description: text('description'),
  motivation: text('motivation').notNull(),
  status: teamCreationRequestStatusEnum('status').notNull().default('pending'),
  reviewedBy: uuid('reviewed_by').references(() => users.id),
  reviewReason: text('review_reason'),
  canResubmitAt: timestamp('can_resubmit_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

export const teamsRelations = relations(teams, ({ one, many }) => ({
  createdByUser: one(users, {
    fields: [teams.createdBy],
    references: [users.id],
  }),
  memberships: many(teamMemberships),
  invitations: many(invitations),
  serieScopedRoles: many(serieScopedRoles),
  projectLeaderAssignments: many(projectLeaderAssignments),
  initiatingPartnerships: many(partnerships, { relationName: 'initiatingTeam' }),
  receivingPartnerships: many(partnerships, { relationName: 'receivingTeam' }),
}))

export const teamMembershipsRelations = relations(teamMemberships, ({ one }) => ({
  team: one(teams, {
    fields: [teamMemberships.teamId],
    references: [teams.id],
  }),
  user: one(users, {
    fields: [teamMemberships.userId],
    references: [users.id],
  }),
  invitedByUser: one(users, {
    fields: [teamMemberships.invitedBy],
    references: [users.id],
  }),
}))

export const invitationsRelations = relations(invitations, ({ one }) => ({
  team: one(teams, {
    fields: [invitations.teamId],
    references: [teams.id],
  }),
  invitedByUser: one(users, {
    fields: [invitations.invitedBy],
    references: [users.id],
  }),
}))

export const serieScopedRolesRelations = relations(serieScopedRoles, ({ one }) => ({
  team: one(teams, {
    fields: [serieScopedRoles.teamId],
    references: [teams.id],
  }),
  user: one(users, {
    fields: [serieScopedRoles.userId],
    references: [users.id],
  }),
  assignedByUser: one(users, {
    fields: [serieScopedRoles.assignedBy],
    references: [users.id],
  }),
}))

export const projectLeaderAssignmentsRelations = relations(projectLeaderAssignments, ({ one }) => ({
  team: one(teams, {
    fields: [projectLeaderAssignments.teamId],
    references: [teams.id],
  }),
  user: one(users, {
    fields: [projectLeaderAssignments.userId],
    references: [users.id],
  }),
  assignedByUser: one(users, {
    fields: [projectLeaderAssignments.assignedBy],
    references: [users.id],
  }),
}))

export const partnershipsRelations = relations(partnerships, ({ one }) => ({
  initiatingTeam: one(teams, {
    fields: [partnerships.initiatingTeamId],
    references: [teams.id],
    relationName: 'initiatingTeam',
  }),
  receivingTeam: one(teams, {
    fields: [partnerships.receivingTeamId],
    references: [teams.id],
    relationName: 'receivingTeam',
  }),
}))

export const teamCreationRequestsRelations = relations(teamCreationRequests, ({ one }) => ({
  requestedByUser: one(users, {
    fields: [teamCreationRequests.requestedBy],
    references: [users.id],
  }),
  reviewedByUser: one(users, {
    fields: [teamCreationRequests.reviewedBy],
    references: [users.id],
  }),
}))

export type Team = typeof teams.$inferSelect
export type NewTeam = typeof teams.$inferInsert
export type TeamMembership = typeof teamMemberships.$inferSelect
export type NewTeamMembership = typeof teamMemberships.$inferInsert
export type Invitation = typeof invitations.$inferSelect
export type NewInvitation = typeof invitations.$inferInsert
export type SerieScopedRole = typeof serieScopedRoles.$inferSelect
export type NewSerieScopedRole = typeof serieScopedRoles.$inferInsert
export type ProjectLeaderAssignment = typeof projectLeaderAssignments.$inferSelect
export type NewProjectLeaderAssignment = typeof projectLeaderAssignments.$inferInsert
export type Partnership = typeof partnerships.$inferSelect
export type NewPartnership = typeof partnerships.$inferInsert
export type TeamCreationRequest = typeof teamCreationRequests.$inferSelect
export type NewTeamCreationRequest = typeof teamCreationRequests.$inferInsert
