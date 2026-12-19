# M2 API — Catalog, production, and collaboration

**Status:** Draft packages. **Scope:** API only. **Source:** [PRD: remaining M2 planning](../../prd.md#m2-remaining-planning-collaboration-catalog-and-restricted-production). Use the [team-access contract conventions](m2-team-access.md#common-contract) for scoped resources, error vocabulary, and compatibility.

## M2-API-08 — Canonical catalog and chapter identity

**Context and requirements:** `FR-CAT-001`–`FR-CAT-005`, `NFR-MAINT-002`. Depends on M2-API-01 and approved catalog identity and migration rules. Canonical identity separates chapter and part ordinals and excludes a release's translation language.

**Contract:** Add team-authorized registration and lookup for works, editions, chapters, and parts; submit shared metadata correction proposals; expose reviewed duplicate/merge operations to authorized catalog staff. Return canonical identity and ordering separate from display labels and release metadata. Reusing an exact canonical identity returns the existing record. A possible match is reviewable; it is not an automatic merge.

**Acceptance:** Two authorized teams concurrently register `1.10`; one canonical entry remains and both teams can create their own release. `1.1` and `1.10` stay distinct, and `1.10` follows `1.9`. Reconcile multilingual legacy rows without losing reader URLs, private visibility, or attached history. Same-team/language collisions require operator review. Cover failed/retried migration on a sanitized copy.

**Before approval:** Finalize edition identity, import sources, special labels, proposed routes, and reviewed mapping/recovery plan. Legacy catalog endpoints remain compatible during the transition.

## M2-API-09 — Configurable workflow, assets, and QA

**Context and requirements:** `FR-PROD-001`–`FR-PROD-005`, `FR-QA-001`–`FR-QA-004`. Depends on scoped grants, canonical catalog, and approved workflow and asset prerequisites.

**Contract:** Adapt existing workflow, release, task, asset, and QA operations to the owning team and chosen workflow revision. The release's ordered expected pages and asset prerequisites govern readiness. Identified upload retries preserve accepted files; replacing a slot is an explicit operation. A reviewer decision applies to a specific content version and enforces the team's independence rule.

**Acceptance:** A partial batch can retry only failed files, a conflicting submission does not overwrite, required pages prevent transition, and an updated team workflow does not mutate a release already in flight. A rejected page reopens affected work; ordering/count changes trigger review of the affected sequence. Cover already-approved content and a scoped partner reviewer when the partnership package becomes available.

**Before approval:** Define required stages and asset types, text artifact format, review-version linkage, upload and replacement contracts, and recovery when storage and metadata outcomes diverge.

## M2-API-10 — Restricted publication and stable corrections

**Context and requirements:** `FR-PUBLSH-001`–`FR-PUBLSH-004`, `FR-QA-004`. Depends on revocable private media and approved content versions.

**Contract:** Keep the release identity and current publication/read routes where compatible. Publishing requires current authority and QA for the intended version. Persist publication and its required notification event together, then deliver it under [ENG-API-05](engineering-tooling.md#eng-api-05--durable-event-delivery-and-audited-replay). Readers with restricted access receive only the live approved pages. Correction approval swaps the live version without changing the release link. Withdrawal, deletion, and blocking remain separate decisions; public and unlisted rollout is not part of this package.

**Acceptance:** A privately published release under a non-public `Serie` stays private. A pending or rejected correction never replaces live pages; approved replacement retains the URL. A failed publication or media operation does not partially expose new assets. Preserve the access checks when M3 supplies additional restrictions.

**Before approval:** Confirm atomic version transitions, unavailable-state responses, media consistency checks, and recovery from a partially completed operation.

## M2-API-11 — Partnerships, per-release credit, and team notices

**Context and requirements:** `FR-PART-004`–`FR-PART-006`, `FR-NOTIF-001`–`FR-NOTIF-003`. Depends on scoped production and QA authority.

**Contract:** The lead team proposes a work or chapter scope; invitees accept independently. An accepted partner only gains assigned production access, and explicitly delegated QA applies the lead team's rule. The lead team submits for QA and publishes. Per-release credit confirmation is separate from participation. In-app operational notices are scoped to eligible recipients.

**Acceptance:** One invitee accepts while another remains pending; an expansion does not grant early access; departure removes privileges without deleting submissions or confirmed public credit. A partner QA reviewer cannot publish or edit unrelated work. A notification retry must not duplicate an entry or leak another team's state.

**Before approval:** Decide invite, scope-expansion, and credit workflows and endpoints; determine valid roles for cross-team tasks and QA, and the minimum safe inbox payload.

## M2-API-12 — Personal data, team lifecycle, and authorized exports

**Context and requirements:** `FR-AUTH-001`, `FR-AUTH-005`, `FR-AUTH-006`, `FR-TEAM-004`, `FR-TEAM-006`. Depends on enrollment, active-team administration, and applicable retention/verification policy.

**Contract:** Provide verified account recovery, personal export and deletion requests, scoped team summaries/dashboard data, team export and closure operations. Account recovery must not bypass existing membership or privileged factor policy. Personal export cannot include private team files or another person's data. A team archive stops work and cancels unexecuted publication schedules while preserving already-public release identity.

**Acceptance:** A former member cannot retrieve a team export from an old session; an approved personal export includes only permitted personal data. If the last administrator requests deletion, transfer to an eligible successor or archive with an audit event. The scheduled work does not publish after closure, and earlier publications remain addressable under normal access rules.

**Before approval:** Finalize request/verification and export lifecycle, retention and legal holds, recovery transport, and scoped dashboard/export data.
