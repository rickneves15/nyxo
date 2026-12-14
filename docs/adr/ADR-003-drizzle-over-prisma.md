# ADR-003: Drizzle ORM over Prisma

**Status:** Accepted
**Date:** May 2026

> The ORM decision still stands. [D2](https://github.com/rickneves15/nyxo/issues/13) replaced the Neon and Render assumptions below. In S0, Drizzle connects directly to the [separate PostgreSQL 16 service](../../packages/infra/README.md#check-postgresql) in development and CI.

## Context

The reference architecture repos ([`forum-with-ddd`](https://github.com/rickneves15/forum-with-ddd), `05-nest-clean`) use Prisma. NYXO needs to choose an ORM for the API persistence adapters.

## Decision

Use **Drizzle ORM** instead of Prisma. Repository ports stay in their owning bounded context, normally in `application/repositories/`; Identity keeps its existing enterprise base ports. ORM-specific implementations live under `apps/api/src/infra/database/drizzle/repositories/<context>/`. See [ADR-008](ADR-008-api-infrastructure-layout.md) for Nest composition and adapter placement.

Follow [`forum-with-ddd`](https://github.com/rickneves15/forum-with-ddd/tree/main/src/infra/database) for repository composition. `DatabaseModule` binds new repositories by their application port, using a plain abstract class as the Nest token. Existing Identity bindings can keep their concrete tokens until their callers need a change. Give adapters their Drizzle connection through the constructor. Nest supplies the application connection; integration tests and CLI callers can supply a test connection or, when the operation supports it, an existing transaction.

Keep entity and read-model conversions in `apps/api/src/infra/database/drizzle/mappers/<context>/`. Repositories own SQL and transaction boundaries; mappers reconstitute entities, build write rows, and select the fields exposed by read models. A direct scalar or role projection, such as Team Membership, needs no pass-through mapper. Preserve PostgreSQL integration tests for guarantees that the in-memory adapters cannot reproduce, including transaction rollback and concurrent session rotation.

## Rationale

- Drizzle's SQL-like query builder maps naturally onto Neon's serverless HTTP driver
- No code-generation step or Prisma Client binary — lighter for serverless cold starts on Render
- Schema-as-code in TypeScript fits the strict-TypeScript-first approach of the project
- Drizzle Kit migrations are explicit SQL — easier to audit for a solo developer

## Consequences

- Repository implementations look different from the Prisma examples in reference repos — mappers convert between Drizzle row types and domain entities
- Less ecosystem tooling than Prisma (e.g., Prisma Studio) — mitigated by Drizzle Studio
- Enterprise and application code remain independent of the ORM choice.
