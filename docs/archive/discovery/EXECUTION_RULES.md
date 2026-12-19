# NYXO — Reconstruction Execution Rules

## Work modes and approvals

- Use **Plan** for read-only investigation, discovery, research, and scoping.
- Use **Build** to record approved decisions, reorganize documentation, create authorized prototypes, or implement approved changes.
- Obtain explicit authorization before destructive changes. Preserve prior work and record when a historical decision is confirmed, replaced, or rejected.
- In a discovery or grilling session, ask one question at a time. Explain meaningful trade-offs and wait for the operator's answer before advancing to the next topic or phase.

## Decisions and issue tracking

Use [GitHub Issues](../agents/issue-tracker.md) and the [Wayfinder map](https://github.com/rickneves15/nyxo/issues/1). Record approved discovery decisions in the relevant issue, in the map, and in the corresponding project artifact. Use native GitHub sub-issues for hierarchy and dependencies for blockers when available.

| Skill | Purpose | Output |
| --- | --- | --- |
| `wayfinder` | Identify what needs investigation or a decision and in what order. | Discovery tickets: grilling, research, prototypes, and discovery tasks. |
| `to-spec` | Turn approved scope into a verifiable specification. | Reviewable spec with acceptance criteria. |
| `to-tickets` | Break approved specs into small pieces of delivery work. | Implementation tickets with dependencies and acceptance criteria. |
| `triage` | Assess issue readiness and next ownership. | Issues classified using the [triage labels](../agents/triage-labels.md). |

Published Wayfinder decisions and the files that record them should give another session enough context to continue without relying on chat history.

## Documentation and language

Follow the [project context](../CONTEXT.md#working-in-the-reconstruction) for document locations and the language convention. Use the [PRD](../product-baseline-before-consolidation.md) for product scope, the [glossary](../glossary.md) and [domain model](../domain-model.md) for domain terminology and behavior, [ADRs](../../adr/) for architecture decisions, and [specs](../specs/) for implementation requirements. Record prototype findings in `docs/discovery/`. Add decisions to the [append-only log](../decisions-log.md) without changing earlier entries.

Use English for project files and GitHub issue titles, descriptions, and comments. Use Brazilian Portuguese in chat with Rick. English is the default app language; use the selected language when the app provides a language switcher.

## Handoffs

Use `handoff` before a long session ends or when changing agents, tools, or repositories. Include a short status summary, open questions, next steps, and the files changed.

## Phase sequence

Read the [current checkpoint](../CONTEXT.md#current-checkpoint) for status. The sequence below describes the work, not whether a phase or artifact is complete.

| Phase | Deliverable |
| --- | --- |
| 00 — Environment setup | Working skills, agent conventions, and issue tracker. |
| 01 — Audit | Inventory of the existing documentation, product, and codebase. |
| 02 — Wayfinder map | Discovery questions, decisions, and dependencies. |
| 03 — Vision and purpose | Product vision, problem statement, principles, and non-goals. |
| 04 — Audience and value | Target users, jobs to be done, and value proposition. |
| 05 — Business model | Commercial direction, monetization, and success measures. |
| 06 — Product scope | Capability map and pilot or MVP boundaries. |
| 07 — Requirements | Behaviors, business rules, and acceptance criteria per capability. |
| 08 — Domain model | Glossary, domain rules, context map, and boundaries. |
| 09 — Brand | Brand brief and visual direction. |
| 10 — UX | Information architecture, journeys, and flows. |
| 11 — UI and prototypes | Research prototypes and later production interface specifications. |
| 12 — Design system | Tokens, components, and guidelines. |
| 13 — Existing architecture | Assessment and reuse recommendations. |
| 14 — Target architecture | Architecture overview, module map, and ADRs. |
| 15 — Data and contracts | Data model, API contracts, and event contracts. |
| 16 — Cross-cutting concerns | Security, infrastructure, operational, and test strategies. |
| 17 — Documentation organization | Current sources of truth and historical references. |
| 18 — Implementation specs | Reviewable specifications for the selected slices. |
| 19 — Roadmap and backlog | Approved milestones and implementation tickets. |
| 20 — Readiness review | Risks, blockers, and transition plan. |
| 21 — Implementation | Incremental delivery, tests, and code review. |
