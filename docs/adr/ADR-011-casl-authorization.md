# ADR-011: Share authorization policies with CASL

- **Status:** Accepted
- **Date:** 2026-12-18

NYXO uses [CASL v7](https://casl.js.org/v7/en/) for role-based (RBAC), attribute-based (ABAC), relationship-based (ReBAC), and [field-level authorization](https://casl.js.org/v7/en/guide/restricting-fields/). Keep one policy definition in a shared workspace package, `@nyxo/authorization`, rather than duplicating role checks in API handlers and Web screens. Follow [ADR-009](ADR-009-no-barrel-pattern.md) for explicit subpath imports.

## Consequences

- **One source for rules.** The package owns the action and subject vocabulary, ability construction, and policy rules. It accepts plain authorization facts and has no dependency on NestJS, Next.js, Drizzle, sessions, or persistence. [ADR-007](ADR-007-shared-http-contracts.md) continues to govern HTTP contracts.
- **The API supplies trusted facts and enforces decisions.** Resolve roles, resource attributes, active memberships, assignments, partnerships, and exceptional grants from authoritative records. Check actions against the real resource; a check against only the subject type cannot authorize a condition-bound operation on a particular record. Apply authorization scope before pagination, counts, or aggregation. Validate any Drizzle query translation against the same ability rules and deny access when the scope cannot be enforced safely.
- **Field grants apply on the server.** Project response fields from the authenticated caller's grants and DTO allowlist. Reject unauthorized input fields before mutating data, including nested fields. Permission to edit a resource does not by itself permit changing its owner, publication state, or access grants.
- **The Web reuses the same policy instead of owning another role matrix.** Use the shared vocabulary and helpers with a safe, API-derived ability or capability projection to render allowed controls. Keep private relationships, evidence, and credentials off the client. Refresh the projection on context or access changes and handle denials from the API even when a control was previously available.
- **Authorization is separate from business invariants.** CASL decides who may attempt an action. Existing session validation, QA, entitlement, publication, retention, and other state rules still determine whether the operation can complete. Re-evaluate current authority on protected requests so a still-valid session does not preserve revoked access.
