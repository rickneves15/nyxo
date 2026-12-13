# ADR-005: Spec-Driven Development (SDD) Workflow

**Status:** Accepted
**Date:** May 2026

> The spec-first decision remains in effect. For the current tracker and spec location, see [GitHub issue tracker conventions](../agents/issue-tracker.md). ClickUp and the repository paths below are historical.
> For the API directory layout that current specs should reference, see [ADR-008](ADR-008-api-infrastructure-layout.md).

## Context

As a solo developer working with AI assistance across long sessions, there is a risk of context loss, inconsistent terminology, and implementation drift from product decisions.

## Decision

Adopt **Spec-Driven Development (SDD)**: every ClickUp task must have a written spec (`specs/SPEC-{ID}.md`) before moving to "In Progress".

Kanban flow: **Backlog → Spec → Ready → In Progress → Review → Done**

Each spec follows a fixed template:
1. Context
2. Out of Scope
3. Scenarios (Given/When/Then, including error cases and edge cases)
4. Contract (endpoint/event, input/output, error codes)
5. Acceptance Criteria
6. Implementation Notes

## Rationale

- Specs force explicit decisions before code is written — reduces AI hallucination of requirements
- Specs are reviewable artifacts independent of code — easier to validate against `prd.md` and `domain-model.md`
- Given/When/Then scenarios double as the basis for test cases
- A spec backlog makes it visible which parts of the product are well-defined vs. still vague

## Consequences

- All 39+ existing ClickUp tasks require retroactive specs before any further coding
- Slower initial velocity — but reduces costly rework from misunderstood requirements
- Specs live in the repo (`api/specs/`, `web/specs/`), version-controlled alongside code
