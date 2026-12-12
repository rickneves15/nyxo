# UUID v7 generation

- **Decision:** [ADR-006](../adr/ADR-006-uuid-v7.md)
- **Related work:** [Original catalog seed](https://github.com/rickneves15/nyxo/issues/31) and [S2 catalog seed](https://github.com/rickneves15/nyxo/issues/40)

## Context

The [API core](../../apps/api/src/core/value-objects/unique-entity-id.ts) generates UUID v7 for domain entities. The original catalog migration generated UUID v4 for `Serie` and `Chapter` when an insert omitted the ID. Catalog inserts use the same generator as domain entities.

## Contract

- `UniqueEntityID.create()` generates UUID v7. `UniqueEntityID.createFromString(value)` preserves the supplied value and rejects empty or whitespace-only strings.
- Drizzle generates UUID v7 for omitted `series.id` and `chapters.id`. It preserves explicitly supplied IDs and foreign keys. Direct SQL inserts must supply an ID.
- Migration `0001` drops the previous SQL defaults and leaves stored IDs and references intact.

## Scenarios and acceptance criteria

| Given | When | Then |
| --- | --- | --- |
| No existing entity ID | `UniqueEntityID.create()` is called | It returns a UUID v7 with the RFC variant. |
| An existing UUID v4 | `UniqueEntityID.createFromString()` is called with that ID | The exact value is preserved. |
| An empty or whitespace-only ID | `UniqueEntityID.createFromString()` is called | It throws `UniqueEntityID cannot be empty`. |
| An empty PostgreSQL 16 database | The migrations and catalog seed run | The seed creates one `Serie` and 50 `Chapter` records with UUID v7 primary keys. A second seed run preserves those IDs and creates no duplicates. |
| A PostgreSQL 16 database with UUID v4 catalog rows | Migration `0001` is applied and new catalog rows are inserted through Drizzle | Existing IDs and references are preserved, and omitted IDs on new inserts are generated as UUID v7. |

## Verification

Test the Drizzle insert parameters and verify the fresh database and upgrade paths on PostgreSQL 16. The original [SPEC-08](../archive/api/specs/SPEC-08-core-entities-either.md) is historical; its UUID v4 generation rule is superseded by this spec.

## Out of scope

Rewriting persisted IDs, linking the seed's placeholder `createdBy` to the operator from [#37](https://github.com/rickneves15/nyxo/issues/37), and changing other domain contracts.
