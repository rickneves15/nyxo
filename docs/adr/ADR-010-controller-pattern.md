# ADR-010: Use one controller per HTTP operation

**Status:** Accepted

## Context

Identity uses one controller per operation. The initial Production adapter grouped several operations in one controller file, duplicating HTTP response mappings when the operations were split. A single operation per file makes the route and its dependencies easy to locate; shared response mappings belong in presenters.

## Decision

- Keep one controller class and one `handle()` method per HTTP operation in `infra/http/controllers/<context>/`. Use operation-specific filenames such as `create-workflow-definition.controller.ts`. Register each controller in `HttpModule`.
- Inject the application use case or application service explicitly with `@Inject(...)`. Use [shared HTTP contracts](ADR-007-shared-http-contracts.md) from `@nyxo/types` and `ZodValidationPipe` for transport validation. Give the handler an explicit return type, including `Promise<void>` for a response without a body.
- Pass relative route segments to Nest decorators. `createApp()` applies `API_PREFIX` globally. Keep shared segments in `infra/http/routes.ts`; a segment used by only one operation can stay in its decorator. Define a prefixed path only when a consumer needs the full HTTP path, such as `AUTH_PATH` for the refresh cookie.
- Rely on the global bearer guard. Apply additional guards only for operation-specific authorization, such as `TeamAdminGuard` on workflow routes. Use `@SkipBearerAuth()` only when the operation is intentionally exempt from bearer authentication.
- Translate expected application errors into Nest HTTP exceptions so the actual status code matches the contract. Declare intentional success statuses with `@HttpCode` where needed, such as `201` for creation and `204` for deletion.
- Map entities to public response DTOs in `infra/http/presenters/<context>/`, with a dedicated presenter file per entity. Reuse those presenters across controllers serving the same response shape.
- Keep OpenAPI metadata in `infra/http/openapi/<context>.openapi.ts`. Apply a named decorator for the operation and derive schemas from the shared HTTP contracts.

## Consequences

A resource with multiple operations uses more controller files. Each file has a single HTTP entry point, while presenters keep response mapping consistent and shared route segments keep related endpoints aligned.

See the [controller guide](../archive/agents/controller-pattern.md) for code references and verification.
