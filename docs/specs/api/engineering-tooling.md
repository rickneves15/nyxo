# API engineering — Observability, performance, and security

**Status:** Approved engineering requirements and tool proposals. Remaining tool selections, implementation details, and operating thresholds are under review. **Requirements:** `NFR-PERF-001`–`NFR-PERF-003`, `NFR-SEC-001`–`NFR-SEC-005`, `NFR-REL-001`–`NFR-REL-006`, `NFR-MAINT-002`. The [PRD](../../prd.md#infrastructure-and-devops) owns operating objectives. This is an API-first workstream; [Web tooling](../web/engineering-tooling.md) is planned separately.

The API already uses NestJS with Fastify, PostgreSQL with Drizzle, S3-compatible storage, Vitest, and GitHub Actions. Reuse these for tests and runtime integration. The following packages can advance alongside M2; a telemetry account or a load-test budget does not block implementing the first authorization slice. Evidence is required before the applicable external or production gate.

## ENG-API-01 — Logs, metrics, traces, and alerts

**Approved initial stack:** Fastify/Pino for structured request logs, [OpenTelemetry for Node.js](https://opentelemetry.io/docs/languages/js/) for metrics and traces, and [Amazon CloudWatch](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/) for ECS logs, dashboards, and alarms. Start with a local or test exporter and verify the AWS delivery path in staging before production.

**Conditional exception monitoring:** Evaluate [Sentry](https://docs.sentry.io/platforms/javascript/guides/nestjs/) for grouped errors and release context. Enable it only after approval of the data sent, privacy and retention terms, and cost. Keep one trace pipeline; avoid duplicate exception capture.

| Signal | First measurements |
|---|---|
| HTTP and runtime | Count and duration by normalized route and outcome; separate expected policy denials from unexpected errors. Track saturation, event-loop delay, and memory. |
| PostgreSQL and storage | Connection-pool pressure, durations by operation class, media read failures, and upload processing errors. No SQL parameters, object keys, or signed links in general telemetry. |
| Product workflows | Counts and latency for access decisions, uploads, QA/publish, and later moderation propagation, payment reconciliation, notification delivery, and AI jobs when those workflows exist. |
| User-visible availability | Synthetic reader checks using intentionally public fixtures, including page-image delivery. Measure the PRD's 99.9% monthly target separately from the API liveness probe. |

**Operational telemetry:** Correlate request, trace, and release version in logs and diagnostics. Avoid user, team, release, or object IDs as metric dimensions; use bounded operation names and states. Exclude credentials, cookies, signed media links, per-reader browsing history, personal data, request bodies, private case evidence, and unpublished content before recording or exporting telemetry. Telemetry is bounded and non-blocking when the collector or SaaS provider fails.

**Domain audit:** Keep audit records out of the telemetry export path and restrict access to authorized roles. Record the actor, time, action, target, and outcome for sensitive actions, including publication, content blocks, and exceptional access. Apply a retention policy independent of telemetry and subject to the PRD's [data lifecycle](../../prd.md#data-lifecycle-and-migration-planning), including applicable evidence holds.

**Acceptance:** Trace a representative authenticated request from HTTP through PostgreSQL and media access; find the correlated diagnostic event without disclosing data. Trigger a synthetic failure, prove the designated alert reaches its owner, and verify that unavailable telemetry does not stop a release flow. Use synthetic values to verify redaction and exclusion in both stored and exported telemetry. Verify that a permitted audit reader sees the minimum record for a sensitive action and that an unauthorized caller cannot access it. Before production, confirm sampling, separate retention policies, alert thresholds, owners, and spend ceilings.

## ENG-API-02 — Performance baselines and safe optimization

**Tools:** [k6](https://grafana.com/docs/k6/latest/using-k6/thresholds/) for the approved staging baseline and eventual regression thresholds. Review [PostgreSQL query plans](https://www.postgresql.org/docs/current/using-explain.html) and `pg_stat_statements` where permitted for query diagnosis. Reuse Vitest and HTTP integration tests for authorization and business correctness.

- Establish the first staging baseline on isolated, representative data: list releases, open the reader, load page media, and submit concurrent uploads. Record data size, test concurrency, environment, latency percentiles, error rate, and saturation by workflow. Extend to QA/publication, search, and queues as those paths become available. Run no load suite against live customer workspaces.
- Bound upload and processing concurrency by the owning team. Verify that a saturated team does not prevent another team from reading or submitting work. Excess work needs an explicit waiting or retryable outcome; files already accepted are preserved and only unfinished work needs to resume. The admission mechanism and numerical limits follow workload evidence.
- Use evidence to select optimizations: query shape and indexes, pagination, pressure on storage and database connections, and media or cache policy. Measure the same workload before and after. Apply authorization before pagination and counting, and prove that caching or a query change does not preserve expired grants or serve blocked content.
- Adopt regression thresholds only after representative workloads and budgets are approved. Keep a small API smoke run in CI; run sustained workloads only in the designated environment with explicit limits.

**Acceptance:** Produce the four-workflow baseline and a repeatable comparison for at least one measured bottleneck. Exercise two teams under concurrent load, including a limit outcome and resumed work without loss or duplication. Verify status/error semantics and authorization isolation. Identify who owns each budget and how the test outcome is recorded before restricting merges based on it.

## ENG-API-03 — Security controls and CI checks

**Proposed tools:** [CodeQL](https://docs.github.com/en/code-security/concepts/code-scanning/codeql/codeql-code-scanning) for static TypeScript analysis, [Dependabot](https://docs.github.com/en/code-security/dependabot) for dependency alerts and updates, and [Trivy](https://trivy.dev/docs/latest/target/container_image/) for built container images. Prefer GitHub secret scanning and push protection where available; use a single CI secret scanner if the native feature does not cover the required paths. Use existing Zod validation, [CASL v7](../../adr/ADR-011-casl-authorization.md), Vitest and HTTP integration tests for application controls.

- Block pull requests on detected secrets, failed authorization tests, and new confirmed high- or critical-severity security findings. Track pre-existing findings with an owner and remediation deadline. Any temporary exception requires a reason and expiry. This PR policy does not waive the [release security gate](../../prd.md#quality-gates-release). Do not publish credential values in findings or build evidence.
- Plan Fastify-compatible security headers, request size limits, throttling for authentication/report/upload routes, session and 2FA recovery, signature/identity checks for provider events, private media revocation, and safe file validation. Confirm the trusted rate-limit mechanism before running multiple API instances. Runtime authorization and value-level input validation remain required independently of scanners.
- Use least-privilege roles and managed secrets on AWS. Prefer GitHub Actions OIDC for deployment where applicable so CI does not need permanent AWS access credentials. Include scan, restore, and known-failure checks before exposing the affected service.

**Acceptance:** CI reports static, dependency, image, and secret checks without exposing sensitive values. Verify the three approved failure categories block a test pull request, and that tracked pre-existing findings remain visible with owner and deadline. API tests prove scope and field enforcement, immediate denial after membership revocation, and safe rejection of invalid input on fixtures. Confirm scanner configuration, severity triage, ownership, and alert routing before enabling required checks.

## ENG-API-04 — OpenAPI compatibility and Scalar

**Decision:** Use `/api` without a version number for the new HTTP routes, for example `/api/auth/login`. Move the generated document and Scalar reference to `/api/openapi.json` and `/api/docs`, respectively. Scalar must continue to read the same generated document checked in CI. During the transition, the current `/v1/openapi.json` and `/v1/docs` describe the legacy contract. Follow [ADR-007](../../adr/ADR-007-shared-http-contracts.md) and retain meaningful OpenAPI version metadata independently of the route prefix.

**Contract:** Block backward-incompatible changes, such as removing a supported response field or making an optional request field required, unless there is an explicitly approved version or migration plan. Retain `/v1` while a supported consumer still relies on it, then retire it after the verified move to `/api`. Before removal, verify the Web, integration, and CI clients, including refresh-cookie issuance and clearing, health checks, and Scalar's OpenAPI source. Keep the reader's stable public URL separate from API routing.

Keep the baseline reproducible and reviewable; do not approve an intentional break by silently replacing it. Generate artifacts in CI or a test environment; do not make CI depend on querying production or on the Scalar UI.

**Acceptance:** A compatible addition passes. A removed response field and a newly required input fail without an approved migration. Check that Scalar at `/api/docs` references the exact generated document tested by CI. Rehearse login, refresh, and logout through the new prefix, verify that no supported flow still requires `/v1`, and record the cutover before retiring it. Select the checker, supported baseline, and exception workflow during implementation review.

## ENG-API-05 — Durable event delivery and audited replay

**Decision:** Persist the business change and the pending event in the same database transaction for operations that must notify downstream consumers. Start with publication and its notification. The current [publication service](../../../apps/api/src/domains/production/application/services/pilot-publication.service.ts) invokes the event publisher after creating the publication; the new contract must survive interruption at that seam.

**Contract:** A successful commit records the publication and its delivery intent together. Deliver the recorded event separately; retries keep the same event identity and deduplicate each consumer's side effects. A failed notification does not revert publication or repeat it. Record attempts and expose failed delivery for an authorized operator to inspect and replay; record who replayed it, the reason, and the result without exposing private event payloads.

**Acceptance:** Simulate interruption after commit but before delivery and verify the pending notice is eventually sent once as an observable outcome. A rolled-back publication leaves no deliverable notice. Repeated, delayed, and manually replayed delivery cannot create another publication or duplicate notification. Publish delivery backlog and failure evidence through the approved observability stack. The worker/broker, retry limits, and retention remain open.

## ENG-API-06 — Safe migrations and access-aware recovery

**Decision:** Use compatible transitions while supported consumers are active. Rehearse data changes in staging, verify identifiers, reader links, and access on the migrated records, and remove legacy structures only after the dependent callers have moved. This applies to canonical chapter and part identity changes, including distinct `1.1` and `1.10` records.

**Recovery contract:** Restore PostgreSQL and media to a compatible point. Reconcile active blocks and revoked access grants against verified evidence before reopening affected releases. If the recovered database predates a block or revocation, reapply the decision before granting access. Keep affected resources unavailable when current access cannot be verified. Search, cache, and issued media references must follow the reconciled state.

**Acceptance:** Rehearse migration and recovery in staging using sanitized data. Confirm that a migrated release preserves its identity and reader URL, and a restore predating a block and a membership revocation does not reopen access through the API or media. Record the measured recovery point and time against the PRD targets. Confirm authoritative recovery sources, rollback or forward-fix procedures, and ownership before broad external access.

## ENG-API-07 — Progressive deployment and operational pauses

**Promotion:** Build one traceable artifact and verify it in staging before promoting it. Automate production promotion for compatible, low-risk changes that pass CI and staging. Require explicit human approval for changes to authorization, private media, billing, or destructive migrations. The approval record includes the affected staging flows and the verified recovery plan, including persisted state and external effects where relevant. Stop a progressive rollout when a health or workflow check fails.

**Operational pause:** An authorized operator can pause and resume the affected capability without redeploying. Enforce the pause in the API and where queued work starts; preserve completed effects and keep pending work identifiable for review. Where work was already in progress when paused, record its outcome and reconcile any external effects before retrying. Record the operator, scope, reason, and time of changes. Authorization, content blocks, and eligible existing reading continue to apply throughout the pause. Before resuming pending work, recheck current policy and deliver it without repeating completed effects under [ENG-API-05](#eng-api-05--durable-event-delivery-and-audited-replay).

**Acceptance:** In staging, rehearse automatic promotion of the tested low-risk artifact, a sensitive change held for approval, and a failed rollout check stopping promotion. Pause publication with pending work: new publications cannot start, eligible published chapters still load, and blocked chapters and media remain inaccessible. Verify an authorized and audited resume rechecks pending work and does not duplicate publication or notification. Choose the flag mechanism and release approval workflow during implementation review.

## ENG-API-08 — Cost alerts and admission limits

**Spend alerts:** Track storage, image delivery egress, and observability separately, with an accountable owner and alert threshold for each. Use measured workload and spend to set thresholds. A spend alert calls for operator review; it is not a synchronous control on the reader.

**Admission limits:** Apply explicit limits before accepting new variable-cost work, such as AI jobs when that capability is enabled. Keep expected usage reservations and confirmed consumption consistent across retries and concurrent requests. Return a clear limit outcome without automatic overage charges. Preserve accepted uploads and existing work, and keep otherwise eligible published reading available. Reuse the measured workload from [ENG-API-02](#eng-api-02--performance-baselines-and-safe-optimization) where applicable. Numerical limits and billing alert configuration remain open.

**Acceptance:** Trigger a test alert for each cost category and confirm routing to its owner. Exercise simultaneous submissions and a retry at a configured test limit with provider test mode or a simulated provider. Confirm no excess work starts, no automatic charge occurs, and accepted files and eligible reader pages remain available.
