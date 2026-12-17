# NYXO — Glossary
## nyxo/docs/glossary.md

> Official terminology. Use these terms consistently across code, docs, ClickUp, and conversations.
> If a term here conflicts with an older document, this glossary wins.

---

## Core Domain Terms

| Term | Definition |
|------|-----------|
| **Serie** | Canonical record of a manga series (e.g., "Naruto"). Created and owned by the platform. Only `platform_admin` can make it public. |
| **Chapter** | Canonical numbered unit within a Serie (e.g., Chapter 47 of Naruto). Platform-owned, language-specific metadata. |
| **ChapterRelease** | One team's complete work on one canonical Chapter, in one language. The core production entity. One per `(team, chapter, language)`. |
| **Scanlation** | The act of translating, editing, and producing a manga chapter for release. |
| **Raw** | Original untranslated source images of a chapter. |
| **Correction** | An update to assets/metadata of an already-published ChapterRelease. Does NOT create a new release — updates the existing one and triggers re-review. |
| **Reading Layout** | Pagination/orientation mode for a Serie or ChapterRelease: `pages` (RTL), `long_strip` (vertical scroll), `western` (LTR). Independent of color. |
| **Full Color** | Boolean flag on a Serie (`isFullColor`) indicating the source art is in color, not black-and-white. Orthogonal to Reading Layout — any layout can be full color. Not overridable per release. |
| **SerieRelationship** | Typed connection between two Series (continuation, sequel, prequel, spin_off, related). Admin-managed, AniList-inspired. |

---

## Workflow Terms

| Term | Definition |
|------|-----------|
| **WorkflowDefinition** | A named, ordered sequence of stages a ChapterRelease moves through. Customizable per team. |
| **WorkflowStage** | A single step in a WorkflowDefinition (e.g., "Translation", "Typesetting", "QA"). Has a required role. |
| **QA Stage** | The mandatory final review stage. Cannot be removed from any workflow — platform invariant. |
| **Task** | An atomic unit of work within a WorkflowStage, assigned to one or more team members. May have a page range. |
| **Asset** | A file uploaded as part of production. Typed: `raw`, `cleaned`, `redraw`, `translated_text`, `typeset`, `final`. |
| **Review Cycle** | The sequence `in_review → approved/rejected`. Triggered initially and again on every correction. |

---

## People & Roles

| Term | Definition |
|------|-----------|
| **Guest** | Unauthenticated visitor. Can read public content only. |
| **Reader** | Default account type on registration. Reading, library, history. |
| **Scanlator** | Approved user (via application) who can join teams and perform production work. |
| **Member** | Team membership level with no special permissions beyond production tasks. |
| **Project Leader** | Elevated role scoped to a specific Serie within a team. Implemented as a `ProjectLeaderAssignment`, not as a team-wide membership role. Can create releases, assign tasks, and advance workflow only for that Serie. |
| **Team Admin** | Highest team-level role. Manages members, workflows, partnerships, publishing. |
| **Serie-Scoped Role** | A production role (translator, cleaner, typesetter, qa, redrawer) assigned per `(user, team, serie)`. |
| **Platform Admin** | Full platform authority. Only role that can publish a Serie (`isPublic = true`). |
| **Community Moderator** | Delegated moderation scope. Cannot approve users, teams, or series. |

---

## Collaboration Terms

| Term | Definition |
|------|-----------|
| **Team** | A scanlation group. Owns ChapterReleases, WorkflowDefinitions, and memberships. |
| **Team Isolation** | Default state — teams cannot see each other's in-progress work. |
| **Partnership** | A Serie-specific agreement between two teams granting read-only cross-team visibility of in-progress (non-draft) releases, starting from `acceptedAt`. |

---

## Publishing & Reading Terms

| Term | Definition |
|------|-----------|
| **Publication** | Record created when a ChapterRelease is published. Tracks visibility and live status. |
| **Visibility** | `private` (team-only) or `public` (everyone). |
| **Reader URL** | `/chapter/{chapterReleaseId}` with optional `/{pageNumber}`. MangaDex-style. Never includes a version number. |
| **Release Switcher** | UI element in the reader allowing readers to switch between different teams' releases of the same chapter. |
| **Reading History** | Opt-in record of a user's progress through a Serie, keyed by canonical Chapter — reading one team's release of a chapter marks it read across every other team/language release of that same chapter. |
| **Library Entry** | A user's relationship to a Serie: an optional reading `status` (`reading`, `on_hold`, `plan_to_read`, `dropped`, `completed`, `re_reading`) plus an independent `isFavorite` flag. Renamed from `Bookmark` in decision 0012 — MangaDex-inspired. |

---

## Technical Terms

| Term | Definition |
|------|-----------|
| **UUID v7** | Time-ordered UUID (RFC 9562) generated by `UniqueEntityID.create()` for new entity identifiers. See [ADR-006](../adr/ADR-006-uuid-v7.md). |
| **Bounded Context** | A DDD module with its own ubiquitous language: `identity`, `catalog`, `production`, `collaboration`, `publishing`, `reading`. |
| **Enterprise Layer** | Pure domain code: entities, value objects, and domain events. Zero framework dependencies. |
| **Application Layer** | Use cases, repository interfaces, DTOs, and subscribers. Depends on the enterprise layer and shared core primitives. |
| **Infra Layer** | Framework composition and concrete adapters, including HTTP, Drizzle repositories, workers, and external integrations. |
| **Presentation** | The HTTP-facing role of infrastructure: maps HTTP requests and responses to application inputs and results. See [ADR-008](../adr/ADR-008-api-infrastructure-layout.md). |
| **Either** | Functional pattern (`Either<Error, Success>`) used by all use cases instead of throwing exceptions. |
| **Aggregate Root** | An entity that enforces invariants across itself and its owned entities (e.g., ChapterRelease owns Task and Asset). |
| **SDD** | Spec-Driven Development. Every task requires a written spec before implementation begins. |

---

## Abbreviations

| Abbreviation | Meaning |
|--------------|---------|
| VO | Value Object |
| DTO | Data Transfer Object |
| DDD | Domain-Driven Design |
| QA | Quality Assurance (workflow stage) |
| MAR | Monthly Active Readers |
| TTL | Time To Live |
| HMAC | Hash-based Message Authentication Code |
| CDN | Content Delivery Network |
| CLS | Cumulative Layout Shift (Core Web Vital) |
