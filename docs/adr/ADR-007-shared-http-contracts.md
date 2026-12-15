# ADR-007: Share HTTP contracts, keep domain and persistence code in the API

**Status:** Accepted
**Date:** 2026-12-12

## Context

The [monorepo decision](https://github.com/rickneves15/nyxo/issues/14) provides a shared package for the API and web app. The package initially held domain primitives. Several backlog issues also placed Drizzle schemas there. The web app needs to know the HTTP request and response shapes; database records and domain objects change for different reasons.

## Decision

- `@nyxo/types` exposes shared HTTP request and response types and validation schemas through explicit subpaths per [ADR-009](ADR-009-no-barrel-pattern.md). For example, `@nyxo/types/http/health-response` contains `HealthResponse` for `GET /v1/health`.
- The API owns domain primitives in `apps/api/src/core/` and its Drizzle tables, database types, and mappings in infrastructure. Neither app should use database rows as its HTTP contract.
- The API HTTP adapters validate and map HTTP data. Generate OpenAPI from the public contracts in `apps/api/src/infra/http/openapi/` as the corresponding routes are implemented. Controllers apply the resulting route decorators per [ADR-008](ADR-008-api-infrastructure-layout.md).

## Consequences

The web app can consume contracts without depending on the API's domain or persistence implementation. Moving `UniqueEntityID` keeps UUID v7 generation and existing IDs unchanged. The move requires no database migration.
