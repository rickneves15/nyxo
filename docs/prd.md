# NYXO — Product Requirements Document

**Status:** Active product baseline for the reconstruction. The pilot scope is approved; implementation specifications and public V1 scope are still being refined.
**Last updated:** 2026-12-04

## Contents

- [Vision and problem](#vision-and-problem)
- [Audience and release boundaries](#audience-and-release-boundaries)
- [Solo pilot scope](#solo-pilot-scope)
- [Pilot business rules](#pilot-business-rules)
- [Experience and quality](#experience-and-quality)
- [Success criteria and validation](#success-criteria-and-validation)
- [Public V1 and later](#public-v1-and-later)
- [Open decisions](#open-decisions)
- [Supporting documents](#supporting-documents)

## Vision and problem

NYXO helps scanlation teams take a manga chapter from production through quality review, publication, and reading. Teams currently coordinate work across chat, shared drives, and spreadsheets. When tasks, file versions, and review decisions are scattered, it is hard to tell who owns the next step, which asset is current, or why work was sent back.

NYXO gives each production step an owner, a deadline, an asset record, and a traceable outcome. Its distinguishing workflow connects task assignment, asset handling, QA, publication, and reading around the same release. The pilot tests whether this workflow works end to end for one operator. It does not establish that real teams will adopt it or that readers will discover and return to it.

**Product principles**

- **Production first.** Make ownership, progress, and review visible before expanding public discovery.
- **Quality before publication.** A release must pass QA before readers can access it. Corrections go through review again.
- **Traceable corrections.** Keep the same release and reader URL when fixing a published release.
- **Explicit access.** Keep pilot publications private. Public distribution is a separate release decision.

Sources: [A1 — Audience and problem](https://github.com/rickneves15/nyxo/issues/2), [A2 — First delivery](https://github.com/rickneves15/nyxo/issues/3), and [A3 — Value proposition and non-goals](https://github.com/rickneves15/nyxo/issues/4).

## Audience and release boundaries

| Audience | Job to be done | When |
| --- | --- | --- |
| Scanlation team lead | Coordinate work and know what can move to review or publication. | Primary product audience. The solo pilot exercises the lead's workflow; team adoption still needs validation. |
| Scanlator or reviewer | Know what to work on, submit the right asset, and resolve QA feedback. | The solo operator plays both roles. Multi-user coordination is outside the pilot. |
| Reader | Open an available release and read it in the appropriate layout. | Private, single-release reading in the pilot; external readers enter with public V1. |
| Publisher or rights holder | Rights holders need a way to report unauthorized content. A commercial publisher partnership is a separate opportunity. | Public V1 policy and later partnership discussions. Publishers are outside the pilot audience. |

### Release boundaries

1. **Solo pilot:** Rick runs one private workspace using public-domain material. The goal is to prove the workflow and complete two releases.
2. **Team validation:** Real-team participation, selection criteria, and the gate for expanding beyond solo use remain open. The solo demo does not validate collaboration.
3. **Public V1:** Intended to introduce readers and the approved V1 content policy. Its complete capability list and launch criteria remain open.
4. **Later:** Reader Premium, Early Access, and marketplace or publisher revenue-sharing work are outside the pilot. The business model sets a direction for publisher discussions in V1 and revenue sharing in V2; it does not include those features in the pilot.

## Solo pilot scope

[B1](https://github.com/rickneves15/nyxo/issues/6) defines the delivery sequence; [C1](https://github.com/rickneves15/nyxo/issues/15) defines the corresponding operator journeys. The table describes verifiable outcomes. Endpoint designs, schemas, and detailed acceptance tests belong in the implementation specs.

| Slice | Journey | Required outcome |
| --- | --- | --- |
| S0 — Foundation | J1 — Setup and seed | Run the API and web foundations locally, with an API health check, baseline CI and quality checks, and database tooling. |
| S1 — Minimum identity | J1 — Setup and seed | The seeded operator can sign in, refresh the session, and reach protected surfaces. No public signup or OAuth. |
| S2 — Seeded catalog | J1 — Setup and seed | A seed script creates a `Serie` and its canonical `Chapter` records. No catalog administration UI is required. |
| S3 — Release and tasks | J2 — Release and tasks | Create a `ChapterRelease` under the fixed team, create and assign tasks, and advance through the fixed workflow. |
| S4 — Assets | J3 — Production and uploads | Upload and preview production assets; show progress and validation errors. The concrete upload contract belongs in the slice spec. |
| S5 — QA | J4 — QA review | Review pages, annotate them, and approve or reject. Rejection reopens work; approval enables publication. |
| S6 — Publishing | J5 — Private publication | Publish an approved release immediately. It becomes `live` and remains private. |
| S7 — Reading | J6 — Private reader | Open the operator's own published release and read it in the applicable layout. |
| S8 — Corrections | J7 — Correction | Submit a replacement asset for re-review and republish after approval while keeping the existing release ID and URL. |
| S9 — End-to-end validation | J8 — Two complete runs | Complete two releases from Draft to Published without a technical blocker. |

**Outside the pilot:** multi-team use and permission management, team invitations and onboarding, partnerships, configurable workflows, multi-user notifications, public discovery, synchronized reading history or a public library, switching between teams' releases, scheduling, webhooks, unpublishing and deletion workflows, reporting and takedowns, billing, advertising, and AI-assisted production.

## Pilot business rules

The approved pilot domain centers on `Serie`, `Chapter`, `ChapterRelease`, `WorkflowStage`, `Task`, `Asset`, and `Publication`. See [B3+B4](https://github.com/rickneves15/nyxo/issues/7) for the decision and the [domain model](domain-model.md) for the broader historical vocabulary and invariants. Its fuller status machines, roles, and permissions do not automatically enter the pilot.

| Area | Approved rule |
| --- | --- |
| Catalog and release | A `Chapter` represents the canonical chapter of a `Serie`; a `ChapterRelease` is a team's work on that chapter in one language. There is at most one release for each `(teamId, chapterId, language)`. |
| Workflow | Draft → Translation → Cleaning → Typesetting → QA → Approved → Published, in that order. The pilot workflow is fixed and QA is required. Keep the exact workflow stage distinguishable from the release's lifecycle status. |
| Tasks | Pilot task states are `todo`, `in_progress`, `done`, and `reopened`. Reopening is driven by QA rejection. The exact transition and affected task set must be explicit in the workflow spec. |
| Assets | Asset types are `raw`, `cleaned`, `redraw`, `translated_text`, `typeset`, and `final`. Approved image limits: JPG, PNG, or WebP; at most 50 MB; at least 800 px on the short side. How non-image translation assets are accepted is still unspecified. |
| QA and corrections | QA approves or rejects a release. A correction submits a replacement for review rather than silently changing a published asset; the `ChapterRelease` ID and reader URL stay the same. |
| Publication and access | The pilot supports immediate publication with `visibility=private` and `status=live`. Only the authorized operator can read the private release. |
| Reader layout | `Serie.readingLayout` is the default. `ChapterRelease.readingLayoutOverride`, when present, takes precedence. `isFullColor` is independent of layout and is defined by the `Serie`. |
| Pilot content | Use public-domain material only. Reporting, takedowns, and formal verification workflows are outside the solo pilot ([A5](https://github.com/rickneves15/nyxo/issues/5)). |

## Experience and quality

- **Production:** The operator must be able to tell which stage is active, which tasks are outstanding, whether an upload succeeded, and why a release was rejected or approved.
- **Reading:** The `/chapter/{chapterReleaseId}` experience supports manga pages (RTL), vertical long strip, and western pages (LTR). The J6 prototype tests layout, reading-position recovery, keyboard navigation, and touch. Local recovery is distinct from a synchronized reading history; its exact persistence rules still need specification.
- **Responsive and accessible:** Use the [approved design direction](https://github.com/rickneves15/nyxo/issues/16): dark-first with light mode, iris accent, Space Grotesk for display, system UI for body copy, and Lucide icons. The agreed accessibility target is WCAG 2.1 AA, with axe-core in CI and manual keyboard and screen-reader checks. This target is not a certification or a statement that the prototype passes.
- **Language:** English is the default for the interface. If a language selector is available, show interface text in the selected language. This does not require a language selector in the solo pilot.
- **Prototype sequence:** J6 private reader → J3 asset upload and preview → J4 QA and page annotations. Prototypes use demonstration data and remain separate from the production application.
- **Operational quality:** Authentication and private access, upload validation, and end-to-end verification are pilot requirements. Public V1 performance budgets, reliability targets, and service limits still need confirmation. The older PRD's numerical targets are available for comparison.

## Success criteria and validation

**Approved pilot exit:** Rick completes at least two releases from Draft to Published without a technical blocker, using public-domain material. The pilot must exercise the approved production, QA, publication, reading, and correction journeys. The two-release threshold measures technical viability.

**Candidate measures, with targets still open:** Draft-to-Published elapsed time, QA rejection rate, correction and rework effort, and points where the operator cannot continue unaided. Collecting these measures in the solo pilot does not validate demand, willingness to pay, or improvements for real teams.

**Evidence before broader release:** The current plan needs real-team workflow validation, a definition of which results justify public launch, and accessibility checks beyond the automated prototype run. The [Wayfinder map](https://github.com/rickneves15/nyxo/issues/1) tracks these open questions.

## Public V1 and later

### Commercial model

[A4](https://github.com/rickneves15/nyxo/issues/18) records a free pilot and a B2B workspace subscription direction using Stripe: **USD 29 per team per month for up to 10 members, plus USD 5 per additional member** in V1. Publisher conversations are planned for V1; a proposed publisher/platform split of **70/30** was recorded for V2. The issue also records a Brazilian entity proposal and possible US expansion. Pricing, demand, and the legal and tax assumptions still need validation before charging customers. Pilot billing is out of scope.

### Content policy

[A5 V1](https://github.com/rickneves15/nyxo/issues/19) records a dedicated V1 policy for content reports and rights-holder requests:

- Provide a rights-holder reporting channel. Readers can submit quality or inappropriate-content reports.
- Block at the `ChapterRelease` level and keep the `Serie` and `Chapter` metadata pages available.
- Provide a 48-hour correction window for quality or inappropriate-content reports, excluding copyright and the dedicated TIDA flow.
- Use a combined legal and community queue, with copyright and TIDA prioritized at 24 hours and other reports at 72 hours. Track account standing and category-specific expiry: 90 days by default, 180 for copyright/TIDA, and 30 for quality.
- The approved product direction includes a counter-notice workflow, restoration when applicable, invalidation of cached asset access, and a public transparency report every six months.

The ticket records an automatic-restoration proposal after 10 business days without legal action. Applicable jurisdictions, legal eligibility, notice and restoration deadlines, and the provider's actual ability to revoke issued asset URLs require verification before becoming operational requirements. This section supersedes the earlier plan to leave the V1 content policy entirely undecided. It does not define the scope of any general community moderation tools.

### Deferred or not yet confirmed

[A3](https://github.com/rickneves15/nyxo/issues/4) excludes partnerships, webhooks, scheduled publication, advanced notifications, and a visual workflow editor from V1. [A4](https://github.com/rickneves15/nyxo/issues/18) and [A5 V1](https://github.com/rickneves15/nyxo/issues/19) are later decisions about team subscriptions and content policy. Carry forward those specific decisions and reassess the rest of the old V1 feature list before writing specs. Reader monetization, native apps, AI, social features, and other historical roadmap items have no approved delivery commitment in this baseline.

## Open decisions

| Question | When it needs an answer |
| --- | --- |
| Which tasks reopen on rejection, and how do stage and lifecycle status change on rejection and correction? | Before S3/S5/S8 specs can set precise transitions. |
| What does a reader see while a correction is under review? How are the prior approved assets preserved? | Before specifying publication and corrections. |
| What should restore the reading position: page, scroll offset, or both? Is it independent per release and layout? | In J6 validation and before the S7 spec. |
| How are `translated_text` assets handled, and which asset types does the pilot need to exercise? | Before finalizing the S4 upload contract. |
| How are real teams recruited and evaluated, and which metrics determine public V1 readiness? | Before expanding beyond the solo pilot. |
| What remains in the public V1 backlog after the later subscription and content-policy decisions? | Before the public V1 roadmap and specs. |
| What rights-holder procedures, deadlines, and access-revocation guarantees are valid in the target jurisdictions and infrastructure? | Before formalizing the public content-policy spec. |
| Which legacy specs should be carried forward, adapted, or retired? | Before drafting each new slice spec. |

## Supporting documents

| Document | Use it for |
| --- | --- |
| [Project context](CONTEXT.md) | Current checkpoint, architecture decision links, and agent workflow. |
| [Wayfinder map](https://github.com/rickneves15/nyxo/issues/1) | Original decision records, rationale, and unresolved discovery work. |
| [Audit](discovery/audit.md) | Repository and spec inventory at the time of the audit. |
| [Reviewed pilot prototypes](CONTEXT.md#current-checkpoint) | J6 reader, J3 assets, and J4 QA evidence and open UX decisions. |
| [Implementation specs](specs/) | Current pilot slice specifications, including the approved S0 foundation and [S0-Shared](specs/s0-shared-kernel.md) (shared kernel with UUID v7). |
| [Glossary](glossary.md) and [domain model](domain-model.md) | Terminology and broader business rules, subject to the pilot boundaries above. |
| [Legacy PRD v6](archive/prd-v6.md) | Prior product, domain, and UX detail. Numbered PRD references in old specs and decision entries refer to this snapshot. |
| [Archive index](archive/README.md) | Previous API and web documents, with a guide to reuse by pilot slice. |
| [ADR-006](adr/ADR-006-uuid-v7.md) | UUID v7 generation for new entity identifiers. |

The [decisions log](decisions-log.md) preserves earlier rationale. Recent reconstruction approvals are linked from each section. See [ADR-005](adr/ADR-005-sdd-workflow.md) for spec-driven development; the [GitHub tracker conventions](agents/issue-tracker.md) govern current issue management.
