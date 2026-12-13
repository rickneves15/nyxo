# NYXO — Project Context
> Historical context from before the reconstruction. Its repository layout, providers, and ClickUp workflow describe the previous plan. Start with the [current project context](../CONTEXT.md).

---

## What is NYXO?

NYXO ("where scanlation happens") is a complete operating system for manga scanlation.
It unifies the entire content lifecycle: raw ingestion → collaborative production workflow → publishing → reading.

It is NOT a MangaDex clone. It is the production infrastructure teams have never had.

**Tagline:** Where scanlation happens.

---

## Language Convention

**All persisted project files must be written in English** — regardless of what language the conversation with any contributor or AI assistant is conducted in. This applies to everything in `docs/`, `api/docs/`, `web/docs/`, `api/specs/`, `web/specs/`, and `docs/decisions-log.md`, with no exceptions.

Rick (the project owner) works day-to-day in Brazilian Portuguese. Chat replies to him and ClickUp task descriptions may stay in Portuguese — but any file content committed to either repository must always be English.

---

## Repository Structure

```
nyxo/                          ← this repo (docs only)
├── docs/                      ← shared documentation
│   ├── CONTEXT.md             ← YOU ARE HERE
│   ├── prd.md                 ← Full product requirements
│   ├── domain-model.md        ← Entities, aggregates, invariants
│   ├── glossary.md            ← Official terminology
│   ├── decisions-log.md       ← Append-only log of cross-session decisions (read after CONTEXT.md)
│   └── adr/                   ← Architecture Decision Records
│
├── api/                       ← nyxo-api repo (NestJS)
│   ├── docs/
│   │   ├── prd-api.md         ← API endpoints, contracts, auth rules
│   │   └── spec-api.md        ← Technical architecture of the API
│   └── specs/                 ← SPEC-{ID}.md per feature (SDD)
│
└── web/                       ← nyxo-web repo (Next.js)
    ├── docs/
    │   ├── prd-web.md         ← Web UX flows, pages, states
    │   └── spec-web.md        ← Technical architecture of the frontend
    └── specs/                 ← SPEC-{ID}.md per feature (SDD)
```

---

## Infrastructure Stack (Final — No Open Decisions)

| Layer | Technology | Notes |
|-------|-----------|-------|
| API Framework | NestJS + FastifyAdapter | Fastify as HTTP adapter |
| Language | TypeScript 5.x strict | Both repos |
| ORM | Drizzle ORM | Drizzle Kit for migrations |
| Database | Neon (PostgreSQL serverless) | `@neondatabase/serverless` driver |
| Cache / Queues | Upstash (Redis serverless) | BullMQ with `rediss://` URL |
| File Storage | Cloudflare R2 | S3-compatible, zero egress |
| Email | Resend | Transactional only |
| Error Tracking | Sentry | API + Web, V1 from day one |
| Logging | Pino | Structured JSON in production |
| Realtime | NestJS WebSocket Gateway + Socket.io | V1 |
| Frontend | Next.js 15 App Router | |
| Styling | Tailwind CSS + Shadcn/ui | Dark mode primary |
| Linting / Formatting | Biome | Replaces ESLint + Prettier |
| Testing | Vitest | Unit + integration + e2e |
| API Deploy | Render | |
| Web Deploy | Vercel | |
| Package manager | pnpm | Both repos |

---

## Two Repositories — No Monorepo

```
nyxo-api/    ← NestJS standalone (port 3001)
nyxo-web/    ← Next.js standalone (port 3000)
```

- No shared packages between repos
- `nyxo-web` consumes `nyxo-api` exclusively via HTTP REST (`/v1/*`)
- Types duplicated manually or generated via OpenAPI

---

## Architecture Pattern (nyxo-api)

> Historical layout. [ADR-008](../adr/ADR-008-api-infrastructure-layout.md) defines the current API infrastructure and HTTP paths.

DDD + Clean Architecture. Every bounded context follows:

```
src/domains/<context>/
├── enterprise/     ← Entities, Value Objects, repo INTERFACES, domain events
│                     Pure TypeScript — zero framework dependencies
├── application/    ← Use cases, subscribers, DTOs
├── infra/          ← Drizzle repository IMPLEMENTATIONS
└── presentation/   ← NestJS controllers, NestJS module
```

**Critical:** Repository implementations (`drizzle-*.repository.ts`) live in `infra/`, NOT in `enterprise/`.
Controllers live in `presentation/controllers/`, NOT anywhere else.

References:
- https://github.com/rickneves15/forum-with-ddd
- https://github.com/rocketseat-education/05-nest-clean

---

## Bounded Contexts

