# NYXO — Phase 01 Audit

> Read-only inventory of the NYXO repository from December 2026, during Phase 01 of the reconstruction.
> The paths below reflect the repository at the time of the audit. See the [archive index](../archive/README.md) for the relocated API and web documents.

---

## Executive summary

NYXO is a scanlation platform project covering production, publication, and reading. At the time of the audit, the repository contained PRDs, ADRs, specs, a domain model, a glossary, and a decisions log. It did not yet contain application code.

**Main findings:**
- 63 specs marked `Ready` had no corresponding implementation.
- Five accepted ADRs covered repository structure, Neon, Drizzle, the canonical domain model, and SDD. The repository plan moved from a monorepo to two repos and back to a monorepo.
- The domain model defined Serie, Chapter, ChapterRelease, WorkflowStage, Task, Asset, and Publication.
- Recent decisions covered pnpm workspaces, an AWS deployment for V1, rigorous DDD, and B2B SaaS.
- `nyxo-api` and `nyxo-web` both returned 404 on GitHub.

---

## 1. Document inventory

### Product documents under `docs/`

| File | Status | Description |
|---------|--------|-----------|
| `prd.md` | Active v6.0 | Product source of truth: vision, personas, MVP, roadmap, rules, metrics |
| `domain-model.md` | Active | Entities, aggregates, invariants, bounded contexts, state machines |
| `glossary.md` | Active | Official terminology (Serie, Chapter, ChapterRelease, etc.) |
| `decisions-log.md` | Active | Append-only record of 19 decisions across sessions |
| `CONTEXT.md` | Active | Agent context: stack, architecture, conventions |
| `adr/` | Five ADRs | 001 repository structure, 002 Neon, 003 Drizzle, 004 canonical model, 005 SDD |

### API documents

| File | Status | Description |
|---------|--------|-----------|
| `api/docs/prd-api.md` | Active | REST contracts, authentication, endpoints, error format, rate limiting |
| `api/specs/` | 43 specs | SPEC-03 through SPEC-51 with gaps, plus the template. All specs were marked `Ready`. |
| `api/docs/spec-api.md` | Missing | Referenced in the PRD and `.gitignore`; no file was found in the checkout or history. |

### Web documents

| File | Status | Description |
|---------|--------|-----------|
| `web/docs/prd-web.md` | Active | UX flows, pages, states, reader behavior, real-time updates, state management |
| `web/docs/spec-web.md` | Active | Technical architecture, testing, CI/CD, build sequence |
| `web/specs/` | 20 specs | SPEC-08, 27–30, 35, 39, 54–66, plus the template |

### Historical files (`archives/`)

- 10 tracked and 11 untracked Markdown files: ChatGPT, Claude, and Codex exports.
- Topics include early discussions, text wireframes, branding, architecture, a DDD roadmap, and NestJS refactoring.
- These are historical references. Approved decisions are recorded separately.

### Project configuration

| Item | Status |
|------|--------|
| `.gitignore` | Present; ignored `api/docs/spec-api.md` |
| `README.md` | Missing; an empty README existed in the initial commit |
| `AGENTS.md` | Missing |
| `CLAUDE.md` | Missing |
| `docs/agents/` | Present: issue tracker, triage labels, and domain notes |
| `.github/workflows/` | Missing |
| `package.json` / `pnpm-workspace.yaml` | Missing; monorepo setup had not started |

---

## 2. Source code and implementation

**No executable application code was present.**

- No `src/`, `apps/`, or `packages/` directories.
- No `package.json`, `tsconfig.json`, or `biome.json`.
- No tests, migrations, Dockerfiles, or Docker Compose configuration.
- No CI/CD workflows under `.github/workflows/`.
- GitHub Actions: 0 workflows, 0 releases, 0 deployments

References to existing code meant the examples embedded in Markdown specs.

---

## 3. External repositories

| Repository | Status | Evidence |
|-------------|--------|-----------|
| `rickneves15/nyxo-api` | Not found (404) | `gh repo view` |
| `rickneves15/nyxo-web` | Not found (404) | `gh repo view` |

ADR-001 originally called for two independent repositories. D3 later moved the plan to a monorepo in this repository.

---

## 4. Git history

| Commit | Date | Description |
|--------|------|-----------|
| `6825519` | 2026-05-12 | Initial commit (empty README) |
| `21518b3` | 2026-08-10 | `docs: snapshot before documentation restructure` — added the documentation present at audit time |

- Branch: `master` (only branch).
- Remote: `origin` → `rickneves15/nyxo` (private).
- Working tree: only untracked files in `archives/`.

---

## 5. Issue Tracker (GitHub Issues)

