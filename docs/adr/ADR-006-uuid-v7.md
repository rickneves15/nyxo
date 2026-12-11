# ADR-006: UUID v7 (time-ordered) for all entity identifiers

**Status:** Accepted
**Date:** 2026-12-11

## Context

All domain entities in NYXO use `UniqueEntityID` as their identity value object. The implementation in `packages/types/src/value-objects/unique-entity-id.ts` uses `uuid.v7()` (time-ordered UUID) for generation.

The legacy SPEC-08 documented UUID v4 via `crypto.randomUUID()`. The initial catalog migration used `gen_random_uuid()` to generate UUID v4 in PostgreSQL.

## Decision

**Use UUID v7 (time-ordered) for all entity identifiers across the entire system.**

- `UniqueEntityID.create()` generates UUID v7 via the `uuid` package. Domain entities and Drizzle runtime defaults use this generator.
- Drizzle UUID primary keys use `$defaultFn` to generate an ID when the caller omits it. PostgreSQL has no SQL default for these columns; direct SQL inserts must supply their own UUID v7.
- Foreign keys reuse the referenced record's ID. Existing IDs, including UUID v4, are preserved when read or updated.

## Rationale

1. **Sortable by creation time** — UUID v7 embeds a Unix timestamp (millisecond precision) in the first 48 bits, making IDs naturally sortable by creation order. This improves:
   - Database index locality (B-tree inserts are append-heavy)
   - Pagination performance (cursor-based pagination works naturally)
   - Debugging and log correlation (rough time ordering from ID alone)

2. **Collision resistance** — UUID v7 uses 74 bits of randomness (vs 122 in v4), which is sufficient for our scale (billions of IDs before meaningful collision probability)

3. **Standard compliance** — UUID v7 is standardized in RFC 9562 (May 2024), widely supported by the `uuid` npm package (v9+)

4. **Consistency** — Single source of truth for ID generation in the domain layer; no split between app-generated and DB-generated IDs

## Migration path

[Catalog migration 0001](../../apps/api/drizzle/migrations/0001_drop_catalog_uuid_v4_defaults.sql) drops the SQL defaults from `series.id` and `chapters.id` without changing stored IDs or foreign keys. Fresh databases apply both migrations before running the seed.

## References

- [RFC 9562 — UUID Version 7](https://www.rfc-editor.org/rfc/rfc9562.html)
- `packages/types/src/value-objects/unique-entity-id.ts` (current implementation)
- [Catalog schema](../../apps/api/src/infra/database/drizzle/schema/catalog.ts)
- [Legacy SPEC-08](../archive/api/specs/SPEC-08-core-entities-either.md)