| Context | Owns |
|---------|------|
| `identity` | User, Session, ScanlatorApplication |
| `catalog` | Serie, Chapter, SerieRelationship, CorrectionRequest |
| `production` | ChapterRelease, Task, Asset, WorkflowDefinition |
| `collaboration` | Team, TeamMembership, ProjectLeaderAssignment, SerieScopedRole, Partnership |
| `publishing` | Publication, WebhookConfig, WebhookDeliveryLog |
| `reading` | ReadingHistory, LibraryEntry, ContentReport |

---

## Critical Domain Rules (Never Break)

1. **`platform_admin` is the ONLY role that can set `Serie.isPublic = true`**
2. **One `ChapterRelease` per `(teamId, chapterId, language)`** — DB enforced unique constraint
3. **Corrections update the same release** — no new release created; triggers re-review cycle
4. **QA stage is mandatory** in every workflow — cannot be removed (platform invariant)
5. **Published assets are immutable** — replacement triggers re-review, not silent overwrite
6. **Partnership access is never retroactive** — only from `acceptedAt` timestamp forward
7. **Draft releases always excluded** from partner visibility
8. **`workflow_state_history` is append-only** — never UPDATE or DELETE
9. **Drizzle repos live in `infra/`** — not in `enterprise/` or `application/`
10. **All use cases return `Either<Error, Success>`** — no throwing from domain/application layers

---

## Key Terminology

| Term | Definition |
|------|-----------|
| **Serie** | Canonical representation of a manga series (e.g., "Naruto"). Platform-owned. |
| **Chapter** | Canonical numbered unit within a Serie. Platform-owned. |
| **ChapterRelease** | One team's work on one canonical chapter in one language. Team-owned. |
| **Scanlation** | The act of translating and producing a manga chapter. |
| **WorkflowDefinition** | Team-customizable sequence of production stages. |
| **Task** | Atomic unit of work assigned to a team member within a workflow stage. |
| **Asset** | File uploaded as part of production (raw, cleaned, typeset, final). |
| **Partnership** | Work-specific agreement between two teams granting read-only cross-team visibility. |
| **Publication** | Record created when a ChapterRelease is published. Has visibility state. |
| **QA stage** | Mandatory review stage — cannot be removed from any workflow. |

Full glossary: see `docs/glossary.md`

---

## Development Process (SDD — Spec-Driven Development)

**Every task requires a spec before entering In Progress.**

Kanban flow: **Backlog → Spec → Ready → In Progress → Review → Done**

Spec files:
- Location: `specs/SPEC-{ID}.md` in the relevant repo (api or web)
- Template: see `api/specs/SPEC-TEMPLATE.md` or `web/specs/SPEC-TEMPLATE.md`
- Linked in the ClickUp task description

Spec sections:
1. Context — why this feature exists
2. Out of Scope — explicit boundaries
3. Scenarios — happy path, error cases, edge cases (Given/When/Then)
4. Contract — endpoint/event, input/output, error codes
5. Acceptance Criteria — checklist
6. Implementation Notes — decisions already made

---

## Environment Variables

**nyxo-api** requires:
```
DATABASE_URL          ← Neon PostgreSQL connection string
REDIS_URL             ← Upstash Redis (starts with rediss://)
JWT_ACCESS_SECRET     ← min 32 chars
JWT_REFRESH_SECRET    ← min 32 chars
RESEND_API_KEY        ← starts with re_
RESEND_FROM_EMAIL
R2_ACCOUNT_ID / R2_ACCESS_KEY / R2_SECRET_KEY / R2_BUCKET_ASSETS / R2_PUBLIC_URL
SENTRY_DSN
GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / GOOGLE_REDIRECT_URI
APP_URL / API_URL
```

**nyxo-web** requires:
```
NEXT_PUBLIC_API_URL
NEXT_PUBLIC_APP_URL
NEXT_PUBLIC_SENTRY_DSN
NEXT_PUBLIC_SOCKET_URL
```

---

## ClickUp Project Management

- Space: NYXO
- Kanban: Backlog → Spec → Ready → In Progress → Review → Done
- All tasks linked to specs in `specs/SPEC-{ID}.md`
- Build sequence: Phase 0 (Foundation) → Phase 1 (Identity & Auth) → Phase 2 (Frontend Auth Flows) → Phase 3 (Catalog) → Phase 4 (Collaboration & Teams) → Phase 5 (Production Core) → Phase 6 (Publishing) → Phase 7 (Reader) → Phase 8 (Production Workspace — Frontend) → Phase 9 (Reader UI — Frontend)

---

## What NOT to Do

- Process images in the main API request — use BullMQ workers
- Place business logic in controllers — use cases only
- Couple bounded contexts directly — communicate via domain events
- Expose Drizzle models to frontend — use presenters/DTOs
- Use `console.log` anywhere — Pino logger only (Biome enforces this)
- Create a new ChapterRelease for corrections — update the existing one
- Skip the spec before coding — SDD is mandatory
