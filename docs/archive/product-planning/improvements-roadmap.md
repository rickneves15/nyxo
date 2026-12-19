# NYXO — Improvements & Evolution Roadmap (Final Version)

**Status:** Draft
**Last updated:** 2026-12-17

## Purpose

Track architecture/product/operational improvements and evolution items for the full NYXO product. This is not an MVP/V2 split; it is an execution hardening and evolution backlog.

## How to use

- Prioritize items by risk, dependency, and user impact.
- Convert items into GitHub issues/specs when implementation is scheduled.
- Keep security/legal/compliance validations explicit before rollout.

## Improvement backlog

### Architecture / code quality
- Define permission matrix as code (policy layer) with tests for every sensitive resource action.
- Formalize domain state machines (release/task/publication/case/subscription) with transition guards.
- Add ADRs for search backend, queue/worker, real-time updates, AI provider abstraction.
- Establish API contract strategy (OpenAPI/typed contracts) and versioning rules.
- Create modular boundaries and ownership map per domain module.

### Product / UX
- Validate MangaDex-inspired home structure with usability testing and content hierarchy metrics.
- Add onboarding checklists for scanlators and team admins.
- Improve reader accessibility (screen reader labels, keyboard shortcuts help, contrast checks).
- Add empty-state guidance and recovery CTAs across workspace flows.
- Add bulk operations UX for moderation/admin/catalog where safe.

### Performance / scalability
- Define SLOs (availability, latency, error budgets) for public and workspace APIs.
- Add CDN/image optimization pipeline (responsive sizes, AVIF/WebP, cache policies).
- Add search indexing pipeline and relevance tuning.
- Add background job observability and dead-letter handling.
- Add load tests for release publish spikes and reader traffic bursts.

### Security / trust / compliance
- Complete legal validation for DMCA/TIDA timelines and counter-notice automation.
- Validate billing/tax/legal entity assumptions before charging.
- Add malware scanning and content safety pipeline for uploads.
- Add abuse detection/rate limits for reports, auth, and uploads.
- Perform threat modeling for auth, uploads, billing, and moderation flows.

### Data / analytics / observability
- Define canonical analytics taxonomy (events, funnels, dashboards).
- Add audit-log viewer filters/export with strict access controls.
- Add transparency report data pipeline and reproducible metric definitions.
- Add data retention/deletion jobs and verification.

### AI / OCR / translation
- Define provider-agnostic AI adapter and prompt/version logging.
- Add cost/usage quotas and per-team budgets.
- Add quality evaluation set for OCR/translation suggestions.
- Add explicit "human reviewed" markers where required by workflow policy.

### DevOps / operations
- Create staging parity checklist and production runbooks.
- Automate backup restore drills.
- Add feature-flag rollout playbooks and kill switches.
- Add incident severity matrix and on-call/escalation policy.

## Suggested implementation sequencing (technical)

1. **Foundations:** auth/RBAC, design system, catalog, storage, audit/logging.
2. **Core workflow:** releases/tasks/assets/QA/publish/reader.
3. **Operations:** moderation/admin/settings/notifications.
4. **Monetization:** billing/entitlements/paywalls.
5. **Assistive/scale features:** AI/OCR/translation, advanced search/ranking, automation.

## Exit criteria for “implementation-ready” planning

- All 178 UI interfaces designed in Figma with required states/variants.
- Permission matrix approved.
- State machines approved for release/publication/moderation/billing.
- Open legal/tax validations tracked with owners.
- Critical-path specs/issues created and linked to docs/UI IDs.
