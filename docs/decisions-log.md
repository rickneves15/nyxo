# NYXO — Decisions Log
## nyxo/docs/decisions-log.md

> Append-only log of decisions made during grilling/review sessions (any AI tool) that aren't significant enough for a full ADR (see `docs/adr/`) but still need a durable record so terminology and modeling decisions stay consistent across tools/sessions.
> Newest entries at the top. Each entry: what was asked, what was decided, which files were touched.

---

## 0018 — UUID v7 (time-ordered) for all entity identifiers; Shared Kernel spec

- **Date:** 2026-12-11
- **Resolved by:** Rick

**Question:** The codebase uses `uuid.v7()` in `UniqueEntityID.create()` (via `packages/types/src/value-objects/unique-entity-id.ts`), but the Drizzle schema used `.defaultRandom()` (v4), the legacy SPEC-08 documented v4, and no current docs specified the version. Is v7 the standard, and should it be documented?

**Decision:** Yes. UUID v7 (RFC 9562) is the standard for all entity identifiers.
- Created [ADR-006](adr/ADR-006-uuid-v7.md) documenting the decision and rationale.
- Updated the catalog schema to use `UniqueEntityID.create()` as its Drizzle runtime default. Catalog migration 0001 removes the PostgreSQL v4 defaults and preserves existing IDs.
- Added UUID v7 to the [glossary](glossary.md) and [domain model](domain-model.md).
- Created [S0-Shared](specs/s0-shared-kernel.md) for the shared kernel, superseding the UUID v4 guidance in legacy SPEC-08.
- Updated [S0 Foundation](specs/s0-foundation.md), [PRD](prd.md), and [CONTEXT](CONTEXT.md) with links to ADR-006 and S0-Shared.

**Files created/updated:**
- `docs/adr/ADR-006-uuid-v7.md` (new)
- `apps/api/src/infra/database/drizzle/schema/catalog.ts` (Drizzle UUID v7 defaults)
- `apps/api/drizzle/migrations/0001_drop_catalog_uuid_v4_defaults.sql` (removed PostgreSQL UUID v4 defaults)
- `docs/glossary.md` (added UUID v7 entry)
- `docs/domain-model.md` (added UUID v7 note)
- `docs/specs/s0-shared-kernel.md` (new)
- `docs/specs/s0-foundation.md` (added reference to S0-Shared and ADR-006)
- `docs/prd.md` (added ADR-006 to supporting documents)
- `docs/CONTEXT.md` (added ADR-006 and S0-Shared to architecture table)

**Status:** Applied.

---

## 0017 — Centralize project documentation under `docs/`

- **Date:** 2026-12-04
- **Resolved by:** Rick

