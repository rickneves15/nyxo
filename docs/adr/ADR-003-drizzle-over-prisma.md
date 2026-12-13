# ADR-003: Drizzle ORM over Prisma

**Status:** Accepted
**Date:** May 2026

> The ORM decision still stands. [D2](https://github.com/rickneves15/nyxo/issues/13) replaced the Neon and Render assumptions below. In S0, Drizzle connects directly to the [separate PostgreSQL 16 service](../../packages/infra/README.md#check-postgresql) in development and CI.

## Context

The reference architecture repos ([`forum-with-ddd`](https://github.com/rickneves15/forum-with-ddd), `05-nest-clean`) use Prisma. NYXO needs to choose an ORM for the `infra/` layer of each bounded context.

## Decision

Use **Drizzle ORM** instead of Prisma. Following `forum-with-ddd`, repository interfaces live in each bounded context's `application/repositories/`. ORM-specific implementations live in API infrastructure under `infra/database/<orm>/repositories/`.

## Rationale

- Drizzle's SQL-like query builder maps naturally onto Neon's serverless HTTP driver
- No code-generation step or Prisma Client binary — lighter for serverless cold starts on Render
- Schema-as-code in TypeScript fits the strict-TypeScript-first approach of the project
- Drizzle Kit migrations are explicit SQL — easier to audit for a solo developer

## Consequences

- Repository implementations look different from the Prisma examples in reference repos — mappers convert between Drizzle row types and domain entities
- Less ecosystem tooling than Prisma (e.g., Prisma Studio) — mitigated by Drizzle Studio
- The DDD folder structure (`enterprise/application/infra/presentation`) remains identical regardless of ORM choice
