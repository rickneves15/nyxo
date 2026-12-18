# Web specifications — M3 through M8

**Status:** Draft packages, prepared for backlog tracking. Implementation follows the corresponding [API milestones](../api/m3-m8-delivery.md) and approved designs. Product behavior and rollout gates remain in the [PRD](../../prd.md#delivery-milestones-and-operating-gates).

## M3 — Moderation and platform operations

**Depends on:** M3 API. **UI:** `MOD-001`–`MOD-010`, `ADM-001`–`ADM-012`, `PUB-027`–`PUB-030`.

- Show public reporting and reference tracking separately from authenticated case investigation. Staff see category, deadlines, review, evidence, case actions, and distinct standing outcomes only within granted scope.
- Before a block or restoration, present the exact affected publications and whether future releases are in scope. Show the surviving restriction when only one overlapping block is lifted. Keep public catalog metadata available.
- Validate independently approved private case access, privileged-factor challenges, expired access, audit, and aggregate public transparency. Operational panels distinguish service failures, pending work, and retryable actions.

## M4 — Public discovery, reading, and library

**Depends on:** M4 API. **UI:** `PUB-001`–`PUB-030`, `READ-001`–`READ-012`, `LIB-001`–`LIB-010`, and global search/system surfaces.

- Deliver discovery, eligible catalog and public policy/support pages, search, series and release access states, following, favorites, opt-in history, and lists. A public work can appear without any releases in selected languages.
- Verify RTL/LTR/vertical continuous reading, same-language fallback, explicit language changes, missing parts, and stable URLs. A direct link outside preferences works without changing the filter. Optional comments and reactions require report and moderation capabilities.
- Verify responsiveness, focus, keyboard/screen-reader and reader-media failure states. Use the approved product behavior where it differs from an older design brief.

## M5 — Team subscriptions

**Depends on:** M5 API. **UI:** team settings, team administration, and `BILL-001`–`BILL-006` / `BILL-010`.

- Scoped billing admins see plans, seats, cost and effective dates, invoices, checkout, cancellation and failure recovery. Never treat a successful browser return as confirmed payment.
- A pending seat purchase or invitation cannot silently grant access. Display grace and read-only state with billing/export actions still available. Do not suggest an existing public chapter disappeared because a team bill failed.

## M6 — Reader Premium and early access

**Depends on:** M6 API. **UI:** `BILL-001`, `BILL-007`–`BILL-010`, public pricing and reader availability.

- Distinguish paid early access with a planned free date from eligible Premium exclusivity. Show confirmed paid term, pending payment, cancellation, and renewal failure without promising release availability.
- Follow the API eligibility response when an access window closes, a block applies, or commercial authorization no longer permits access. Give eligible alternatives without automatically changing release or language.

## M7 — AI assistance

**Depends on:** M7 API. **UI:** `AI-001`–`AI-005` and relevant production assets and drafts.

- Present disabled/default, team/work settings, provider data disclosures, limited scope, quota, pending/failure states, and draft outputs. Limit functionality to the API's authorized capability.
- Verify a work-level opt-out and quota exhaustion; keep manual work available. Results are explicitly reviewed before acceptance and never applied silently.

## M8 — Publisher, integrations, and legal operations

**Depends on:** Each related M8 API track. **UI:** publisher-facing surfaces, platform/team integration settings, `NOTIF-001`–`NOTIF-005`, and authorized legal operations surfaces.

- Show pending publisher claims and verified public relationships as distinct. Do not suggest a claimant gains team access or publishing authority.
- Provide scoped team/global webhook settings, safe delivery history, replay and announcements, and the reader inbox. Show outcomes without exposing credentials or private payloads. Follow current language/authorization on target open.
- For approved legal automation, show authorized pause, review routing, and an audit trail; do not imply an ambiguous action has changed existing enforcement.