- Issues enabled; zero were open before reconstruction.
- Existing labels: `bug`, `documentation`, `duplicate`, `enhancement`, `good first issue`, `help wanted`, `invalid`, `question`, `wontfix`, `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`.
- Wayfinder labels added during reconstruction: `wayfinder:map`, `wayfinder:grilling`, `wayfinder:research`, `wayfinder:prototype`, `wayfinder:task`.

---

## Recorded architecture decisions (ADRs)

| ADR | Title | Status | Main decision |
|-----|--------|--------|-------------------|
| 001 | Two Repositories, No Monorepo | Accepted (historical) | Independent `nyxo-api` and `nyxo-web` repositories |
| 002 | Neon as Database Provider | Accepted | Neon serverless PostgreSQL |
| 003 | Drizzle ORM over Prisma | Accepted | Drizzle + Neon HTTP driver |
| 004 | Serie / ChapterRelease Domain Model | Accepted | Canonical Serie/Chapter/ChapterRelease model |
| 005 | Spec-Driven Development (SDD) | Accepted | Spec before implementation; Kanban: Backlog → Spec → Ready → In Progress → Review → Done |

> D3 superseded ADR-001 by adopting pnpm workspaces. D2 superseded ADR-002 and the Neon-specific parts of ADR-003 with AWS RDS and ElastiCache for V1.

---

## Domain model summary

### Core entities (7)

| Entity | Responsibility | Key invariants |
|----------|------------------|-------------------|
| **Serie** | Canonical manga series | Only `platform_admin` can set `isPublic`. |
| **Chapter** | Canonical chapter within Serie | Unique by `(serieId, number, language)`. |
| **ChapterRelease** | Team's work on one Chapter | Unique by `(teamId, chapterId, language)`; corrections preserve the ID. |
| **WorkflowStage** | Step in workflow definition | Hardcoded and linear: Draft → Translation → Cleaning → Typesetting → QA → Approved → Published. |
| **Task** | Atomic work unit | `todo`, `in_progress`, `done`, or `reopened`; only QA rejection reopens tasks. |
| **Asset** | Production file | Six types; MIME type, size, and dimension validation; unique per release, type, and page number. |
| **Publication** | Publication record | Visibility is `private` or `public`; status is `live`. The pilot supports only `private`. |

### Bounded Contexts (6)

| Context | Owns | Depends On |
|---------|------|------------|
| `identity` | User, Session, ScanlatorApplication | — |
| `catalog` | Serie, Chapter, SerieRelationship, SerieSuggestion, CorrectionRequest | identity |
| `production` | ChapterRelease, Task, Asset, WorkflowDefinition | catalog, identity, collaboration |
| `collaboration` | Team, TeamMembership, ProjectLeaderAssignment, SerieScopedRole, Partnership, TeamCreationRequest | identity, catalog |
| `publishing` | Publication, WebhookConfig, WebhookDeliveryLog | production, collaboration |
| `reading` | ReadingHistory, LibraryEntry, ContentReport | catalog, publishing |

---

## 6. Specs at the time of the audit

### API Specs (43 + TEMPLATE)

| Range | Area | Status | Notes |
|-------|------|--------|------------|
| SPEC-03–10 | Foundation (repositories, Biome, environment, CI/CD, bootstrap, core entities, logger, Drizzle) | Ready | Technical baseline |
| SPEC-11–15 | Schemas (identity, catalog, collaboration, production, publishing/reading) | Ready | Drizzle schemas |
| SPEC-16 | Storage Adapter | Ready | R2/S3 abstraction |
| SPEC-17–25 | Identity and auth (registration, login, JWT, refresh, OAuth, reset, sessions, guards, applications) | Ready | Full authentication |
| SPEC-26 | — | — | Numbering gap |
| SPEC-27–32 | Catalog (Serie/Chapter CRUD, metadata corrections) | Ready | Catalog admin |
| SPEC-33–34 | — | — | Numbering gaps |
| SPEC-35–37 | Collaboration (teams, invitations and roles, partnerships) | Ready | Teams |
| SPEC-38–44 | Production (workflow, tasks, assets, QA, corrections, WebSockets) | Ready | Core production |
| SPEC-45–47 | Publishing (publish, unpublish/delete/restore, webhooks) | Ready | Publishing |
| SPEC-48–51 | Reading (discovery, access, history/library, reporting) | Ready | Reader |

### Web Specs (20 + TEMPLATE)

