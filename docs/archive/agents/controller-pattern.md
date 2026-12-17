# NYXO API controller guide

[ADR-010](../../adr/ADR-010-controller-pattern.md) defines the controller conventions. Use [Identity](../../../apps/api/src/infra/http/controllers/identity/) for the single-operation structure and [Production](../../../apps/api/src/infra/http/controllers/production/) for team authorization and presenters.

## Route segments and public paths

[`routes.ts`](../../../apps/api/src/infra/http/routes.ts) shares route segments across consumers. [`createApp()`](../../../apps/api/src/infra/app.ts) applies `API_PREFIX` once, so Nest decorators take relative segments:

| Controller decorators | Public endpoint |
| --- | --- |
| `@Controller(AUTH_ROUTE)` and `@Post(LOGIN_ROUTE)` | `POST /v1/auth/login` |
| `@Controller(TEAM_WORKFLOWS_ROUTE)` and `@Post()` | `POST /v1/teams/:teamId/workflows` |
| `@Controller(WORKFLOWS_ROUTE)` and `@Patch(':id')` | `PATCH /v1/workflows/:id` |

Use the full URL path for HTTP clients, integration tests, and consumers that match the incoming path. For example, `AUTH_PATH` is `/v1/auth` and scopes the refresh cookie. Keep full paths like this out of `@Controller(...)` to avoid a duplicated `/v1` prefix.

## Implement an operation

1. Create one `*.controller.ts` with one `handle()` method under `infra/http/controllers/<context>/` and register it in [`HttpModule`](../../../apps/api/src/infra/http/http.module.ts). Inject its use case or application service with `@Inject(...)`.
2. Use request and response contracts from `@nyxo/types`. Validate input at the transport boundary, typically with `ZodValidationPipe`. Authorization guards that need route parameters should validate them before using them in a lookup.
3. Use the global bearer guard and add a scoped guard only when the operation needs extra permission checks. The [workflow creation controller](../../../apps/api/src/infra/http/controllers/production/create-workflow-definition.controller.ts) uses `TeamAdminGuard` and reads the verified team ID from `TeamAdminRequest`.
4. Return the success DTO or throw a Nest HTTP exception for an expected failure. Use a [presenter](../../../apps/api/src/infra/http/presenters/production/workflow-definition.presenter.ts) to map domain entities and reuse nested presenters where appropriate.
5. Apply the operation's named [OpenAPI decorator](../../../apps/api/src/infra/http/openapi/production.openapi.ts) and declare the intended HTTP status.

## Verify the public contract

Follow the [workflow HTTP integration suite](../../../apps/api/src/infra/http/controllers/production/workflow-definitions.integration.test.ts): use `app.inject()` against the real paths and assert HTTP status, response body, and applicable authentication or authorization failures. Reuse fixtures in `apps/api/src/test/`. Run the suites with `pnpm --filter @nyxo/api test`; PostgreSQL integration suites use `IDENTITY_TEST_DATABASE_URL` and expect a migrated test database.
