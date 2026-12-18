# NYXO Web Delivery

**Status:** Planned now; implementation follows the API. Source of product behavior: the [PRD](../../prd.md). Source of UI scope: the [interface inventory](../../design/ui-interface-inventory.md).

**GitHub:** [Deferred Web roadmap #115](https://github.com/rickneves15/nyxo/issues/115).

**Engineering across milestones:** [Web observability, performance, and security](engineering-tooling.md) follows the API toolchain and reuses existing Web browser checks. Tracked in [#148](https://github.com/rickneves15/nyxo/issues/148).

Keep this implementation queue deferred while the API delivery track comes first. Each Web issue also requires its named [API package](../api/README.md) to be implemented and verified. Review the affected Figma designs and states before Web implementation. Web consumes the approved shared HTTP contracts; business authorization, version and billing rules, and media access are decided by the API.

Use the [shared CASL v7 policy](../../adr/ADR-011-casl-authorization.md) and an API-derived capability projection for controls, fields, and action affordances. Do not duplicate role checks in screens or infer that a visible button authorizes an API action. Refresh the projection after a scope or membership change and handle stale-action denials from the API.

| Milestone | Web specifications | API prerequisite |
|---|---|---|
| M1 | Existing internal Web flow; manual operator acceptance deferred | Existing API regression |
| [M2 #120](https://github.com/rickneves15/nyxo/issues/120) | [Account, team access, and production](m2-workspace-and-private-reader.md) | Respective contracts from M2-API-01–12 and isolated-team API evidence |
| [M3 #139](https://github.com/rickneves15/nyxo/issues/139) | [Moderation and platform operations](m3-m8-delivery.md#m3--moderation-and-platform-operations) | M3 API case, audit, and enforcement contracts |
| [M4 #141](https://github.com/rickneves15/nyxo/issues/141) | [Public discovery, reading, and library](m3-m8-delivery.md#m4--public-discovery-reading-and-library) | M4 public catalog, reader, and personalization contracts |
| [M5 #122](https://github.com/rickneves15/nyxo/issues/122) | [Team subscriptions](m3-m8-delivery.md#m5--team-subscriptions) | M5 scoped billing and entitlement contracts |
| [M6 #143](https://github.com/rickneves15/nyxo/issues/143) | [Reader Premium and early access](m3-m8-delivery.md#m6--reader-premium-and-early-access) | M6 eligibility and reader billing contracts |
| [M7 #138](https://github.com/rickneves15/nyxo/issues/138) | [AI assistance](m3-m8-delivery.md#m7--ai-assistance) | M7 permission, job, and quota contracts |
| [M8 #121](https://github.com/rickneves15/nyxo/issues/121) | [Publisher, integration, and automation operations](m3-m8-delivery.md#m8--publisher-integrations-and-legal-operations) | The relevant M8 API track |

For each approved Web item, test direct navigation, session loss, API failure, empty data, responsive behavior, keyboard/focus, and access-denied states where applicable. UI visibility does not replace server authorization. Keep the current internal Web flow usable until its migration is scheduled.
