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

Reuse the LocalStack instance managed by the globally installed [`lstk` CLI](https://docs.localstack.cloud/aws/getting-started/installation/#lstk). Check it with `lstk status`. If it is stopped, run `lstk start`, which uses your existing LocalStack login or prompts you to sign in. Use the default gateway port, `4566`.

With Bash and AWS CLI v2 available, run from the workspace root:

```sh
pnpm --filter @nyxo/infra smoke:local
```

The smoke check calls `ListBuckets` from the host at the explicit endpoint `http://127.0.0.1:4566` using dummy AWS credentials. An empty bucket list is valid.

If you use the Compose `localstack` service as an alternative to `lstk`, it needs a [LocalStack Hobby auth token](https://docs.localstack.cloud/aws/getting-started/auth-token/) in `LOCALSTACK_AUTH_TOKEN` and uses the same port.

For GitHub Actions, store a [dedicated LocalStack CI Auth Token](https://docs.localstack.cloud/aws/getting-started/ci-cd/#authentication-in-ci) in the `LOCALSTACK_AUTH_TOKEN` repository secret. The S3 job runs on same-repository pull requests; fork and Dependabot pull requests run synthesis and the PostgreSQL check without the token.

## Check PostgreSQL

PostgreSQL 16 runs in a separate Docker service using the pinned `bitnami/postgresql` image. The readiness check runs `SELECT 1` over a direct, authenticated PostgreSQL connection.

```sh
docker compose -f packages/infra/compose.yaml up -d --wait postgres
```

For a client running on the host, use `DATABASE_URL=postgresql://nyxo:nyxo@127.0.0.1:5432/nyxo`. These credentials are for the local and CI containers. PostgreSQL does not need a LocalStack token. To verify the published port as CI does, run this with `psql`:

```sh
PGPASSWORD=nyxo psql postgresql://nyxo@127.0.0.1:5432/nyxo -v ON_ERROR_STOP=1 -Atc 'SELECT 1'
```

Stop the Compose services with `docker compose -f packages/infra/compose.yaml down`. The PostgreSQL volume is retained. Manage the global LocalStack instance separately with `lstk`.
