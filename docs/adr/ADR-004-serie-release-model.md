# ADR-004: Serie / ChapterRelease Domain Model

**Status:** Accepted
**Date:** May 2026

## Context

Early drafts used "Work" for the canonical series and "Chapter" for a team's production work on a chapter. This caused two problems:

1. "Work" was ambiguous — manga franchises (e.g., Naruto → Naruto Shippuden → Boruto) are related but distinct canonical entities, and "Work" didn't capture relationships between them.
2. "Chapter" was overloaded — used both for the canonical chapter (platform-owned) and the team's production copy (team-owned), making the domain model ambiguous about ownership and uniqueness.

## Decision

- Rename `Work` → **`Serie`**: the canonical, platform-owned record of a manga series
- Introduce **`SerieRelationship`**: typed, directional relationships between Series (`continuation`, `sequel`, `prequel`, `spin_off`, `related`), inspired by AniList's relation model
- Rename the production entity from `Chapter` → **`ChapterRelease`**: one team's work on one canonical `Chapter`, in one language
- Enforce **one `ChapterRelease` per `(teamId, chapterId, language)`** at the database level
- Corrections to a published `ChapterRelease` **update the same record** — no new release is created; this triggers a re-review cycle

## Rationale

- Matches how scanlation teams actually think: "our team's English release of Chapter 47" is one thing, not a series of "Chapter 47 v1, v2, v3..."
- Keeps reader URLs (`/chapter/{chapterReleaseId}`) permanently stable — MangaDex precedent
- `SerieRelationship` lets the catalog express franchise structure (Naruto universe) without forcing a rigid grouping hierarchy that doesn't fit all franchises
- Admin-only relationship creation (with team-admin suggestions) mirrors AniList's curation model and prevents low-quality community-driven relationship spam

## Consequences

- All earlier ClickUp tasks and docs referencing "Work" or "Chapter" (as production entity) needed retroactive renaming
- The catalog `Chapter` entity (canonical) and `ChapterRelease` (production) must never be confused in code — enforced via naming and folder separation (`catalog` vs `production` contexts)
- Correction workflow requires a "partial re-review" mechanism — only stages whose assets changed are reopened
