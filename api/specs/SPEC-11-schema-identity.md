# SPEC-11: Database schema — Identity tables

**Status:** Ready
**Context:** `identity`
**Related ClickUp task:** https://app.clickup.com/t/868jj87ct
**Related docs:** `docs/domain-model.md` §2 (Identity Context)

---

## 1. Context

Drizzle schema for the Identity bounded context: `users`, `user_profiles`, `sessions`, `email_verifications`, `password_reset_tokens`, `scanlator_applications`, `oauth_accounts`. The foundation for the rest of the system (every FK in other contexts points back to `users.id`).

## 2. Out of Scope

- `SerieScopedRole`/permissions (belongs to the Collaboration schema, SPEC-13)
- Use-case logic — only the table schema here

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given the Identity schema has been migrated
When `db.query.users.findFirst({ with: { profile: true } })` is called
Then it returns the user with the related profile, with full type inference
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Duplicate email | `users.email` already exists | `INSERT` with the same email | `unique` constraint violation, handled as a `ConflictError` at the application layer |
| Deleted user | `users` row removed | any dependent FK (`sessions`, `scanlator_applications`, `oauth_accounts`) | `onDelete: 'cascade'` removes dependent records |

### 3.3 Edge Cases

- `users.email` is `varchar(320)` — the real maximum length of an email (RFC 5321), not an arbitrary smaller value
- `sessions.ipAddress` is `varchar(45)` — needs to fit a full IPv6 address
- `oauth_accounts` has a composite unique on `(provider, providerAccountId)` — the same provider+account can't link to two different users

## 4. Contract

### 4.1 Endpoint / Event

_N/A — schema definition, no endpoint._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A_

### 4.5 Response (Errors)

_N/A_

## 5. Acceptance Criteria

- [ ] `pnpm db:generate`/`db:migrate` run with no errors on an empty database
- [ ] `users.email` unique, `varchar(320)`
- [ ] `sessions.ipAddress` `varchar(45)` (IPv6-safe)
- [ ] `oauth_accounts` unique on `(provider, providerAccountId)`
- [ ] All FKs have an explicit `onDelete` (`cascade` for data dependent on a user)
- [ ] Drizzle relations defined (`usersRelations`, `userProfilesRelations`) — querying with `with: { profile: true }` works
- [ ] `user_type`, `user_status`, `application_status` enums cover every value from the domain model
- [ ] Unit tests cover all scenarios in §3 — N/A (pure schema)
- [ ] Integration test for repository (if applicable) — insert/query each table against a real test database
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

- `userTypeEnum`: `reader | scanlator | community_moderator | platform_admin`
- `userStatusEnum`: `pending_verification | pending_approval | active | suspended | banned | deleted`
- `applicationStatusEnum`: `pending | approved | rejected`
- `scanlator_applications.canReapplyAt` implements the reapplication cooldown after rejection (see IAM-009, SPEC-25)
- The database client uses the Neon HTTP driver defined in SPEC-10, not `pg`/`node-postgres`
