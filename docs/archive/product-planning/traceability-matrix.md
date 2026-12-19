# NYXO — Traceability Matrix (Planning Baseline)

**Status:** Draft
**Last updated:** 2026-12-17

## Purpose

Map major requirements to feature domains, UI interfaces, and implementation/test focus.

## Matrix

| Requirement group | Feature/domain | UI IDs | Primary implementation areas | Test focus |
|---|---|---|---|---|
| FR-PUB-001..007 | Public discovery + legal/help pages | `PUB-001..PUB-030`, `GLOB-002..004`, `GLOB-010..016` | catalog/search/public pages/CMS/SEO | E2E discovery, SEO/render, accessibility, empty/error states |
| FR-AUTH-001..005 | Auth/account/security | `AUTH-001..AUTH-017`, `GLOB-009` | auth service, sessions, email, profile prefs | auth integration/E2E, session/security tests |
| FR-READ-001..004 | Library/following/history | `LIB-001..LIB-010`, `READ-001..READ-012` | reader/user data services | personalization E2E, privacy/authorization |
| FR-TEAM-001..004 | Scanlator/team workspace | `SCAN-001..SCAN-006`, `TEAM-001..TEAM-010` | teams/memberships/invites/RBAC | role-based integration tests, invite flows |
| FR-CAT-001..004 | Catalog operations | `CAT-001..CAT-010` | catalog/media/search indexing | CRUD integration, validation, duplicate/merge tests |
| FR-PROD-001..005 | Production workflow | `PROD-001..PROD-015`, `GLOB-017..018` | workflow/tasks/assets/uploads | workflow state tests, upload resilience |
| FR-QA-001..004 | QA/review/correction | `QA-001..QA-010` | QA annotations/decisions/versioning | rejection/reopen loops, audit trail |
| FR-PUBLSH-001..004 | Publishing/access | `PUBL-001..PUBL-008`, `PUB-010..011`, `READ-012` | publish scheduler/visibility/entitlements | access control, schedule jobs, unpublish/block |
| FR-PART-001..003 | Partnerships/claims | `PART-001..PART-006`, `PUB-021` | partnerships admin + claim linkage | admin workflows, claim routing |
| FR-MOD-001..006 | Moderation/legal ops | `MOD-001..MOD-010`, `PUB-009`, `PUB-026..028` | case management/SLA/actions/audit | permission/audit/SLA/timer tests |
| FR-ADM-001..004 | Platform admin | `ADM-001..ADM-012`, `GLOB-019..020` | admin services/settings/flags/logs | admin RBAC, audit logs, ops dashboards |
| FR-BILL-001..004 | Billing/monetization | `BILL-001..BILL-010`, `PUB-022` | Stripe integration/entitlements | webhook idempotency, billing E2E (test mode) |
| FR-NOTIF-001..004 | Notifications | `NOTIF-001..NOTIF-005`, `GLOB-005..007` | event bus/notification service | preference filtering, deep-link fallback |
| FR-AI-001..003 | AI/OCR/translation | `AI-001..AI-005` | AI orchestration/quotas/logging | human-review gate, failure/limit handling |
| NFR-UX/SEC/PERF/REL/MAINT | Cross-cutting | all | platform-wide | a11y, perf, security, observability, backups |

## UI coverage status

- Layer 1 inventory: complete (178 interfaces)
- Layer 2 detailing: complete (178/178)
- Figma design execution: pending (next phase)

## Next traceability step

Create implementation specs/issues per module and reference:
- requirement IDs (`FR/NFR/BR/LR`)
- UI IDs (`GLOB/PUB/.../AI`)
- test cases (unit/integration/E2E/a11y)
