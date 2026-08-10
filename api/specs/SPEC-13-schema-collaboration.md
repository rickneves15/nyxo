# SPEC-13: Database schema — Collaboration tables

**Status:** Ready
**Context:** `collaboration`
**Related ClickUp task:** https://app.clickup.com/t/868jj87dg
**Related docs:** `docs/domain-model.md` §5 (Collaboration Context)

---

## 1. Context

Drizzle schema for Collaboration: `teams`, `team_creation_requests`, `team_memberships`, `team_invitations`, `project_leader_assignments`, `serie_scoped_roles`, `partnerships`.

**⚠️ Important correction:** ClickUp task `[14] DB-004` is pre-rename: it uses `workId`/`work_role`/`work_scoped_roles` (should be `serieId`/`SerieScopedRole`), includes `'project_leader'` as a `team_role` value (in the current model, Project Leader is an assignment **per Serie**, its own `ProjectLeaderAssignment` table, not a value of `TeamMembership.teamRole` — which only has `team_admin`/`member`), and has no `TeamCreationRequest` (an entity that exists in `domain-model.md` §5.6 but not in the original task). This spec uses the current, complete model.

## 2. Out of Scope

- `ChapterRelease` and the other Production tables (SPEC-14)
- Approval logic for `TeamCreationRequest`/`ScanlatorApplication` (use cases, not schema)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a user has SerieScopedRole 'translator' and 'typesetter' on the same series
When both roles are queried
Then there are 2 rows in serie_scoped_roles for the same (teamId, userId, serieId), one per role
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Duplicate role | `(teamId, userId, serieId, role)` already exists | `INSERT` of the same role again | unique constraint violation → 409 at the application layer |
| Duplicate partnership | `(initiatingTeamId, receivingTeamId, serieId)` already exists | new proposal | unique constraint violation |
| Removing the last `team_admin` | `teams` with a single active `team_admin` membership | attempt to remove/demote | blocked at the application layer (the schema alone doesn't prevent it — a business rule) |

### 3.3 Edge Cases

- `ProjectLeaderAssignment` is unique per `(teamId, userId, serieId)` — a user can be Project Leader of several series in the same team, one row per series
- `partnerships.permissions` is `jsonb` with a fixed shape in V1 (`{ canViewInProgress: true }`) — a flexible schema, but the application only populates this single format for now
- `team_invitations.token` must be unique and non-reusable once `accepted`/`expired`/`cancelled`

## 4. Contract

### 4.1 Endpoint / Event

_N/A — schema definition._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A_

### 4.5 Response (Errors)

_N/A_

## 5. Acceptance Criteria

- [ ] `serie_scoped_roles` (not `work_scoped_roles`): a `serie_id` column referencing `series.id`, unique on `(team_id, user_id, serie_id, role)`
- [ ] `team_memberships.team_role` enum has only `team_admin`/`member` — **no** `project_leader`
- [ ] `project_leader_assignments`: its own table, unique on `(team_id, user_id, serie_id)`, `serie_id` → `series.id`
- [ ] `partnerships`: columns `initiating_team_id`, `receiving_team_id`, `serie_id` (not `work_id`), unique on `(initiating_team_id, receiving_team_id, serie_id)`
- [ ] `team_creation_requests` includes `motivation` (text, not null) in addition to `team_name`/`description` — a field the original task was missing
- [ ] Translator + typesetter on the same series → 2 rows in `serie_scoped_roles`; the same role twice → 409
- [ ] `team_memberships` unique on `(team_id, user_id)`
- [ ] All `onDelete` explicit (`cascade` when dependent on the team/user; `restrict` when dependent on `series`)
- [ ] Drizzle relations for all tables
- [ ] Unit tests cover all scenarios in §3 — N/A (pure schema)
- [ ] Integration test for repository (if applicable) — real insert/query against the test database
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

```typescript
export const teamStatusEnum = pgEnum('team_status', ['pending', 'active', 'suspended', 'disbanded'])
export const teamRoleEnum = pgEnum('team_role', ['team_admin', 'member']) // no 'project_leader'
export const serieRoleEnum = pgEnum('serie_role', ['translator', 'cleaner', 'typesetter', 'qa', 'redrawer'])
export const partnershipStatusEnum = pgEnum('partnership_status', ['pending', 'active', 'declined', 'revoked'])

export const projectLeaderAssignments = pgTable('project_leader_assignments', {
  id: uuid('id').defaultRandom().primaryKey(),
  teamId: uuid('team_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  serieId: uuid('serie_id').notNull().references(() => series.id, { onDelete: 'restrict' }),
  assignedBy: uuid('assigned_by').notNull().references(() => users.id),
  assignedAt: timestamp('assigned_at').defaultNow().notNull(),
}, (t) => ({ uniqueAssignment: unique().on(t.teamId, t.userId, t.serieId) }))

export const serieScopedRoles = pgTable('serie_scoped_roles', {
  id: uuid('id').defaultRandom().primaryKey(),
  teamId: uuid('team_id').notNull().references(() => teams.id, { onDelete: 'cascade' }),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  serieId: uuid('serie_id').notNull().references(() => series.id, { onDelete: 'restrict' }),
  role: serieRoleEnum('role').notNull(),
  assignedBy: uuid('assigned_by').notNull().references(() => users.id),
  assignedAt: timestamp('assigned_at').defaultNow().notNull(),
}, (t) => ({ uniqueRole: unique().on(t.teamId, t.userId, t.serieId, t.role) }))

export const partnerships = pgTable('partnerships', {
  id: uuid('id').defaultRandom().primaryKey(),
  initiatingTeamId: uuid('initiating_team_id').notNull().references(() => teams.id),
  receivingTeamId: uuid('receiving_team_id').notNull().references(() => teams.id),
  serieId: uuid('serie_id').notNull().references(() => series.id),
  status: partnershipStatusEnum('status').notNull().default('pending'),
  message: varchar('message', { length: 300 }),
  permissions: jsonb('permissions').notNull().default({ canViewInProgress: true }),
  acceptedAt: timestamp('accepted_at'),
  declinedAt: timestamp('declined_at'),
  revokedAt: timestamp('revoked_at'),
  revokedBy: uuid('revoked_by').references(() => users.id),
  canReinviteAt: timestamp('can_reinvite_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (t) => ({ uniquePartnership: unique().on(t.initiatingTeamId, t.receivingTeamId, t.serieId) }))

export const teamCreationRequests = pgTable('team_creation_requests', {
  id: uuid('id').defaultRandom().primaryKey(),
  requestedBy: uuid('requested_by').notNull().references(() => users.id),
  teamName: varchar('team_name', { length: 60 }).notNull(),
  description: text('description'),
  motivation: text('motivation').notNull(),
  status: applicationStatusEnum('status').notNull().default('pending'),
  reviewedBy: uuid('reviewed_by').references(() => users.id),
  reviewReason: text('review_reason'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
```

- `teams`, `team_memberships`, `team_invitations` kept as in the original task (they didn't have the `Work` problem) — only `teamRoleEnum` loses `'project_leader'`
