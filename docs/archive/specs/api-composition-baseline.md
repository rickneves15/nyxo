# API composition baseline

Related work: [Production infrastructure #43](https://github.com/rickneves15/nyxo/issues/43) and [Identity infrastructure #35](https://github.com/rickneves15/nyxo/issues/35). The adapter convention is recorded in [ADR-003](../../adr/ADR-003-drizzle-over-prisma.md).

## Scope

Restore the API build and verification baseline before adding Production. Preserve the Identity bindings and transactions while separating row mappings and replacing barrel imports with direct paths. The configurable WorkflowDefinition work is separate from the fixed seven-stage pilot in [SPEC-S3 #24](https://github.com/rickneves15/nyxo/issues/24).

## Acceptance criteria

- Nest resolves the existing Identity repositories and boots the application with the same HTTP routes.
- The clean workspace fixture uses the API's actual build configuration. The compiled HTTP smoke verifies every Identity method and operation ID independently of other route groups.
- PostgreSQL tests verify User reconstitution and upsert, Session ownership, rollback on failed rotation, a single winner under concurrent rotation, and coordination with bulk revocation.
- The current database schema and endpoint contracts are preserved in this baseline change.
