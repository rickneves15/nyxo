# API specifications — M3 through M8

**Status:** Draft contract packages for backlog and dependency planning. Each package needs a reviewed route/event contract and acceptance cases before implementation. [M2](m2-team-access.md) is the first implementation queue. Dates, providers, prices, and legal approvals still follow the [PRD decision register](../../prd.md#open-decisions-and-evidence).

## M3 — Moderation and platform operations

**Requirements:** `FR-MOD-001`–`FR-MOD-006`, `FR-ADM-001`–`FR-ADM-004`, `LR-001`–`LR-005`, `NFR-SEC-005`. **Depends on:** scoped identity, publication state, and revocable delivery from M2.

| Package | API contract seam and acceptance |
|---|---|
| Intake, status, and case queue | Accept reports and restricted evidence, return a tracking reference, and give staff scoped triage/review operations. Public status exposes only authorized outcomes. Intake never changes access by itself. |
| Decisions, notices, and restoration | Store independently auditable blocks with exact release/chapter scope and future applicability. Support authorized action, review, counter-notice state, team communications, and separate standing. Expired correction requests return to review; lifting one block cannot override another. |
| Platform controls and transparency | Add scoped admin/health/audit projections, independently approved expiring private access, and redacted period/category aggregates. Prove required 2FA, no self-approval, and enforcement after database/media restore. |

**Open before approval:** case and evidence model, permission/elevation workflow, audit and retention policy, release scope propagation, and jurisdiction-specific operations. M8 automation is not a dependency for manual review.

## M4 — Public discovery, reading, and library

**Requirements:** `FR-PUB-001`–`FR-PUB-010`, `FR-READ-001`–`FR-READ-004`, `FR-NOTIF-005`. **Depends on:** M2 publication/catalog and M3 effective enforcement.

| Package | API contract seam and acceptance |
|---|---|
| Public catalog and discovery | Offer public works, eligible chapter lists, search and update queries. Keep private/unlisted releases out of discovery; public work metadata remains discoverable when all releases are blocked. Filtering chapters by language cannot hide a matching work title. |
| Reader access and next release | Return only the eligible approved page set and ordered next-part candidates. Verify unlisted direct links, no automatic gap skip, language continuity and explicit alternatives, and rechecks at scheduled publication. |
| Personal library, following, and engagement | Own per-user history preferences, read markers by canonical chapter/part, library entries, favorites, and shareable work lists. Deduplicate chapter notifications. Comments and reactions stay gated until reporting and audited moderation are ready. |

**Open before approval:** ranking/index selection, public projection freshness and access invalidation, continuation contracts, shared-list visibility, and engagement rules. Web gestures/layout are consumed separately, not implemented here.

## M5 — Team subscriptions

**Requirements:** `BR-001`, `FR-BILL-001`, `FR-BILL-002`, `FR-BILL-004`, `NFR-REL-006`. **Depends on:** validated M2 team workflow and confirmed commercial readiness before charging.

| Package | API contract seam and acceptance |
|---|---|
| Billing ownership and checkout | Scoped billing-admin plan and invoice operations, proposed seat cost/effective date and approved checkout. Browser return is not paid confirmation. A repeated provider event cannot create a duplicate invoice, charge, or entitlement. |
| Seats and entitlement lifecycle | Reserve capacity for eligible membership activation; no paid seat is created from an invite alone. Confirm mid-term increases and renewal-effective reductions. Verify simultaneous last-seat acceptance. |
| Suspension and recovery | Apply grace, read-only production, paid-term cancellation, and recovery; preserve public releases and authorized export. Pending schedules pause and are rescheduled explicitly. |

**Open before approval:** billing provider/webhook reconciliation details, taxes/refunds, price and proration configuration, and integration with workspace/seat authority.

## M6 — Reader Premium and early access

**Requirements:** `BR-002`, `FR-BILL-003`, `FR-PUBLSH-002`. **Depends on:** M4 reader access and tested billing infrastructure; team subscription launch is not a prerequisite.

| Package | API contract seam and acceptance |
|---|---|
| Commercial eligibility | Authorized offer proposals and platform verification of explicit commercial rights. Early access includes a planned free-access date; exclusivity requires permission for that use. No ordinary free-release preclearance is introduced. |
| Reader entitlement and access window | Activate on confirmed payment, preserve the current paid term on cancellation or renewal failure, and separately verify release eligibility on each read and window transition. If access is blocked at early-access expiry, it does not become public. |

**Open before approval:** reader plans, commercial evidence and validity rules, access-window contracts, refund/support policy, and customer/plan reconciliation.

## M7 — AI assistance

**Requirements:** `FR-AI-001`–`FR-AI-004`, `NFR-REL-006`. **Depends on:** M2 work and asset authority and a qualified provider/data review before enabling.

| Package | API contract seam and acceptance |
|---|---|
| Settings and authorization | Team/work enablement and scoped input authorization. Default off; work override wins. Partnership permission to submit material and provider no-training terms are required. |
| Quota, jobs, and drafts | Reserve quota for pending requests, confirm usage once, release when provider confirms no use, and expose safe job status and drafts. Replays cannot bypass quota or apply text. Allow explicit human-reviewed application through normal production rules. |

**Open before approval:** provider, media/prompt retention, supported input/output, quota units and job reconciliation, and representative quality/cost evidence.

## M8 — Publisher, integrations, and legal automation

**Requirements:** `FR-PART-001`–`FR-PART-003`, `FR-ADM-003`, `FR-NOTIF-001`–`FR-NOTIF-005`, `LR-006`. **Depends on:** owning domains for each track; no unrelated milestone launch is required.

| Package | API contract seam and acceptance |
|---|---|
| Publishers and claims | Track organization, evidence, verification decision, and work relationships. A pending claim cannot become a public affiliation, grant workspace access, or confer commercial or enforcement authority. |
| Notifications and outbound subscriptions | Expose inbox/preferences and scoped team/global administration. Verify audience, minimal payload, blocked targets, and authenticated delivery/replay. Retries do not repeat product actions or send duplicate chapter alerts. |
| Legal automation | Per-action enable/pause controls and auditable evaluation limited to legally and technically approved rules. Missing evidence or conflicting outcomes go to manual review without lifting the effective decision. |

**Open before approval:** publisher verification/evidence retention, notification channel policies, permitted webhook events and transport, and qualified approval for legal actions. Manual M3 operation remains available independently.
