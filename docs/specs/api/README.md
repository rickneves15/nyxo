# NYXO API Delivery

The [PRD](../../prd.md) owns product behavior and rollout gates. These documents own API implementation planning and acceptance. They follow [ADR-005](../../adr/ADR-005-sdd-workflow.md), [ADR-007](../../adr/ADR-007-shared-http-contracts.md), [ADR-008](../../adr/ADR-008-api-infrastructure-layout.md), and [ADR-010](../../adr/ADR-010-controller-pattern.md).

## Delivery order

- **API first:** implement domain behavior, persistence, authorization, HTTP contracts, asynchronous operations, and verification through the API. Shared HTTP contracts in `@nyxo/types` are part of API delivery.
- **Web implementation later:** the [Web specifications and issue queue](../web/README.md) are prepared separately. They consume approved API contracts. Existing Web callers must remain compatible until their own migration is explicitly scheduled.
- **M1:** operator acceptance is deferred. It does not block API specifications or internal API implementation. It still gates external invitations under the PRD.

## API packages

| Milestone | Review material | Work to open or implement |
|---|---|---|
| M2 — Team access | [Initial implementation specs](m2-team-access.md) | Approve resource scoping first. Account enrollment and privileged authentication can advance independently. Then deliver admissions, revocation, protected media, and API acceptance. |
| M2 — Production and collaboration | [Remaining M2 API packages](m2-production-and-collaboration.md) | Sequence catalog, workflows, QA, publication, co-production, and account/team lifecycle. Resolve the named contract decisions before starting the affected package. |
| M3 — Trust and platform operations | [Later API milestones](m3-m8-delivery.md#m3--moderation-and-platform-operations) | Manual cases and enforcement, staff access, transparency data, and operational controls. |
| M4 — Public reading | [Later API milestones](m3-m8-delivery.md#m4--public-discovery-reading-and-library) | Public catalog, reader and language rules, library, following, and gated engagement. |
| M5 — Team subscriptions | [Later API milestones](m3-m8-delivery.md#m5--team-subscriptions) | Confirmed billing, seats, team entitlements, and recovery. |
| M6 — Reader Premium | [Later API milestones](m3-m8-delivery.md#m6--reader-premium-and-early-access) | Verified rights, reader entitlements, and access windows. |
| M7 — AI assistance | [Later API milestones](m3-m8-delivery.md#m7--ai-assistance) | Scoped provider access, quota, draft results, and review. |
| M8 — Integrations | [Later API milestones](m3-m8-delivery.md#m8--publisher-integrations-and-legal-automation) | Publisher relationships, notifications and webhooks, and separately authorized legal automation. |

An issue under review is not approved for implementation. Mark it ready only after its relevant contract, unresolved dependencies, and acceptance cases are approved. Public, commercial, and legal rollout decisions are separate from implementation approval.
