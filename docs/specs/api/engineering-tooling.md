# API engineering — Observability, performance, and security

**Status:** Proposed tools for review. **Requirements:** `NFR-PERF-001`–`NFR-PERF-003`, `NFR-SEC-001`–`NFR-SEC-005`, `NFR-REL-001`–`NFR-REL-006`, `NFR-MAINT-002`. The [PRD](../../prd.md#infrastructure-and-devops) owns operating objectives. This is an API-first workstream; [Web tooling](../web/engineering-tooling.md) is planned separately.

The API already uses NestJS with Fastify, PostgreSQL with Drizzle, S3-compatible storage, Vitest, and GitHub Actions. Reuse these for tests and runtime integration. The following packages can advance alongside M2; a telemetry account or a load-test budget does not block implementing the first authorization slice. Evidence is required before the applicable external or production gate.

## ENG-API-01 — Logs, metrics, traces, and alerts

**Proposed tools:** Fastify/Pino for structured request logs; [OpenTelemetry for Node.js](https://opentelemetry.io/docs/languages/js/) for metrics and traces; [Amazon CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/) for ECS logs, dashboards, and alarms; [Sentry](https://docs.sentry.io/platforms/javascript/guides/nestjs/) for grouped application errors and release context, subject to retention, privacy, and cost review. Use one trace pipeline and prevent duplicate capture when Sentry and OpenTelemetry coexist. Start with a local or test exporter; validate the AWS receiver/export path in staging before enabling production delivery.

| Signal | First measurements |
|---|---|
| HTTP and runtime | Count and duration by normalized route and outcome; separate expected policy denials from unexpected errors. Track saturation, event-loop delay, and memory. |
| PostgreSQL and storage | Connection-pool pressure, durations by operation class, media read failures, and upload processing errors. No SQL parameters, object keys, or signed links in general telemetry. |
| Product workflows | Counts and latency for access decisions, uploads, QA/publish, and later moderation propagation, payment reconciliation, notification delivery, and AI jobs when those workflows exist. |
| User-visible availability | Synthetic reader checks using intentionally public fixtures, including page-image delivery. Measure the PRD's 99.9% monthly target separately from the API liveness probe. |

**Operational contract:** Correlate request, trace, and release version in logs and diagnostics. Avoid user, team, release, or object IDs as metric dimensions; use bounded operation names and states. Remove credentials, cookies, personal data, request bodies, private case evidence, and unpublished content before exporting. Domain audit records remain separate. Telemetry is bounded and non-blocking when the collector or SaaS provider fails.

**Acceptance:** Trace a representative authenticated request from HTTP through PostgreSQL and media access; find the correlated diagnostic event without disclosing data. Trigger a synthetic failure, prove the designated alert reaches its owner, and verify that unavailable telemetry does not stop a release flow. Exercise redaction with synthetic sensitive values. Before production, confirm sampling, retention, alert thresholds, owners, and spend ceilings.

## ENG-API-02 — Performance baselines and safe optimization

**Proposed tools:** [k6](https://grafana.com/docs/k6/latest/using-k6/thresholds/) for reproducible load tests and regression thresholds; [PostgreSQL query plans](https://www.postgresql.org/docs/current/using-explain.html) and `pg_stat_statements` where permitted for query diagnosis; existing Vitest/HTTP integration tests for authorization and business correctness.

- Establish a baseline on isolated local or staging data: team-scoped lists, reader metadata and private media, concurrent uploads, QA/publication, then search and queue workloads when available. Record data size, test concurrency, environment, latency percentiles, error rate, and saturation. Run no load suite against live customer workspaces.
- Use evidence to select optimizations: query shape and indexes, pagination, pressure on storage and database connections, and media or cache policy. Measure the same workload before and after. Apply authorization before pagination and counting, and prove that caching or a query change does not preserve expired grants or serve blocked content.
- Adopt regression thresholds only after representative workloads and budgets are approved. Keep a small API smoke run in CI; run sustained workloads only in the designated environment with explicit limits.

**Acceptance:** Produce a repeatable comparison for at least one measured bottleneck. Verify status/error semantics and cross-team isolation under that workload. Identify who owns each budget and how the test outcome is recorded before restricting merges based on it.

## ENG-API-03 — Security controls and CI checks

**Proposed tools:** [CodeQL](https://docs.github.com/en/code-security/concepts/code-scanning/codeql/codeql-code-scanning) for static TypeScript analysis, [Dependabot](https://docs.github.com/en/code-security/dependabot) for dependency alerts and updates, and [Trivy](https://trivy.dev/docs/latest/target/container_image/) for built container images. Prefer GitHub secret scanning and push protection where available; use a single CI secret scanner if the native feature does not cover the required paths. Use existing Zod validation, [CASL v7](../../adr/ADR-011-casl-authorization.md), Vitest and HTTP integration tests for application controls.

- Track an explicit baseline for known findings and decide which new findings block the affected change. Exceptions need an owner, justification, and expiry. Keep findings and build evidence scoped; never publish discovered credential values.
- Plan Fastify-compatible security headers, request size limits, throttling for authentication/report/upload routes, session and 2FA recovery, signature/identity checks for provider events, private media revocation, and safe file validation. Confirm the trusted rate-limit mechanism before running multiple API instances. Runtime authorization and value-level input validation remain required independently of scanners.
- Use least-privilege roles and managed secrets on AWS. Prefer GitHub Actions OIDC for deployment where applicable so CI does not need permanent AWS access credentials. Include scan, restore, and known-failure checks before exposing the affected service.

**Acceptance:** CI reports static, dependency, image, and secret checks without exposing sensitive values. API security tests prove scope and field enforcement, immediate denial after membership revocation, and safe rejection of invalid input on approved fixtures. Staging exercises alert ownership and the release/recovery procedure. Confirm the blocking policy, tool configuration, and ownership before enabling required gates.
