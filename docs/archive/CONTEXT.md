# NYXO — Project Context

Start with the [product PRD](product-baseline-before-consolidation.md) for current scope. The [Wayfinder map](https://github.com/rickneves15/nyxo/issues/1) and its linked resolutions record reconstruction decisions. Check the latest relevant resolution if older documentation disagrees with the reconstruction baseline.

## Current checkpoint

The first delivery is a solo production pilot: public-domain content, a fixed production workflow, QA, private publishing, reading, and a correction cycle. The pilot must complete two releases end to end.

The three Phase 11 prototypes have been reviewed: [J6 reader](discovery/reader-j6-validation.md), [J3 AssetGrid](discovery/asset-grid-j3.md), and [J4 QA review](discovery/qa-review-j4.md). In Phase 18, Rick approved [S0 Foundation](specs/s0-foundation.md) as the basis for backlog planning. The [S1 identity application contract](specs/s1-identity-application.md) defines the use cases and the interfaces for the infrastructure, presentation, and seed tickets.

## Architecture and repository

| Decision | Current direction | Record |
| --- | --- | --- |
| Repository | A single pnpm workspace in this repository. The approved target uses `apps/api`, `apps/web`, and `packages/{types,config,ui,infra}`. Project documentation and specs live under `docs/`. | [D3](https://github.com/rickneves15/nyxo/issues/14), [decision 0017](decisions-log.md) |
| Shared contracts | `@nyxo/types` contains HTTP request and response contracts for the API and web app. The API owns domain primitives and database schemas. | [ADR-007](../adr/ADR-007-shared-http-contracts.md) |
| Application | NestJS API, Next.js web, REST/OpenAPI, and JWT with a refresh cookie. Domain contexts own enterprise and application logic; NestJS composition and HTTP adapters live in `apps/api/src/infra/`. Cross-context events and direct intra-context calls remain the approved direction. | [ADR-008](../adr/ADR-008-api-infrastructure-layout.md), [D1](https://github.com/rickneves15/nyxo/issues/8), [D3](https://github.com/rickneves15/nyxo/issues/14) |
| Infrastructure | For S0, use a machine-wide LocalStack installation managed by `lstk` for development and a disposable LocalStack S3 service in CI. PostgreSQL 16 runs separately. AWS for V1 staging and production, AWS CDK for infrastructure, and ECS Fargate for the API. | [S0 setup](../../packages/infra/README.md), [D2](https://github.com/rickneves15/nyxo/issues/13), [F2 revision](https://github.com/rickneves15/nyxo/issues/10) |

[ADR-001](../adr/ADR-001-multi-repo.md) and [ADR-002](../adr/ADR-002-neon-database.md) preserve the earlier separate-repository and Neon decisions. D3 and D2 supersede those choices. D2 also supersedes the Neon-specific parts of [ADR-003](../adr/ADR-003-drizzle-over-prisma.md). The [S0 spec](specs/s0-foundation.md) defines the local database setup. [ADR-006](../adr/ADR-006-uuid-v7.md) establishes UUID v7 for new entity identifiers.

## Working in the reconstruction

- **Decisions:** Use [GitHub Issues](agents/issue-tracker.md) in `rickneves15/nyxo`; ClickUp references describe the old plan. Wayfinder tickets record discovery and decisions. Use implementation tickets only after a spec is approved.
- **Execution:** Use read-only planning for investigation. Use Build for approved changes. In discovery, ask one question at a time and get approval before advancing to the next phase. See the [execution rules](discovery/EXECUTION_RULES.md) for the workflow and [the audit](discovery/audit.md) for the original inventory. The checkpoint above reflects later evidence.
- **Domain:** Use the [glossary](glossary.md) for terminology, the [domain model](domain-model.md) for background, and the [current PRD](product-baseline-before-consolidation.md#pilot-business-rules) for the approved pilot boundaries. Surface conflicts before writing a spec.
- **Specs:** Write current slice specs in [docs/specs/](specs/) and follow [ADR-005](../adr/ADR-005-sdd-workflow.md). Use the [archive index](README.md) to find old API and web documents and see what carries forward into each pilot slice.
- **Language:** Write project files and GitHub issue content in English. Use Brazilian Portuguese in chat with Rick. English is the default app language; when users can switch languages, show UI copy in the selected language.