| Spec | Area | Status |
|------|------|--------|
| SPEC-08 | Init nyxo-web | Ready |
| SPEC-27–30 | Auth pages (registration, login, verification, applications/sessions) | Ready |
| SPEC-35 | Catalog admin | Ready |
| SPEC-39 | Teams, members, and partnerships | Ready |
| SPEC-54 | SocketProvider | Ready |
| SPEC-55 | Dashboard | Ready |
| SPEC-56 | Tasks | Ready |
| SPEC-57 | Workflow Board | Ready |
| SPEC-58 | Release Workspace | Ready |
| SPEC-59 | Asset Grid | Ready |
| SPEC-60 | Publish | Ready |
| SPEC-61 | Browse + Serie Detail | Ready |
| SPEC-62 | Release Picker | Ready |
| SPEC-63 | Pages/Western Reader | Ready |
| SPEC-64 | Long Strip Reader | Ready |
| SPEC-65 | Switcher/Bars/Settings | Ready |
| SPEC-66 | Library | Ready |

### Numbering discrepancies

- **14 API specs** had a `SPEC-NN` heading that differed from the filename (for example, the file `SPEC-38` had the heading `SPEC-39`).
- Shared API/web IDs: `08`, `30`, `35`, and `39`.
- Decision 0016 recorded fixes to the text; filenames were still unchanged.

---

## 7. Documentation and implementation gaps

| Area | Documentation | Code | Status |
|------|--------------|--------|--------|
| Stack | NestJS, Next.js, Drizzle, Neon, and other choices | Absent | Unimplemented |
| Domain model | Seven entities and six bounded contexts | Absent | Unimplemented |
| Auth | Detailed specs for JWT, refresh cookie, and OAuth | Absent | Unimplemented |
| Catalog/production | Drizzle schemas, workflows, and specs | Absent | Unimplemented |
| Publishing/reading | Endpoints, algorithms, and specs | Absent | Unimplemented |
| Design system | Tokens, components, and a dark-first direction | Absent | Unimplemented |
| CI/CD | Defined in specs | Absent | Unimplemented |

---

## 8. Risks and gaps

### Technical risks
1. Implementation must start from scratch.
2. Specs have conflicting numbers and omit newer decisions.
3. The missing `spec-api.md` breaks an architecture reference.
4. The monorepo has no `apps/` or `packages/` directories yet.
5. CI/CD and quality gates are absent.

### Product risks
1. Personas and jobs to be done still need validation with real users.
2. The pilot uses public-domain works; V1 needs authorized content from publishers or teams.
3. Market demand for B2B SaaS at $29 per month is untested.
4. The legal and DMCA policy has not been tested in production.

### Specification gaps
1. Serie relationships appear in the PRD and have no dedicated spec.
2. The complete admin queue needs coverage for scanlator applications and team creation requests.
3. A visual workflow editor is a V1 non-goal; the workflow is hardcoded.
4. Push and email notifications have partial specs with no end-to-end flow.
5. The migration strategy is undocumented.

---

## 9. Reuse recommendations

### Reuse directly
- Domain model (entities, invariants, bounded contexts).
- Glossary.
- Hardcoded linear workflow with seven stages.
- SDD spec structure, scenarios, and contracts after resolving numbering.
- Design system tokens and components (Shadcn and custom).
- Architecture decisions on the monorepo, AWS, DDD, and CDK.

### Adapt
- API and web specs: migrate into the monorepo, resolve numbering, and apply decisions made since the specs were written.
- PRDs: the audit proposed consolidation in `docs/product/` and removal of superseded decisions.
- ADRs: revise 001, 002, and 003 as needed and capture newer decisions.

### Keep as historical references
- Archives: text wireframes, earlier branding, and initial discussions.
- Decisions log: rationale for earlier choices.

---

## 10. Topics for later phases

1. Spec migration: criteria for carrying a spec forward, retiring it, or recording a decision in an ADR.
2. Workflow editor: hardcoded in V1, with a possible visual editor in V2 or later.
3. Multi-team pilot: selection criteria, onboarding, and metrics.
4. Publisher partnerships: revenue split, licensing, and contracts.
5. Mobile app: PWA or native, and when.
6. AI, OCR, and translation: V3, data requirements, and architecture.
7. Reader monetization: freemium, early access, and subscriptions.
8. Internationalization: architecture and priority languages.

---

## 11. Conclusion

At audit time, NYXO had a substantial documentation baseline for implementation and no executable application code. The audit considered conceptual reconstruction (Phases 00–17) substantially complete, with decisions approved in the critical areas.

The audit proposed this sequence: Phase 11 prototypes → Phase 18 implementation specs → Phase 19 roadmap and tickets → Phase 21 implementation. See the [current checkpoint](../CONTEXT.md#current-checkpoint) for progress since the audit.

---

*The original audit combined three exploration agents with manual review and made no file changes.*
