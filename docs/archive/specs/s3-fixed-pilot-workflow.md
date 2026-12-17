# S3 — Seed the fixed pilot workflow

Related issues: [pilot scope #6](https://github.com/rickneves15/nyxo/issues/6), [workflow #24](https://github.com/rickneves15/nyxo/issues/24), and [Production persistence #43](https://github.com/rickneves15/nyxo/issues/43).

## Decision

Define the pilot workflow in code and seed one immutable copy for the fixed Team. This replaces the instruction in #43 to keep the definition only in memory: PostgreSQL references WorkflowDefinition and WorkflowStage IDs from ChapterRelease, Task, and workflow history. IDs use UUID v7; stage names and positions express the fixed sequence. The ChapterRelease lifecycle status remains distinct from its stage.

| Order | Stage | Serie-Scoped Role |
| --- | --- | --- |
| 0 | Draft | — |
| 1 | Translation | Translator |
| 2 | Cleaning | Cleaner |
| 3 | Typesetting | Typesetter |
| 4 | QA | QA |
| 5 | Approved | — |
| 6 | Published | — |

Draft, Approved, and Published do not require a Serie-Scoped Role in this seed. Project Leader is a separate assignment; the solo pilot does not require project-level role provisioning.

## Acceptance criteria

- After migrations, `pnpm db:seed` creates the fixed Team for the existing or newly seeded operator, its active Team Admin membership, and one active default definition with the seven stages above. QA is the only QA Stage. No stage is skippable.
- The Team, membership, workflow, and stages commit together. Rerunning the seed preserves persisted IDs and does not create duplicates, reset the operator, or change an existing membership. An occupied reserved ID with mismatched ownership fails without overwriting the existing record.
- The configurable WorkflowDefinition write operations reject the fixed Team with HTTP `409`. Authorized read operations still return the definition and ordered stages. Other teams keep the existing CRUD behavior.
- [PostgreSQL integration tests](../../../apps/api/src/infra/database/drizzle/seed.integration.test.ts) exercise the seed on empty migrated tables and on rerun. The seeded operator verifies through the HTTP API that create, update, and delete return `409` and that the definition and its stages are unchanged on subsequent reads.

## Out of scope

Release and task operations, stage advancement, QA decisions, publishing, and configurable workflow behavior beyond protecting the fixed Team remain outside this implementation step.
