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

The S3 job uses a pinned, disposable LocalStack service container with `SERVICES=s3`. GitHub Actions waits for its gateway health check before running the same smoke command over the published port. Store a [dedicated LocalStack CI Auth Token](https://docs.localstack.cloud/aws/getting-started/ci-cd/#authentication-in-ci) in the `LOCALSTACK_AUTH_TOKEN` repository secret. The job runs on same-repository pull requests except those opened by Dependabot. Fork and Dependabot pull requests are eligible for synthesis and the PostgreSQL check. For forks of a private repository, those jobs run only when the repository allows workflows from fork pull requests.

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