**Decision:** Keep current specifications in `docs/specs/` and preserve the previous API and web documentation under `docs/archive/`. This supersedes the per-app spec location in [E1](https://github.com/rickneves15/nyxo/issues/17). The [archive index](archive/README.md) maps the old locations and identifies the reference material for each pilot slice. Moving an old spec does not make it current or approved.

---

## 0016 — Full English translation pass across all specs; SPEC numbering off-by-one bug found and fixed at the content level; Build Sequence sections reconciled in spec-api.md/spec-web.md

**Date:** 2026-07-30
**Session:** grill-with-docs (Claude), continuing from the `nyxo-handoff-spec-renumbering-and-english-pass.md` handoff (2026-07-11)
**Resolved by:** Rick

**Question:** Two carried-over items from the handoff: (1) confirm/finish the `SPEC-08` gap-closing renumbering, and (2) translate every `api/specs/`/`web/specs/` file (found entirely in Portuguese) to English per the project's language rule.

**Findings and resolution:**

1. **Renumbering (`SPEC-08` through `SPEC-37`) confirmed correctly applied** on disk — matches the handoff's `mv` script exactly.
2. **Found a new bug**: the 14 files from `prod-workflow-definition` through `read-content-reporting` (originally `SPEC-40`–`SPEC-53`) were shifted **two** positions instead of one, landing at `SPEC-38`–`SPEC-51` instead of the intended `SPEC-39`–`SPEC-52`. This created an unintended collision: `api/specs/SPEC-39` (prod-chapter-release-creation) shared a number with the pre-existing `web/specs/SPEC-39` (fe-equipe-membros-parcerias), which the original plan had deliberately avoided.
3. **Full English translation completed** across all 43 `api/specs/` files, all 20 `web/specs/` files, and `docs/decisions-log.md` entry 0014 (0013/0015 were already English, correcting the handoff's claim otherwise). `api/docs/`, `web/docs/`, and all 5 ADRs were already fully English.
4. **Content-level fix applied for the off-by-one bug**: rewrote the header number and every internal cross-reference in all 14 affected files, plus the 2 other `api/specs/` files (`SPEC-16`, `SPEC-31`) and 8 `web/specs/` files (`SPEC-54`, `57`, `59`, `60`, `62`, `63`, `65`, `66`) that pointed into that range — all now consistently reference the *intended* corrected numbers (`SPEC-39`–`SPEC-52`). **The actual file rename (`mv`) has not been run yet** — filesystem MCP's `move_file` times out reliably, so two `mv` scripts (this numbering fix + a separate batch renaming 14 files that still had Portuguese slugs, e.g. `iam-registro-reader` → `iam-register-reader`) were handed to Rick to run manually. Content is pre-corrected so the rename is now a pure `mv`, no further edits needed after.
5. **ClickUp**: `[11] DB-001`, `[13] DB-003`, `[14] DB-004`, `[15] DB-005`, `[16] DB-006` had their `SPEC-NN` file-path references corrected to match the current (corrected) numbering. Substance of these 5 tasks (already fixed in decision 0014) untouched — only the spec-path references. The remaining ~33 Build Sequence/module-list tasks were **not** audited this session — blocked by a `clickup_filter_tasks`/`clickup_search` tool permission gate ("No approval received") that individual `clickup_get_task`/`clickup_update_task` calls don't hit. Needs Rick to either approve that tool or supply task IDs directly next session.
6. **`api/docs/spec-api.md` §9 and `web/docs/spec-web.md` §11 (Build Sequence sections) reconciled**: these described a coarser roadmap than the actual SPEC files (e.g. Catalog listed 6 items, only 3 have spec files; several web items were consolidated into a single spec covering more ground). Per Rick's explicit choice, updated only the bracket numbers that have a genuine 1:1 spec match to the correct current `SPEC-NN`, and left a ⚠️ note (not a number) on every item with no dedicated spec file yet, rather than guessing at scope.

**Files updated:**
- All 43 `api/specs/` files, all 20 `web/specs/` files — translated to English; 14 have pre-corrected headers/cross-refs awaiting the pending `mv`
- `docs/decisions-log.md` entry 0014 — translated to English
- `api/docs/spec-api.md` §9, `web/docs/spec-web.md` §11 — Build Sequence sections reconciled against actual SPEC files
- ClickUp: `868jj87c6`, `868jj87d1`, `868jj87dg`, `868jj87dw`, `868jj87et` (DB-001/003/004/005/006) — spec-path references only

**Note for next session:**
- Confirm both pending `mv` scripts have been run (numbering fix + PT-slug renames), covering 14 + 14 files across `api/specs/` and `web/specs/`. No content edits needed after — already pre-corrected.
- Resume the ~33-task ClickUp Build Sequence audit once list/search access is restored (or Rick supplies task IDs).
- The ⚠️-flagged gaps in the reconciled Build Sequence sections (Serie suggestion flow, Serie relationships, full-text search endpoint, team workflow settings screen, admin relationships/users screens, etc.) are open scope questions, not bugs — decide whether they still need specs written or are out of scope.

**Status:** Partially applied — all content-level work done; the physical `mv` renames and the remaining ClickUp audit are still pending on Rick/tool access.

## 0015 — Review pass: `Bookmark` leftover in 2 files + stale ClickUp phase list in `CONTEXT.md` + stale pointer title

**Date:** 2026-07-09
**Session:** grill-with-docs (Claude), review requested by Rick after 0013/0014 (explicitly no implementation)
**Resolved by:** Rick

**Question:** Rick asked for a review of the session's work before moving to implementation. Re-verified the 10 ClickUp tasks from 0014 saved correctly (re-fetched `868jj87dw`/DB-005 in full — clean, no corruption), then cross-checked `domain-model.md`, `CONTEXT.md`, `glossary.md`, and `prd.md` against each other per the standing "always cross-check these on audits" rule. Found three small drifts, none from today's work:

1. `domain-model.md` §1 (Bounded Contexts table) still listed `Bookmark` as a Reading Context aggregate root — missed when decision 0012 renamed `Bookmark` → `LibraryEntry` (the rename was applied correctly in §7.2 and everywhere else in the file, just not in the §1 summary table).
2. `CONTEXT.md` Bounded Contexts table had the same `Bookmark` leftover.
3. `CONTEXT.md`'s one-line ClickUp build-sequence summary ("Phase 0 (Foundation) → Phase 1 (Identity) → Phase 2 (Catalog) → Phase 3 (Collaboration) → Phase 4 (Production) → Phase 5 (Publishing) → Phase 6 (Reader)") was never updated after decisions 0008 (which split Identity/Frontend-Auth into Phase 1/2, pushing Catalog→3, Collaboration→4) and 0009 (Production→5, Publishing→6, Reader→7), and didn't account for Phases 8–9 (Production Workspace FE, Reader UI FE) added later. Verified the real, current phase list directly against the ClickUp Build Sequence list rather than reconstructing from memory.
4. (Bonus, found while re-verifying ClickUp) Pointer `[52] READ-003`'s task **title** in Build Sequence still said "Reading history + bookmarks" even though its description had already been correctly rewritten in decision 0012 — title lagged behind description.

**Resolution:**
- `docs/domain-model.md` §1: `Bookmark` → `LibraryEntry`
- `docs/CONTEXT.md`: Bounded Contexts table `Bookmark` → `LibraryEntry`; build-sequence line rewritten to the verified current 10-phase list (0–9)
- ClickUp `[52]` pointer (`868k85fuj`) renamed to `[52] [READ-003] Reading history + library → Reading Module`

**Files updated:**
- `docs/domain-model.md` §1
- `docs/CONTEXT.md` — Bounded Contexts table, build-sequence line
- ClickUp `868k85fuj` — name only

**Status:** Applied. No code touched — documentation/ClickUp consistency only, per Rick's explicit "no implementation" instruction for this session.

## 0014 — ClickUp DB-003–006 and [11] DB-001 corrected to match the SPEC files

**Date:** 2026-07-09
**Session:** grill-with-docs (Claude), continuing from 0013
**Resolved by:** Rick

**Question:** Decision 0012 had deliberately left four ClickUp tasks (`[11] DB-001`, `[13] DB-003`, `[14] DB-004`, `[15] DB-005`, `[16] DB-006`) with outdated/pre-rename schemas as a pending item, using the SPEC files as the source of truth in the meantime. Rick asked to fix it now.

**Resolution — real tasks (Schema and Migrations list), rewritten to match the SPECs:**
- `[11] DB-001` (`868jj87c6`, SPEC-11): client switched from `drizzle-orm/node-postgres` + `pg.Pool` to `@neondatabase/serverless` + `drizzle-orm/neon-http`, per ADR-002. Added a note about a separate client (`neon-serverless`/WebSocket) for BullMQ workers.
- `[13] DB-003` (`868jj87d1`, SPEC-13): `works`/`workId` → `series`/`serieId`; `work_metadata_correction_requests` → `correction_requests` (CHECK serie_id OR chapter_id); added `serie_relationships`, `serie_relationship_suggestions`, `serie_suggestions`; added `readingLayout`, `isFullColor`, `isPublic` fields on `series`.
- `[14] DB-004` (`868jj87dg`, SPEC-14): `work_scoped_roles` → `serie_scoped_roles` (`serieId` instead of `workId`); `teamRoleEnum` loses `'project_leader'` (only `team_admin`/`member` remain); new `project_leader_assignments` table (unique per team+user+serie); `team_creation_requests` gains `motivation` (text, not null).
- `[15] DB-005` (`868jj87dw`, SPEC-15): **removed the entire `chapter_versions` table** — no v1/v2/v3 versioning, corrections reopen the same release; `chapters` (production) renamed to `chapter_releases`; `tasks`/`assets`/`qa_reviews` now reference `chapterReleaseId` directly; `workRoleEnum` → `serieRoleEnum`; added `reading_layout_override`.
- `[16] DB-006` (`868jj87et`, SPEC-16): `publications.chapterVersionId` → `chapterReleaseId`; **removed `bookmarks`**, replaced by `library_entries` (reading status + favorite, unique per user+serie — decision 0012); `content_reports.chapterId` → `chapterReleaseId`.

**Resolution — pointer tasks (Build Sequence list), rewritten alongside:**
- The 5 pointers (`[11]`, `[13]`, `[14]`, `[15]`, `[16]`) had markdown corrupted from the old import (literal `\n`, broken nested links — the same pattern as decision 0008) and outdated summaries pointing at the old terminology. All rewritten with clean markdown and a summary matching the real task.

**Files updated:** no local files — ClickUp only (10 tasks: 5 real + 5 pointers).

**Status:** Applied. The outdated ClickUp backlog (decisions 0012/0013) is now cleared.

## 0013 — Session close-out: 63-SPEC marathon verified, `[34]` Build Sequence pointer marked superseded

**Date:** 2026-07-09
**Session:** grill-with-docs (Claude), continuing from the marathon SPEC-writing session (2026-07-07/09, decisions 0010–0012)
**Resolved by:** Rick

**Question:** The prior session ended with two unverified/unfinished items due to a filesystem MCP timeout: (1) whether `web/specs/` actually contains all 20 expected FE spec files (writes were confirmed individually but the closing `list_directory` call never returned), and (2) the `[34]` pointer task in the Build Sequence list still showed its original pre-merge title/description, even though its linked "real" task (`868jjtceu`) had already been rewritten to `SUPERSEDED → ver [61] FE-READ-001`.

**Resolution:**
- Verified via `list_directory` on both `api/specs/` and `web/specs/`: all 63 real SPEC files are present and correctly split — 43 in `api/specs/` + 20 in `web/specs/` (`SPEC-08, 27–30, 35, 39, 54–66`). No files are missing.
- Found one leftover artifact from the same timeout: `api/specs/SPEC-08-init-nyxo-web.md` is a stub (a `move_file` that failed mid-session), containing only a comment pointing to the real file at `web/specs/SPEC-08-init-nyxo-web.md`. The real file exists correctly in `web/specs/`. The stub in `api/specs/` has no delete tool available via the filesystem MCP — needs manual `rm` by Rick when convenient.
- Updated ClickUp `[34]` pointer task (`868jjtcf8`, Build Sequence list) to match its linked real task: renamed to `[34] [FE-CAT-001] SUPERSEDED → ver [61] FE-READ-001` and description rewritten to point to the merge record and to `[61]`'s current spec, so the Build Sequence list no longer shows stale/duplicate work at a glance.

**Files updated:**
- ClickUp `[34]` pointer task (`868jjtcf8`) — name + description

**Note for next session:** delete the stray `api/specs/SPEC-08-init-nyxo-web.md` stub manually (filesystem MCP has no delete tool). The remaining backlog is unchanged from decision 0012's session: ClickUp `DB-003`–`DB-006` and `[11] DB-001` still carry stale pre-rename content (SPEC files are the source of truth in the meantime).

**Status:** Applied.

## 0012 — Reading Library redesigned MangaDex-style; `ReadingHistory` re-keyed to canonical Chapter

**Date:** 2026-07-05
**Session:** grill-with-docs (Claude)
**Resolved by:** Rick

**Question:** Cross-referencing `[52] READ-003` (created last session) against `domain-model.md` §7.1/§7.2 found a real contradiction: `READ-003` upserted `ReadingHistory`/`Bookmark` by `(userId, serieId)` and used `DELETE /bookmarks/:serieId`, while the domain model keyed both by `chapterReleaseId`. Neither was clearly "right" — this needed a product decision, not a mechanical fix. Rick's answer: model the Library after MangaDex's classic reading-status + follow API (`POST /manga/:id/status`, values `reading | on_hold | plan_to_read | dropped | completed | re_reading | null`), and make `ReadingHistory` count a chapter as read across **every** team/language release of that same canonical chapter — not just the specific release actually read. MangaDex (and other manga readers, e.g. Comick) are now the standing reference for future reading/library design questions on this project.

**Decision:**
- `Bookmark` renamed to **`LibraryEntry`**: unique `(userId, serieId)`, holds an optional `status` enum (`reading`/`on_hold`/`plan_to_read`/`dropped`/`completed`/`re_reading`/`null`) plus an independent `isFavorite` boolean. Row deleted once both are unset. Not the newer MangaDex CustomList system — out of scope for V1.
- `ReadingHistory` re-keyed to unique `(userId, chapterId)` where `chapterId` is the **canonical** `Catalog.Chapter`, not the release. Still stores `chapterReleaseId` (which specific release was last read) purely to resume at the exact spot. This is intentionally more aggressive than MangaDex's own per-release read markers.
- Added `GET /v1/series/:serieId/continue-reading` to derive "Start Reading" / "Continue Reading" from the highest-numbered read `Chapter` for a Serie.

**Files updated:**
- `docs/domain-model.md` §7.1 (ReadingHistory), §7.2 (LibraryEntry), §8 (added cross-context invariant #12)
- `docs/glossary.md` — Reading History redefined, Bookmark → Library Entry, Reader persona row
- `docs/prd.md` §3.1, §4.6, §6.1 — personas, reading experience scope, bounded contexts table
- `api/docs/prd-api.md` §8 — endpoints replaced (`/library`, `/favorite`, `/continue-reading`), request bodies added
- `web/docs/prd-web.md` §3.4 (reader bottom bar), §3.5 (`/library` page redesigned into Continue Reading / My Library / Favorites tabs)
- ClickUp `[52] READ-003` (task `868k85fu2`) — full rewrite to match

**Status:** Applied.

## 0011 — `[50] READ-001` referenced a non-existent `Serie.slug` field

**Date:** 2026-07-05
**Session:** grill-with-docs (Claude)
**Resolved by:** Rick

**Question:** While gathering context to write the Reader UI frontend tasks, cross-referencing `[50] READ-001` (created last session, decision 0009) against `domain-model.md` §3.1 and `spec-api.md` §5.2 (the `series` Drizzle table) showed `Serie` has no `slug` field — only `Team` does (`domain-model.md` §5.1). `READ-001`'s endpoint was written as `GET /v1/series/:serieSlug/chapter/:chapterNumber/releases`, which can't work against the actual schema. It also used `/chapter/` (singular), while the authoritative `prd-api.md` §8 already documented this same endpoint as `GET /v1/series/:serieId/chapters/:chapterNumber/releases` (plural, `:serieId`) — so `READ-001` had drifted from `prd-api.md` on two counts, not just one.

**Decision:** Correct `[50] READ-001` to match `prd-api.md` §8 exactly: `:serieId` (UUID), `/chapters/` (plural). Do **not** add a `slug` field to `Serie` — that's a valid future nicety (pretty reader URLs) but out of scope for a same-session mechanical fix; revisit as a V2 idea if wanted (pairs with `docs/prd.md` §5 Post-MVP Roadmap).

**Files updated:**
- ClickUp `[50] READ-001` (task `868k85ftn`) — endpoint path and acceptance criteria updated

**Status:** Applied.

## 0010 — `CONTEXT.md` and `glossary.md` missed by the `WorkScopedRole` → `SerieScopedRole` rename (decision 0008)

**Date:** 2026-07-04
**Session:** grill-with-docs (Claude)
**Resolved by:** Rick

**Question:** Decision 0008 renamed `WorkScopedRole` → `SerieScopedRole` "everywhere," but its files-updated list only covered `domain-model.md`, `prd.md`, `api/docs/spec-api.md`, `api/docs/prd-api.md`, and ClickUp. A re-audit at the start of this session found `CONTEXT.md` (Bounded Contexts table, `collaboration` row) and `glossary.md` (People & Roles, "Work-Scoped Role" entry) still using the pre-rename term. This is a higher-severity miss than a typical drift because `glossary.md` explicitly declares itself as the tiebreaker ("If a term here conflicts with an older document, this glossary wins") — leaving it stale risks a future session trusting it and reintroducing `WorkScopedRole`.

**Decision:** Mechanical rename, no semantic change: `WorkScopedRole` → `SerieScopedRole` in `CONTEXT.md`; "Work-Scoped Role" → "Serie-Scoped Role" in `glossary.md` (definition text unchanged).

**Files updated:**
- `docs/CONTEXT.md` — Bounded Contexts table, `collaboration` row
- `docs/glossary.md` — People & Roles table, entry renamed
- `web/docs/prd-web.md` §5.2 — "assign work-scoped roles per Serie" → "assign Serie-scoped roles per Serie" (found while reading web docs in full for the frontend-spec item later in this same session)
- `docs/prd.md` — broader re-audit found 8 more surviving instances across §3.1–§6.2 and §10.2 (personas, IAM/Collaboration scope bullets, bounded contexts diagram, permission matrix header + row) — all corrected to `serie-scoped`/`SerieScopedRole`

**Note for next session:** when a rename decision lists files updated, always check `CONTEXT.md` and `glossary.md` against that list explicitly — neither is a downstream consumer of the renamed term in the way `spec-api.md`/`prd-api.md` are, so they're easy to forget when a rename session is scoped around the API/domain-model surface.

**Status:** Applied.

## 0009 — ClickUp Build Sequence extended with Phase 5–7 (Production Core, Publishing, Reader) — backend only

**Date:** 2026-07-02
**Session:** grill-with-docs (Claude) + ClickUp task creation
**Resolved by:** Rick

**Question:** After the [22]–[39] terminology refactor (decision 0008) pushed Collaboration & Teams to Phase 4, the Build Sequence had no tasks yet for Production Core, Publishing, or Reader — the remaining V1 scope defined in `docs/prd.md` §4.3/§4.5/§4.6. Create them now?

**Decision:** Created 14 new backend tasks across 3 phases, following the established two-tier pattern (lightweight pointer in "Build Sequence" + full spec in the module list), numbered [40]–[53] to continue directly from [39]:

- **Phase 5 — Production Core** [40]–[46] (Production Module list): WorkflowDefinition CRUD, ChapterRelease creation, Task assignment/completion, Asset upload (R2 pre-signed URLs), QA review flow, Correction/re-review cycle, WebSocket events. Built directly on decisions 0001 (`currentWorkflowStageId`) and 0002 (`release:*` room/event naming).
- **Phase 6 — Publishing** [47]–[49] (Publishing Module list): Publish (immediate + scheduled via BullMQ), Unpublish/delete/restore (24h undo window), Webhook config + delivery worker (HMAC-SHA256, 3 retries exponential backoff).
- **Phase 7 — Reader** [50]–[53] (Reading Module list): Release discovery (grouped by language→team), Reader access algorithm (always-404 pattern, never 403), Reading history + bookmarks (opt-in), Content reporting.

Specs were written directly from the actual current `docs/prd.md` V1 scope (§4.5, §6.2, §9, §11.4, §12.1–§12.2) rather than assumption — notably catching that V1 Publishing is **`private`/`public` visibility only** (no early access/premium, deferred to V2/V3 per §5) and has **no CBZ/PDF export**, and that `Publication` is a distinct entity from `ChapterRelease` with its own `status: scheduled | live | unpublished | failed`.

Frontend tasks (Production Workspace, Reader UI) intentionally **not** created this session — deferred to a later session by Rick's choice.

**Files updated:**
- `api/docs/spec-api.md` §9 (Build Sequence outline renumbered: Phase 4–6 → Phase 5–7, tasks [35]–[48] → [40]–[53], to match the actual ClickUp task count after the [22]–[39] renumbering in decision 0008)
- ClickUp: 3 phase-separator tasks, 14 pointer tasks (Build Sequence), 14 real tasks (Production/Publishing/Reading Module lists)

**Note for next session:** since Collaboration & Teams now occupies Phase 4, any further phases (e.g. a future Moderation phase, if split out from Reader) should start at **Phase 8**.

**Status:** Applied (backend only).

## 0008 — `WorkScopedRole` renamed to `SerieScopedRole`; ClickUp Build Sequence [22]–[39] refactored to current terminology

**Date:** 2026-07-02
**Session:** grill-with-docs (Claude) + ClickUp refactor
**Resolved by:** Rick

**Question:** `WorkScopedRole` (`docs/domain-model.md` §5.4) still used "Work" despite the platform-wide `Work → Serie` rename — its fields were already correct (`serieId`), only the entity name lagged. Same drift found in ClickUp: tasks [31], [32], [34], [35], [37], [38], [39] (Build Sequence pointers and/or their linked "real" tasks in the module-specific lists) used pre-rename terms — "Work" instead of "Serie", "ChapterMetadata" instead of "Chapter" (canonical), "work-scoped role" instead of "serie-scoped role", and endpoint paths like `/v1/works`, `/works/:workId/chapters`, `/teams/:teamId/works/:workId/roles`.

**Decision:** Renamed `WorkScopedRole` → `SerieScopedRole` everywhere (entity, DB enum/table, use case, endpoint paths `/v1/teams/:id/work-scoped-roles` → `/v1/teams/:id/serie-scoped-roles`). Refactored all 18 ClickUp Build Sequence tasks [22]–[39] — both the lightweight pointer task and its linked "real" task with the full spec — to current ubiquitous language:
- `Work` → `Serie` / `Series` (titles, routes, Zod schemas, Drizzle-style pseudocode, acceptance criteria)
- `ChapterMetadata` → `Chapter` (canonical entity, per `domain-model.md` §3.2); production-side references corrected to `ChapterRelease` where the old spec conflated "canonical chapter" and "team's production chapter" under ambiguous names (e.g. task [32]'s deletion-guard query, task [38]'s partnership access-check middleware)
- `work-scoped role` → `serie-scoped role`, `WorkScopedRoles` → `SerieScopedRoles`
- Endpoint paths updated to match: `/v1/works` → `/v1/series`, `/works/:workId/chapters` → `/series/:serieId/chapters`, `/teams/:teamId/works/:workId/roles` → `/teams/:teamId/series/:serieId/roles`

Also fixed two unrelated bugs found while auditing the same tasks:
- **Corrupted markdown** in all 18 Build Sequence pointer descriptions (literal `\n` sequences and a broken nested-link structure from a prior export/import) — rewritten as clean markdown
- **Duplicate phase numbering** — both "IDENTITY & AUTH" and "FRONTEND AUTH FLOWS" separators were labeled "PHASE 1" — renumbered to Phase 1/2, pushing Catalog to Phase 3 and Collaboration & Teams to Phase 4. Future ClickUp phases (Production Core, Publishing, Reader) should now start at **Phase 5**, not Phase 4.

**Files updated:**
- `docs/domain-model.md` — §4.5 (`WorkflowStage.requiredRole` note), §5.4 (entity renamed)
- `docs/prd.md` — §6.1 (bounded context ownership table)
- `api/docs/spec-api.md` — project structure (entity file, use case folder), §5.4 schema (`serieScopedRoleEnum`), §9 Build Sequence outline
- `api/docs/prd-api.md` — §5.3 (Assets auth labels), §6.1 (serie-scoped-roles endpoints)
- ClickUp: 18 pointer tasks in "Build Sequence" list + 8 linked "real" tasks in module lists ([31], [32], [34], [35], [37], [38], [39] real tasks rewritten; [33], [36], [39]-pointer needed no terminology change beyond what's listed; task [36] real was already correct) + 3 phase-separator renames + 18 markdown corruption fixes

**Status:** Applied.

## 0007 — API vs Web testing strategy divergence: accepted as intentional, not a drift

**Date:** 2026-06-30
**Session:** grill-with-docs (Claude)
**Resolved by:** Rick

**Question:** `api/docs/spec-api.md` §7 targets 100% unit coverage + all repos integration-tested + all controllers e2e-tested (Vitest + Supertest). `web/docs/spec-web.md` §9 targets only unit + component tests for V1, with Playwright e2e explicitly deferred to V2. Flagged as an open drift point in earlier sessions — is this a gap to close or an accepted difference?

**Decision:** Accepted as-is, no file changes. The asymmetry reflects where business-rule risk actually lives: the API owns all domain invariants (uniqueness constraints, state machines, permission checks) and is the correctness-critical surface, justifying exhaustive coverage from day one. The frontend's correctness risk in V1 is comparatively low (mostly rendering + form validation, which mirrors API-side Zod schemas already tested there); full browser e2e adds significant setup cost for a solo developer without proportional risk reduction pre-launch. Revisit if V1 ships with recurring frontend regressions that unit/component tests aren't catching.

**Files updated:** None — documented for cross-session record only.

**Status:** Accepted, no action.

## 0006 — Added missing SerieSuggestion and TeamCreationRequest entities to domain model

**Date:** 2026-06-30
**Session:** grill-with-docs (Claude)
**Resolved by:** Rick

**Question:** `api/docs/prd-api.md` documents endpoints for `POST /v1/series/suggestions` and `POST /v1/team-requests`, and `web/docs/prd-web.md` §6.3 lists both "Serie suggestions" and "Team creation requests" as admin queue tabs — but `docs/domain-model.md` never defined `SerieSuggestion` or `TeamCreationRequest` as entities (only the sibling `SerieRelationshipSuggestion` and `ScanlatorApplication`/`CorrectionRequest` existed). Neither entity file existed in `api/docs/spec-api.md`'s project structure either, and neither endpoint had a documented request body.

**Decision:** Added both entities, placed by the same rule already used for `SerieRelationshipSuggestion` and `CorrectionRequest` (a suggestion/request lives in the bounded context whose aggregate it creates on approval):
- `SerieSuggestion` → Catalog Context (§3.6) — approval creates a `Serie` with `isPublic = true`
- `TeamCreationRequest` → Collaboration Context (§5.6) — approval creates a `Team` + `TeamMembership` (`team_admin`)

Also found and fixed while touching this: `prd.md` §6.1's bounded-context ownership table was missing `SerieRelationshipSuggestion` too (bonus gap, not just the two reported).

**Files updated:**
- `docs/domain-model.md` — §3.6 `SerieSuggestion`, §5.6 `TeamCreationRequest` (new entities, full field tables + invariants)
- `docs/prd.md` — §6.1 bounded-context ownership table (added `SerieSuggestion`, `SerieRelationshipSuggestion`, `TeamCreationRequest`)
- `api/docs/spec-api.md` — project structure: `serie-suggestion.entity.ts` + `approve-serie-suggestion/` use case (catalog); `team-creation-request.entity.ts` + `submit-team-creation-request/` + `approve-team-creation-request/` use cases (collaboration)
- `api/docs/prd-api.md` — §3.2 (team creation request body), §4.2 (serie suggestion body, placed near the relationship-suggestion body)

**Status:** Applied.

## 0005 — `readingType` split into `readingLayout` (3 values) + orthogonal `isFullColor` boolean

**Date:** 2026-06-30
**Session:** grill-with-docs (Claude)
**Resolved by:** Rick

**Question:** `Serie.readingType` was a single 4-value enum (`pages | long_strip | western | full_color`) used for both pagination/orientation AND color. The `full_color` row in `prd.md` §4.6 was self-referentially broken — its "Direction" column said "per serie setting" but the only field holding that setting was `readingType` itself, already occupied by `full_color`. `web/docs/prd-web.md` §7.4 confirmed the real intent was a color-rendering hint ("ensure color profile is preserved, no grayscale filters"), not a navigation/layout mode — meaning `full_color` was mismodeled as a 4th enum value instead of an orthogonal flag.

**Decision:** Split into two independent fields on `Serie`:
- `readingLayout: pages | long_strip | western` (pagination/orientation, 3 values, overridable per `ChapterRelease` via `readingLayoutOverride`)
- `isFullColor: boolean` (default `false`, orthogonal, Serie-level only — not overridable per release since color is intrinsic to the source material)

Any layout can now be full color or black-and-white (e.g. `long_strip` + `isFullColor: true` for a colored manhwa, `pages` + `isFullColor: true` for a colored Japanese oneshot).

**Files updated:**
- `docs/glossary.md` — "Reading Type" entry split into "Reading Layout" + "Full Color"
- `docs/domain-model.md` — §3.1 Serie fields, §4.1 ChapterRelease `readingTypeOverride` → `readingLayoutOverride`
- `docs/prd.md` — §4.6 (content types table + isFullColor note), §6.2 (entity relationships), §7.1 (Serie fields table), §8.2 (ChapterRelease fields table), §8.3 (Reader URL table), §9.1 (type determination pseudocode)
- `api/docs/spec-api.md` — §5.2 (`readingLayoutEnum` + `isFullColor` column), §5.3 (`chapterReleases.readingLayoutOverride`)
- `api/docs/prd-api.md` — §4.1 (serie creation body), §5.1 (create release body)
- `web/docs/prd-web.md` — §4.3 (new-release modal text), §7 renamed "Reader Behavior by Reading Layout", §7.4 rewritten as orthogonal color note, §7.5 resolution logic, TOC entry
- `web/docs/spec-web.md` — §7.1 (`ChapterPage` component: `readingLayout` + `isFullColor` prop passthrough), §7.2 (`PagesReader` heading)

**Status:** Applied.

## 0004 — Google OAuth clarified as two-step server-side redirect (Authorization Code flow)

**Date:** 2026-06-30
**Session:** grill-with-docs (Claude)
**Resolved by:** Rick

**Question:** Three conflicting signals existed for the Google OAuth flow: `web/docs/prd-web.md` implied a browser redirect to `/v1/auth/google`; `api/docs/prd-api.md` documented a single `POST /v1/auth/google` labeled "callback" (POST is not how OAuth providers deliver callbacks); and `api/docs/spec-api.md` already had a `GOOGLE_REDIRECT_URI` env var pointing at an undocumented `/v1/auth/google/callback` path. These described two incompatible architectures (server-side Authorization Code redirect vs. client-side Google Identity Services + token POST).

**Decision:** Standardized on the classic server-side Authorization Code redirect flow, since 2 of 3 signals (the web redirect description and the existing `GOOGLE_REDIRECT_URI` env var) already pointed there:
- `GET /v1/auth/google` — browser navigates here; API 302-redirects to Google's consent screen
- `GET /v1/auth/google/callback` — Google redirects here with `?code=`; API exchanges the code for tokens, creates/links the User, sets the refresh cookie, then 302-redirects the browser back to `{APP_URL}/dashboard`
- Removed the incorrectly-documented `POST /v1/auth/google`

**Files updated:**
- `api/docs/prd-api.md` §2.2 (endpoints table: replaced single `POST /v1/auth/google` row with the two `GET` rows above)
- `web/docs/prd-web.md` §2.1, §2.2 (Google OAuth button descriptions now reference the actual two-step flow)

**Status:** Applied.

## 0003 — `GET /v1/auth/me` defined as a non-rotating session check, distinct from `POST /v1/auth/refresh`

**Date:** 2026-06-30
**Session:** grill-with-docs (Claude)
**Resolved by:** Rick

**Question:** `web/docs/spec-web.md` referenced `/v1/auth/me` for Next.js Server Component route guards, hedged with "(or equivalent)" — the endpoint was never defined in `api/docs/prd-api.md`. Deeper issue: Server Components only receive the httpOnly refresh cookie (the access token lives in browser JS memory only), so the only documented session-check endpoint (`POST /v1/auth/refresh`) would rotate the refresh token on every server-rendered page load if reused for guards — risking race conditions on concurrent requests.

**Decision:** `GET /v1/auth/me` is a real endpoint, authenticated via the refresh cookie, **read-only** (does not rotate). Used exclusively by SSR route guards. `POST /v1/auth/refresh` keeps rotating and stays the client-side `ApiClient`'s job (issuing a fresh access token after reload or on `401`).

**Files updated:**
- `api/docs/prd-api.md` §2.2 (added `GET /v1/auth/me` row to the endpoints table)
- `web/docs/spec-web.md` §3.1 (removed "(or equivalent)" hedge, clarified read-only/no-rotation)

**Status:** Applied.

## 0002 — WebSocket room/event names realigned to current ubiquitous language

**Date:** 2026-06-30
**Session:** grill-with-docs (Claude)
**Resolved by:** Rick

**Question:** The realtime layer still used pre-ADR-004 naming — room `chapter:{chapterReleaseId}` (confusing `Chapter`, the canonical platform-owned entity, with `ChapterRelease`, the team-owned production entity) and events `version:approved`/`version:rejected` (reintroducing the "version" concept the platform explicitly rejected — corrections update the same release, no v1/v2/v3). Fix now?

**Decision:** Renamed for consistency with `task:updated` / `stage:advanced` and with domain event names (`production.release.approved/rejected`):
- Room: `chapter:{id}` → `release:{id}`
- Events: `version:approved` → `release:approved`, `version:rejected` → `release:rejected`
- Gateway method `emitToChapter()` → `emitToRelease()` (same root cause, found while applying the fix)

**Files updated:**
- `api/docs/prd-api.md` §9 (Rooms table, Server→Client Events table)
- `api/docs/spec-api.md` §4.6 (`RealtimeGateway` code example)
- `web/docs/spec-web.md` §6 (`useWorkflowRealtime` hook — `join`/`leave` calls)

**Status:** Applied.

## 0001 — ChapterRelease tracks `status` + `currentWorkflowStageId`

**Date:** 2026-06-30
**Session:** grill-with-docs (Claude), continuing from `archives/Codex - Revisar documentação do projeto.md`
**Resolved by:** Rick

**Question:** Should `ChapterRelease` progress through a workflow be represented by `status` alone, or by `status` + an explicit `currentWorkflowStageId`?

**Context:** `ChapterRelease.status` (`draft|in_progress|in_review|approved|published|archived`) is the macro lifecycle. `WorkflowDefinition` → `WorkflowStage` is a team-customizable, ordered sequence of Kanban columns. Before this decision, `ChapterRelease` had no field pointing at which `WorkflowStage` it currently occupies — only `Task.workflowStageId` existed. But the realtime event `stage:advanced` (documented in both `api/docs/prd-api.md` §9.2 and `web/docs/spec-web.md` §6) already assumes the release has a trackable "current stage," and the production Kanban board (`web/docs/spec-web.md` §4.3) renders cards in columns defined by `WorkflowStage`, not by `status`.

**Decision:** Add `ChapterRelease.currentWorkflowStageId` (nullable UUID, FK → `WorkflowStage`).

- `status` = macro lifecycle, platform-wide meaning
- `currentWorkflowStageId` = exact Kanban column within the team's `WorkflowDefinition`
- Null only while `status = draft`
- Set on first task assignment; advanced only via `advance-workflow-stage` use case (new `targetWorkflowStageId` body param), validated against stage `order` and `requiredRole`
- On QA approval: stays pointing at the `isQaStage = true` stage (not cleared)
- On correction (re-review cycle): resets to the `isQaStage = true` stage — corrections re-enter at QA, not stage 1

**Files updated:**
- `docs/domain-model.md` — §4.1 ChapterRelease field table + invariants, §8 cross-context invariant #11
- `docs/prd.md` — §8.2 ChapterRelease field table
- `api/docs/spec-api.md` — §5.3 `chapterReleases` Drizzle schema
- `api/docs/prd-api.md` — §5.1 added "Advance stage body" contract

**Status:** Applied.
