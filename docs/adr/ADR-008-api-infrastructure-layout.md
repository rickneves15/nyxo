# ADR-008: Keep NestJS and HTTP adapters in API infrastructure

**Status:** Accepted

**Date:** 2026-12-13

The per-context `infra/` and `presentation/` layout described in [D1](https://github.com/rickneves15/nyxo/issues/8) and [D3](https://github.com/rickneves15/nyxo/issues/14) mixed framework composition with the domain tree. Follow [`forum-with-ddd`](https://github.com/rickneves15/forum-with-ddd/tree/main/src/infra) by placing NestJS, HTTP, and concrete adapters in `apps/api/src/infra/`. This supersedes the earlier physical layout while preserving presentation as an HTTP role.

```text
apps/api/src/
├── core/                          shared domain primitives
├── domains/<context>/
│   ├── enterprise/                entities, value objects, events, and existing domain ports
│   └── application/               use cases, DTOs, application ports, and subscribers
└── infra/
    ├── main.ts, app.ts, app.module.ts
    ├── auth/                     global guard and authentication policy for HTTP routes
    ├── cryptography/             JWT and hashing adapters
    ├── database/                 Nest bindings and Drizzle implementation
    │   └── drizzle/              schema, repositories/<context>, mappers where needed, migration runner, and seed
    ├── env/                      typed configuration for Nest and standalone commands
    └── http/
        ├── controllers/<context> operation-specific controllers
        ├── cookies/              HTTP cookie adapter
        ├── openapi/              document setup and per-context route metadata
        ├── pipes/                transport validation
        ├── presenters/<context> entity-to-response mapping
        ├── routes.ts             global prefix and shared route constants
        └── http.module.ts        registers controllers and wires use cases to adapters
```

- Controllers bind an HTTP operation to a use case, validate and map transport input, and translate the result. [ADR-010](ADR-010-controller-pattern.md) defines the controller, routing, and presenter conventions.
- Generate OpenAPI from the public Zod contracts in `@nyxo/types` per [ADR-007](ADR-007-shared-http-contracts.md). Keep application DTOs, cookie credentials, and database types inside the API. Scalar still reads `/v1/openapi.json` at `/v1/docs`. The S1 OpenAPI document covers Identity; `/v1/health` remains a separate public operational probe.
- `AuthModule` owns global bearer authentication and exports `AuthGuard`. `DatabaseModule` provides the existing Drizzle adapters. Nest modules compose plain application classes; production application and enterprise code do not import NestJS or application infrastructure.
- Keep the existing workspace, Fastify, Drizzle, JWT/cookie decisions, HTTP routes, and persistence semantics. The reference informs placement and composition, not a switch to Prisma or Passport. Environment reads remain usable without booting Nest for CLI commands. The Nest entry point is `infra/main`; use the package scripts to start the API.
