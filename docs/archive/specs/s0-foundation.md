# S0 — Solo Pilot Foundation

- **Status:** Approved by Rick as the basis for backlog planning on 2026-12-04.
- **Pilot journey:** J1 — Setup and seed. S0 establishes the environment; S1 and S2 introduce the seeded operator and catalog.
- **Sources:** [Pilot PRD](../product-baseline-before-consolidation.md#solo-pilot-scope), [B1 — Pilot scope](https://github.com/rickneves15/nyxo/issues/6), [D1 — Architecture](https://github.com/rickneves15/nyxo/issues/8), [D2 — Infrastructure](https://github.com/rickneves15/nyxo/issues/13), [D3 — Transition](https://github.com/rickneves15/nyxo/issues/14).

## Problem statement

The pilot needs a repeatable environment where the developer can run the API and web app, verify database tooling, and catch broken changes before building the first product flows. The current checkout includes historical specs and disposable prototypes. The S0 environment must have its own entry points and hold no pilot content.

## Solution

Set up a pnpm workspace containing a NestJS API and a Next.js web app. Provide a local API health check, a minimal web response, and a PostgreSQL migration check. Verify the same foundation in pull-request CI. Include the initial AWS CDK package and LocalStack setup, limited to the infrastructure S0 needs.

## User stories

1. As the pilot developer, I want documented setup commands for a fresh checkout so that I can start both apps consistently.
2. As the pilot developer, I want to boot and verify the apps without AWS credentials so that I can develop locally.
3. As the pilot developer, I want a health check with a clear result so that I can tell whether the API process is serving requests.
4. As the pilot developer, I want to open a minimal web page so that I can verify that the web app starts and builds.
5. As the pilot developer, I want to check the migration tooling against an empty local PostgreSQL database so that subsequent slices can add their own tables reliably.
6. As the pilot developer, I want invalid local configuration to fail clearly without exposing secrets so that I can correct setup errors.
7. As a reviewer, I want CI to report failures in formatting, lint, type checking, tests, or builds before a change is accepted.
8. As a reviewer, I want CI to verify the public entry points so that a compiling app that fails to start cannot pass its smoke checks.

## Implementation decisions

- D3 establishes one pnpm workspace and a shared CI pipeline. The API and web are separate apps within it. Disposable prototypes stay outside the production app build and its acceptance checks.
- [TKT-S0-04](https://github.com/rickneves15/nyxo/issues/28) adds workspace path filters to [Foundation CI](../../../packages/infra/README.md#github-actions). AWS deployment awaits the V1 stacks and deployable apps; the release plan uses `main` for staging and `v*` tags for production.
- D1 establishes a NestJS API, REST/OpenAPI, and a Next.js web app. [ADR-008](../../adr/ADR-008-api-infrastructure-layout.md) places NestJS startup in `apps/api/src/infra/main.ts` and HTTP controllers under `apps/api/src/infra/http/controllers/`. S0 proves startup; domain logic and contracts arrive with the slices that use them. [ADR-007](../../adr/ADR-007-shared-http-contracts.md) keeps the API core and database schemas in the API and shares HTTP contracts through `@nyxo/types`.
- B1 includes the API health check, baseline quality checks, CI, and Drizzle. [ADR-003](../../adr/ADR-003-drizzle-over-prisma.md) preserves the ORM choice; its Neon connection assumptions have been superseded. D2 identifies PostgreSQL 16 as the target.
- New entity IDs use [UUID v7 generation](uuid-v7.md), including the Drizzle defaults used by the catalog seed.
- The proposed HTTP smoke contract retains the `GET /v1/health` path from the [legacy API bootstrap spec](../api/specs/SPEC-07-init-nyxo-api.md). A running API returns `200` with a machine-readable success status. Additional response fields and any separate dependency-readiness check need confirmation if consumers require them.
- The API validates the PostgreSQL connection URL before listening and restricts CORS to the web origin configured by `APP_URL`. The [local setup and HTTP checks](../../../packages/infra/README.md#run-the-apps-and-check-http) document the defaults and commands.
- [TKT-S0-05](https://github.com/rickneves15/nyxo/issues/29) configures Biome as the shared formatter and linter. See the [local quality checks](../../../packages/infra/README.md#local-quality-checks) for the configuration and commands used by developers and CI.
- [TKT-S0-06](https://github.com/rickneves15/nyxo/issues/30) defines the shared [strict TypeScript configuration](../../../packages/config/tsconfig.base.json). All workspace projects inherit it; the web project adds Next.js compiler settings.
- D2 and D3 establish LocalStack for development and CI checks, and AWS CDK with AWS staging and production for V1. [TKT-S0-02](https://github.com/rickneves15/nyxo/issues/26) adds a minimal CDK stack and a LocalStack Hobby S3 smoke check. [TKT-S0-03](https://github.com/rickneves15/nyxo/issues/27) establishes a globally installed `lstk`-managed AWS emulator for development and a disposable, health-checked S3 service container for CI. Introduce V1 resources when a slice needs them; use a separate local service when the required AWS service is unavailable on Hobby.
- Run PostgreSQL 16 in a separate container using a pinned `bitnami/postgresql` image in local development and pull-request CI. Drizzle connects directly to that PostgreSQL instance. V1 still targets RDS PostgreSQL on AWS.
- See the [S0 infrastructure setup](../../../packages/infra/README.md) for global installation, startup, synthesis, the CI token prerequisite, and the separate PostgreSQL connectivity check.
- [TKT-S0-08](https://github.com/rickneves15/nyxo/issues/32) uses Changesets for one version across the root and the workspace packages. A merged version change produces one [GitHub release](../../../packages/infra/README.md#workspace-releases) for the repository.

## Scenarios and acceptance criteria

| Scenario | Expected result |
| --- | --- |
| Fresh checkout with the documented prerequisites | The developer can install dependencies, prepare the local environment, and run both apps using documented commands. No AWS credentials are required for the local path. |
| API and web running | The API health endpoint returns success and the web root returns a valid page. The web response is a startup check, independent of final UI design. |
| Required configuration missing or invalid | The relevant app or setup command exits with a useful message that names the invalid setting without printing credentials. |
| Empty local or CI database | The migration tooling connects to the separate PostgreSQL 16 container and completes its baseline verification without LocalStack RDS or existing developer data. Re-running the check does not require manual cleanup or create duplicate records. |
| Infrastructure check in local development and CI | The minimal CDK package synthesizes without deploying. The smoke check verifies the emulator gateway and gets a bucket list from S3 over its explicit local endpoint without contacting a real AWS account. The list can be empty. CI waits for the service container's gateway before invoking the smoke check. Report this separately from the database check. |
| LocalStack gateway is unreachable or its health endpoint does not return HTTP 200 | The smoke command exits unsuccessfully, identifies the gateway address, and does not attempt the S3 request. |
| Pull request with an introduced quality or startup failure | The relevant CI check fails with enough information to identify the failing gate. |

## Testing decisions

Test at the public entry points rather than via framework internals: HTTP for the API health check and web response, and the documented database command against an empty disposable PostgreSQL environment. Run these alongside formatting, lint, type checking, app builds, and applicable tests in CI. Do not use the reading, AssetGrid, or QA prototypes as acceptance tests for this foundation.

## Out of scope

- Login, sessions and the operator seed (S1); catalog schema and seed (S2); releases, tasks, or workflow rules (S3 onward).
- Design or implementation of the final product screens.
- Storage upload, queues, email delivery, and other later capabilities that have no S0 behavior to verify.
- Provisioning real AWS resources or publishing a release as part of local or pull-request acceptance.

## Rationale for the local database

The [LocalStack plan matrix](https://docs.localstack.cloud/aws/licensing/#service-coverage-clarification) excludes RDS, ElastiCache, and local state persistence from Hobby. A separate PostgreSQL container lets the migration check use the target database major version. The S3 smoke check needs no persisted state; Redis enters the local setup when a slice needs it.

## Legacy references

Reconcile legacy specs 03–10 individually. Preserve the useful quality and startup criteria; do not carry forward the old repo split, Neon connection, or provider-specific deploy workflow by default.
