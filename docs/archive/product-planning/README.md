# NYXO — Final Version Engineering Documentation

**Status:** Archived planning draft
**Last updated:** 2026-12-17
**Scope:** Full NYXO product (single complete scope). No MVP/pilot/V2 scope split.

## Purpose

This folder is the engineering/product documentation baseline for the **complete NYXO product**. It consolidates requirements, feature scope, architecture, testing, infrastructure, security/compliance, and improvement planning. It is intended to guide implementation, QA, and Figma-driven UI execution.

This snapshot predates the consolidation into the [canonical product documentation](../../prd.md). Its proposals and coverage figures reflect the draft at that time.

## Source of truth and related artifacts

- Product/context baseline: `docs/CONTEXT.md`, `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Decisions: `docs/decisions-log.md`, `docs/adr/`
- UI design (Figma planning):
  - `docs/design/ui-design-foundations.md`
  - `docs/design/ui-interface-inventory.md` (Layer 1, 178 interfaces)
  - `docs/design/ui-interface-details-*.md` (Layer 2 details, 178/178 covered)
- Tracking: GitHub Issues in `rickneves15/nyxo` (when registered)

## Document map

| Document | Purpose |
|---|---|
| [`product-requirements.md`](./product-requirements.md) | Functional, non-functional, business, legal/operational requirements and business rules |
| [`feature-catalog.md`](./feature-catalog.md) | Complete feature catalog by domain/surface, including UI coverage and dependencies |
| [`architecture.md`](./architecture.md) | System architecture, module boundaries, integrations, key flows, technical decisions |
| [`domain-and-data.md`](./domain-and-data.md) | Domain model, entities, state machines, permissions model, data/audit concerns |
| [`testing-strategy.md`](./testing-strategy.md) | Test levels, quality gates, environments, acceptance/traceability strategy |
| [`infra-devops.md`](./infra-devops.md) | Environments, CI/CD, deployment, storage, observability, operations, backups |
| [`security-privacy-compliance.md`](./security-privacy-compliance.md) | AuthZ/AuthN, data protection, abuse prevention, legal/compliance controls |
| [`improvements-roadmap.md`](./improvements-roadmap.md) | Technical improvements, hardening, scalability, and post-implementation evolution backlog (within full scope) |
| [`traceability-matrix.md`](./traceability-matrix.md) | Requirement-to-feature/UI/test traceability baseline |

## Scope boundaries (final version)

### Included (product-complete scope)
- Public web experience (discovery, series/chapter, reader, public pages/legal/help)
- Auth/account/profile/preferences/security
- Reader features (history, following, library/lists/favorites, settings)
- Scanlator/team workspace (applications, invites, roles, series assignments)
- Catalog operations and metadata management
- Production workflow (releases, tasks, assets, uploads, versioning)
- QA/review/correction workflow
- Publishing/scheduling/visibility/access windows
- Partnerships/claims
- Moderation/trust & safety/legal ops (reports, DMCA/TIDA, standing, timers, transparency)
- Platform admin (users, teams, settings, flags, logs, integrations, jobs/health)
- Billing/monetization (team B2B + reader premium/early access)
- Notifications (in-app preferences/center; delivery channels planned)
- AI/OCR/translation assistance entry points (human-review required)

### Excluded as native implementation (for now)
- Native mobile apps (iOS/Android) as separate clients (web responsive is required)
- Offline-first mobile reading

## Planning assumptions

- **UI-first:** Figma design/specification happens before implementation.
- **Language:** product files/docs in English; default UI language English; UI supports PT-BR/EN (and future locales) when language selector is present.
- **Design reference:** MangaDex-inspired structure for home/discovery only (structural reference; no visual/copy/asset copying).
- **Policy/legal details:** some legal/tax/operational assumptions (billing/tax jurisdiction, DMCA/TIDA operational deadlines automation) require validation before production enforcement/charging.

## How to use this documentation

1. Start with `product-requirements.md` and `feature-catalog.md` for scope.
2. Use `ui-interface-inventory.md` + Layer 2 UI detail files to design Figma screens.
3. Use `architecture.md`, `domain-and-data.md`, and `security-privacy-compliance.md` for implementation design.
4. Use `testing-strategy.md` and `infra-devops.md` to define delivery/quality/ops.
5. Track execution in GitHub Issues and link back to these docs.
