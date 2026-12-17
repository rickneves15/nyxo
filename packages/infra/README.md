# S0 infrastructure

`NyxoInfraDev` synthesizes a private S3 bucket. Synthesis and the LocalStack S3 smoke check are independent: neither deploys the bucket nor needs AWS credentials.

## Synthesize the development stack

From the workspace root, with Node.js 24 and the pnpm version in the root `package.json`:

```sh
pnpm install --frozen-lockfile
pnpm --filter @nyxo/infra synth
pnpm --filter @nyxo/infra synth:local
```

`synth:local` uses the `cdklocal` wrapper without starting the emulator.

## Run the apps and check HTTP

### Run all services in Docker

From the repository root, with Docker Compose:

```sh
docker compose up --build --wait
```

The root Compose file starts PostgreSQL 16, LocalStack S3, the NestJS API, and Next.js. It creates a private S3 bucket and applies the database migrations and development seed before the API starts accepting requests. Open [NYXO](http://localhost:3000) or the [API reference](http://localhost:8888/v1/docs). The [seeded development account](../../docs/archive/operations/seed.md) can sign in.

Set `NYXO_WEB_PORT`, `NYXO_API_PORT`, or `NYXO_S3_PORT` before starting to change the published ports (defaults: `3000`, `8888`, and `14566`). Rebuild if the API port changes because Next.js embeds the browser API URL at build time. Keep `localhost` in both application URLs so the refresh cookie works. S3 uploads go to the internal Compose address; signed links use the published S3 port.

The default LocalStack image is the pinned Community release and needs no token. To use the licensed image from CI, set `NYXO_LOCALSTACK_IMAGE=localstack/localstack:2026.11.0` and export `LOCALSTACK_AUTH_TOKEN`.

Use `docker compose down` to stop the stack. PostgreSQL data is kept in its named volume. S3 objects are disposable when the container is removed unless you use a LocalStack plan with persistence and set `NYXO_S3_PERSISTENCE=1`. The root stack uses its own PostgreSQL volume and published S3 port; the machine-wide LocalStack and the database-only Compose workflow below remain available for host development.

### Run the apps on the host

After installing dependencies and [starting PostgreSQL](#check-postgresql), copy the [API environment example](../../apps/api/.env.example) and run both apps from the workspace root:

```sh
cp apps/api/.env.example apps/api/.env
pnpm dev
```

The API validates its environment in `apps/api/src/infra/env/env.ts`. The API startup and database scripts load `apps/api/.env` if present. For `pnpm dev`, `start:dev`, and `start:debug`, set `API_PORT` in the shell or `apps/api/.env` to override the API port; `PORT` is left for the web app when running both. Shell variables take precedence over values from the file for the same setting. The web app manages its own environment separately.

`GET http://127.0.0.1:8888/v1/health` returns `status: "ok"` with a reachable database, and `http://localhost:3000/` opens the published release workspace. For `start` and `start:prod`, `PORT` overrides the API port. `APP_URL` defaults to `http://localhost:3000`; set it if the web app uses another origin. The API allows credentialed CORS only for that origin.

The API, `db:migrate`, and `db:seed` require a PostgreSQL `DATABASE_URL`. The API rejects an invalid URL before listening, without printing the configuration value. `db:generate` and `db:studio` use the local PostgreSQL URL from `apps/api/drizzle.config.ts` when `DATABASE_URL` is unset; generation does not connect to the database.

For the S1 authentication routes, see the [HTTP contract and JWT settings](../../docs/archive/specs/s1-identity-application.md#presentation-boundary). [ADR-008](../../docs/adr/ADR-008-api-infrastructure-layout.md) describes the NestJS and HTTP layout. Open the interactive [Scalar reference](http://127.0.0.1:8888/v1/docs) in the running API, or fetch the generated OpenAPI JSON at `/v1/openapi.json`. The reference UI loads its browser bundle from jsDelivr.

To run API scripts individually, use `pnpm --filter @nyxo/api <script>` from the workspace root:

| Scripts                                        | Purpose                                                                                                   |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| `start`, `start:dev`, `start:debug`            | Build and start with the Nest CLI. Development watches for edits; debug also listens on `127.0.0.1:9229`. |
| `start:prod`                                   | Run the compiled API after `pnpm build`.                                                                  |
| `format`, `lint`, `typecheck`                  | Run formatting or quality checks for the API workspace.                                                   |
| `migrate:generate`, `migrate:run`, `db:studio` | Generate or apply Drizzle migrations, or open Drizzle Studio against the configured database.             |
| `test:cov`, `test:debug`                       | Run tests with coverage or pause them for a debugger.                                                     |
| `test:integration`, `test:integration:watch`   | Run the existing PostgreSQL integration tests with `IDENTITY_TEST_DATABASE_URL` set.                      |
| `test:e2e`                                     | Run the HTTP smoke tests against the compiled API after `pnpm build`.                                     |

To build and smoke-test both apps without starting them manually:

```sh
pnpm build
DATABASE_URL=postgresql://nyxo:nyxo@127.0.0.1:5432/nyxo node --test .github/scripts/foundation-http.mjs
```

## Check LocalStack Hobby

Install LocalStack for AWS once per developer machine. With [Docker](https://docs.docker.com/get-docker/) running and Node.js installed, install the [`lstk` CLI](https://docs.localstack.cloud/aws/getting-started/installation/#install-lstk) globally:

```sh
npm install --global @localstack/lstk
lstk doctor
```

If you already have a global AWS emulator listening on port `4566`, reuse it. Check its status or start it if needed:

```sh
lstk status
lstk start --type aws
```

On first start, sign in to LocalStack in the browser when prompted. Keep the default gateway port, `4566`. Use `lstk logs --follow` to follow the emulator logs, and `lstk stop` when you are done with the shared instance.

The S0 smoke check works with a fresh emulator on Hobby. Local state persistence requires a [plan that supports it](https://docs.localstack.cloud/aws/licensing/#service-coverage-clarification). On such a plan, use `lstk start --type aws --persist` and `lstk restart --persist` to retain state across restarts. `lstk volume path` shows the storage location managed by the global CLI.

With Bash, `curl`, and [AWS CLI v2](https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html) available, run from the workspace root:

```sh
pnpm --filter @nyxo/infra smoke:local
```

The check verifies `/_localstack/health` and then calls S3 `ListBuckets` at `http://127.0.0.1:4566` with dummy AWS credentials. Both requests bypass configured HTTP proxies. The S3 response must contain a bucket list, which can be empty. S0 does not deploy a bucket or require other emulated AWS services.

### GitHub Actions

[Foundation CI](../../.github/workflows/ci.yml) runs on pull requests, pushes to `main` or `develop`, pushes of `v*` tags, and manual dispatches. The workflow compares changed files on pull requests and branch pushes:

| Workspace | Changes that select it                                                        |
| --------- | ----------------------------------------------------------------------------- |
| API       | `apps/api/**`, `packages/types/**`, `packages/config/**`, `packages/infra/**` |
| Web       | `apps/web/**`, `packages/types/**`, `packages/config/**`, `packages/ui/**`    |
| Packages  | `packages/**`                                                                 |

GitHub Actions files and shared root configuration, including root JSON and JSONC files, select all three groups. Manual runs, version tags, and branch pushes whose previous commit is unavailable also check the entire workspace. Changes outside the filters, such as documentation-only edits, run workspace detection and the final CI check.

CI runs Biome from the root and runs package lint scripts where present, then type checks and tests the selected workspaces. It builds those workspaces and their dependencies, runs HTTP smoke checks on the selected apps, and synthesizes the development stack with `cdklocal`. The API smoke check uses PostgreSQL and verifies the health response, CORS, and startup failure on an invalid database URL. The web smoke check starts the built app and verifies `/`. The workflow caches the pnpm store and installed dependencies, and uploads the test logs, JUnit and LCOV reports from the Vitest infrastructure suite when selected, build outputs, and CDK assembly. The development stack currently has no CDK file or image assets to cache.

The test job starts PostgreSQL, verifies connectivity, runs `pnpm db:migrate`, and runs `pnpm db:seed` to [seed the admin user](../../docs/archive/operations/seed.md) and catalog before the tests. These steps share the same database. The seed, Identity repository, and HTTP integration tests use `IDENTITY_TEST_DATABASE_URL`, which CI points to this migrated database. To run them locally after migrating, set that variable to a disposable PostgreSQL database and run `pnpm --filter @nyxo/types build` followed by `pnpm --filter @nyxo/api test`.

The independent S3 job runs on eligible same-repository pull requests except those opened by Dependabot. It uses a pinned, disposable LocalStack service with `SERVICES=s3`; GitHub Actions waits for the gateway health check before the smoke command uses the published port. Store a [dedicated LocalStack CI Auth Token](https://docs.localstack.cloud/aws/getting-started/ci-cd/#authentication-in-ci) in the `LOCALSTACK_AUTH_TOKEN` repository secret. Fork and Dependabot pull requests remain eligible for synthesis and PostgreSQL; private-repository fork checks require the repository to allow fork pull request workflows.

To protect `main`, configure GitHub to require a pull request and the **Foundation CI required** status check from GitHub Actions, with no bypass. The check reports failures or cancellations in any CI job and accepts expected skips. Required status checks for a private repository need a GitHub plan that supports branch protection.

#### Local quality checks

From the repository root, run `pnpm lint`, which is shorthand for the CI command
`pnpm biome check .`. To apply safe fixes along with formatting, run
`pnpm biome check --write`; for formatting alone, run `pnpm biome format --write .`.

The [root Biome configuration](../../biome.json) covers workspace files, root
JSON and JSONC, and GitHub workflow scripts. It uses two spaces and a 100-column
line width, with single quotes, semicolons only where needed, and ES5 trailing
commas in JavaScript and TypeScript. Recommended correctness and suspicious rules report errors;
recommended style, complexity, and performance rules report warnings.
The configuration spells out severity changes for individual rules because
Biome's group-level severity also enables rules outside the recommended preset.
JSON and JSONC have an explicit correctness error override.

In `apps/api/src/`, use the `@/` alias (rooted at `apps/api/src/`) for imports
that would otherwise traverse a parent directory. Use `./` for local imports.

All six workspaces inherit the [strict TypeScript configuration](../config/tsconfig.base.json)
from `@nyxo/config`. The base uses ES2022 and NodeNext; the web app uses bundler
resolution, browser libraries, and the Next.js TypeScript plugin.
`pnpm -r run typecheck` checks all six workspaces and generates Next.js route
types before checking the web app. `pnpm -r run build` runs the Next.js build
for the web app (`.next/`) and emits JavaScript, declarations, and source maps
under `dist/` for the API and TypeScript packages. The config package ships
the JSON config directly.

The API keeps domain primitives in `apps/api/src/core` and Drizzle schemas in
API infrastructure. Its dependency on `@nyxo/types` is for shared HTTP
contracts. The `nyxo-source` TypeScript export condition allows the API to
type-check these contracts before building the package. Other TypeScript
consumers use the compiled declarations, and Node uses the compiled JavaScript
for any runtime contract exports. Migrations and seeds use the API's own
schema and can run without a build of `@nyxo/types`. To build only the API and
its dependencies, run
`pnpm --filter '@nyxo/api...' --if-present run build`.

The TypeScript workflow tests use a disposable workspace to verify artifact
generation, the public `@nyxo/types` entry point, and the Next.js reading
workspace build.

To run the full set of local quality checks:

```sh
pnpm lint
pnpm -r run lint
pnpm -r run typecheck
node --test .github/scripts/*.test.mjs
pnpm -r run test
pnpm -r run build
pnpm --filter @nyxo/infra synth:local
```

### Workspace releases

Create a changeset with `pnpm changeset` for a change that should ship. On `main`, [Changesets Release](../../.github/workflows/changesets.yml) creates or updates a version pull request with package changelogs. Its `pnpm version:workspace` command updates all fixed-group packages and synchronizes the root version.

After Foundation CI passes for a version change on `main`, it creates one GitHub release and tag, `v<version>`, for that tested commit. The release notes use the Changesets entries for that version. GitHub does not start a second CI run for a tag created with `GITHUB_TOKEN`; manually pushed `v*` tags still run Foundation CI. The workflow does not publish packages to npm.

To let Changesets open the version pull request with `GITHUB_TOKEN`, the repository must allow GitHub Actions to create pull requests in **Settings → Actions → General → Workflow permissions**. A maintainer with write access must approve the required CI run on the bot-created pull request before it can merge.

#### AWS release configuration

The AWS release plan uses `main` for staging and `v*` tags for production. Deployment remains pending the AWS stacks and deployable API and web apps. The current workflow builds and verifies the S0 foundation without AWS credentials.

When the deployment jobs are added, configure these values in the relevant GitHub deployment environment:

- `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`: AWS credentials for the deployment account.
- `AWS_REGION`: AWS region for CDK and app deployment.
- `STAGING_*` and `PROD_*`: environment-specific configuration and secrets defined by the AWS stacks and app deployment contracts.
- `SENTRY_DSN` and `JWT_SECRETS`: runtime configuration for monitoring and JWT signing when those capabilities are introduced.

## Check PostgreSQL

PostgreSQL 16 runs in a separate Docker service using the pinned `bitnami/postgresql` image. The readiness check runs `SELECT 1` over a direct, authenticated PostgreSQL connection.

```sh
docker compose -f packages/infra/compose.yaml up -d --wait postgres
```

For a client running on the host, use `DATABASE_URL=postgresql://nyxo:nyxo@127.0.0.1:5432/nyxo`. These credentials are for the local and CI containers. PostgreSQL does not need a LocalStack token. To verify the published port as CI does, run this with `psql`:

```sh
PGPASSWORD=nyxo psql postgresql://nyxo@127.0.0.1:5432/nyxo -v ON_ERROR_STOP=1 -Atc 'SELECT 1'
```

Stop PostgreSQL with `docker compose -f packages/infra/compose.yaml down`. The PostgreSQL volume is retained. Manage the global LocalStack instance separately with `lstk`.
