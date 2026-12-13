# Historical NYXO Documentation

The [current PRD](../prd.md) defines the pilot scope. The [current specs](../specs/) describe implementation slices; only approved specs are eligible for backlog planning. The [project context](../CONTEXT.md) links to the architecture decisions and reviewed prototypes.

This archive preserves the previous API and web plans, including 63 numbered specs and two templates. A `Ready` heading here describes the previous plan. Some header IDs differ from their filenames, and some IDs are repeated across surfaces; use the filename and surface together. The old API technical architecture file (`spec-api.md`) was referenced historically but was absent at the time of migration.

For current API file placement, see [ADR-008](../adr/ADR-008-api-infrastructure-layout.md). Paths below or in the raw transcripts under `archives/` referring to `domains/<context>/presentation`, per-context `infra/`, or the former standalone API reflect historical layouts. Shared HTTP contracts follow [ADR-007](../adr/ADR-007-shared-http-contracts.md).

| Source | Archive location |
| --- | --- |
| `api/docs/` | [API requirements](api/docs/prd-api.md) |
| `api/specs/` | [API specs and template](api/specs/) |
| `web/docs/` | [Web requirements](web/docs/prd-web.md) and [web technical architecture](web/docs/spec-web.md) |
| `web/specs/` | [Web specs and template](web/specs/) |
| Pre-reconstruction project documents | [PRD v6](prd-v6.md) and [project context](context-before-reconstruction.md) |

## Reuse by pilot slice

Use these references to draft or review a current slice. The current baseline column records what survived the reconstruction; the archive column provides details to evaluate. A reference in the archive column does not approve its endpoints, UI, infrastructure, or implementation.

| Slice | Current baseline | Archive references |
| --- | --- | --- |
| S0 — Foundation | The [approved S0 spec](../specs/s0-foundation.md) replaces separate repositories and Neon with one pnpm workspace and a separate PostgreSQL 16 container. See the [current infrastructure setup](../../packages/infra/README.md) for CDK synthesis and global LocalStack installation. | API setup, quality gates, bootstrap, and database tooling, files `SPEC-03`–`SPEC-10`; web bootstrap file `SPEC-08`. |
| S1 — Minimum identity | The seeded operator can log in, renew a session, and access protected areas. JWT with a refresh cookie is the approved architectural direction. Public signup and OAuth are outside the pilot. Exact session contracts belong in S1. | [API authentication and sessions](api/docs/prd-api.md#2-authentication--sessions), [login](api/specs/SPEC-19-iam-login-jwt.md), [refresh and logout](api/specs/SPEC-21-iam-refresh-logout.md), [guards](api/specs/SPEC-24-iam-guards.md), and [web login](web/specs/SPEC-28-fe-login.md). |
| S2 — Seeded catalog | Keep the `Serie` and canonical `Chapter` concepts. Seed them for the solo pilot; a catalog administration screen is outside this slice. | API catalog schema and CRUD files `SPEC-12`, `SPEC-30`, and `SPEC-31`; [web admin catalog](web/specs/SPEC-35-fe-admin-catalogo.md). |
| S3 — Release and tasks | Keep one release per `(teamId, chapterId, language)`, one fixed pilot team, and the fixed workflow with mandatory QA. The exact task reopening and workflow transitions still need specification. | API production schema and workflow/release/task files `SPEC-14`, `SPEC-38`–`SPEC-40`; web workflow and workspace files `SPEC-57`–`SPEC-58`. |
| S4 — Assets | Carry forward the image limits in the [PRD](../prd.md#pilot-business-rules). The [J3 prototype](../discovery/asset-grid-j3.md) validates a contact sheet with an optional stage matrix for the prototype; production design and storage contracts remain separate. | [Storage adapter](api/specs/SPEC-16-storage-adapter.md), [asset upload](api/specs/SPEC-41-prod-asset-upload.md), and [asset grid](web/specs/SPEC-59-fe-prod-asset-grid.md). The old R2 contract is reference material. |
| S5 — QA | Review pages, leave notes, and approve or return a release. Approval enables publishing; return reopens work. See the [reviewed J4 flow and open rules](../discovery/qa-review-j4.md). | [QA review](api/specs/SPEC-42-prod-qa-review.md) and [release workspace](web/specs/SPEC-58-fe-prod-release-workspace.md). |
| S6 — Private publication | Publish an approved release immediately and privately. Scheduling, webhooks, and unpublishing are outside the pilot. | [Publishing](api/specs/SPEC-45-pub-publish.md) and [web publish flow](web/specs/SPEC-60-fe-prod-publish.md). |
| S7 — Private reader | Read the operator's private release in the applicable layout. The [J6 prototype](../discovery/reader-j6-validation.md) validates three layouts and local resumption; it does not settle the production persistence rules. | [Reader access](api/specs/SPEC-49-read-access-algorithm.md) and web reader files `SPEC-63`–`SPEC-65`. |
| S8 — Corrections | Submit a replacement for review and preserve the release ID and URL. What readers see during review remains open in the [PRD](../prd.md#open-decisions). | [Correction cycle](api/specs/SPEC-43-prod-correction-cycle.md). |
| S9 — End-to-end validation | Complete two releases using public-domain material, per the [pilot exit criterion](../prd.md#success-criteria-and-validation). | Use the approved pilot slices as the verification basis. |
