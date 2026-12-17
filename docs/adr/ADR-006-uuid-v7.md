# ADR-006: UUID v7 for new entity identifiers

**Status:** Accepted
**Date:** 2026-12-11

## Context

The shared value object `UniqueEntityID` already uses `uuid.v7()` to generate domain entity IDs.

The legacy SPEC-08 documented UUID v4 via `crypto.randomUUID()`. The initial catalog migration used `gen_random_uuid()` to generate UUID v4 in PostgreSQL.

## Decision

Generate new entity identifiers as UUID v7.

- `UniqueEntityID.create()` generates UUID v7 via the `uuid` package. Domain entities and Drizzle runtime defaults use this generator.
- Drizzle UUID primary keys use `$defaultFn` to generate an ID when the caller omits it. PostgreSQL has no SQL default for these columns; direct SQL inserts must supply their own UUID v7.
- Foreign keys reuse the referenced record's ID. Existing IDs, including UUID v4, are preserved when read or updated.

## Rationale

- **Time ordering:** The first 48 bits hold a Unix timestamp in milliseconds. This improves index locality for new inserts and gives approximate time ordering, without replacing `createdAt`.
- **Consistency:** One generator serves the domain and Drizzle and works with PostgreSQL 16.
- **Standard:** UUID v7 is defined by RFC 9562 and supported by the workspace's `uuid` dependency.

## Migration path

[Catalog migration 0001](../../apps/api/drizzle/migrations/0001_drop_catalog_uuid_v4_defaults.sql) drops the SQL defaults from `series.id` and `chapters.id` without changing stored IDs or foreign keys. Fresh databases apply both migrations before running the seed.

## References

- [RFC 9562 — UUID Version 7](https://www.rfc-editor.org/rfc/rfc9562.html)
- [UUID v7 implementation spec](../archive/specs/uuid-v7.md)
- [API core generator](../../apps/api/src/core/value-objects/unique-entity-id.ts)
- [Catalog schema](../../apps/api/src/infra/database/drizzle/schema/catalog.ts)
- [Legacy SPEC-08](../archive/api/specs/SPEC-08-core-entities-either.md)
