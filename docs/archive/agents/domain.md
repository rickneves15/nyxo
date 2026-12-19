# Domain Docs

How engineering skills should consume this repo's domain documentation when exploring the codebase.

## Before exploring, read these

- **`docs/glossary.md`**: official terminology. Use its terms in issue titles, specs, tests, and implementation.
- **`docs/domain-model.md`**: business rules, entities, aggregates, and invariants.
- **`docs/adr/`**: read ADRs that touch the area being worked on, including [ADR-008](../../adr/ADR-008-api-infrastructure-layout.md) for API adapter placement.
- **`docs/decisions-log.md`**: append-only record of cross-session decisions. Read it when a document or ADR may be stale.

`docs/glossary.md` is the canonical glossary. Skills that look for `GLOSSARY.md` at the repository root should use `docs/glossary.md` instead. This repo uses the single-context layout; there is no `GLOSSARY-MAP.md`.

If a needed term does not exist, reconsider whether the concept belongs in the language. If it does, use the `domain-modeling` skill to add it to `docs/glossary.md`.

## Use the glossary's vocabulary

When output names a domain concept, use the term as defined in `docs/glossary.md`. Do not drift to synonyms the glossary avoids. If a term conflicts with an older document, the glossary wins.

## Flag ADR conflicts

If proposed work contradicts an accepted ADR, surface it explicitly rather than silently overriding it:

> _Contradicts ADR-005 (Spec-Driven Development), but worth reopening because..._

Do not restructure `docs/glossary.md`, `docs/domain-model.md`, `docs/decisions-log.md`, or `docs/adr/` during the initial agent-setup work. Update them through `domain-modeling` when a decision is actually made.
