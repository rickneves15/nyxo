# NYXO Agent Instructions

## Context

- Read `docs/CONTEXT.md` first, then `docs/prd.md` and the docs for the area being changed.
- Write project files and GitHub issue content in English. Use Brazilian Portuguese in chat with Rick. Default the app to English; present UI copy in the selected language when the app provides a language switcher.
- Import from the file that declares the symbol. Do not use barrel files or intermediary re-exports; use explicit package subpaths between workspaces. See `docs/adr/ADR-009-no-barrel-pattern.md`.

## Agent skills

### Issue tracker

New reconstruction work is tracked in the `rickneves15/nyxo` GitHub Issues. See `docs/agents/issue-tracker.md`.

### Triage labels

The canonical triage roles map to same-named GitHub labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: use `docs/glossary.md` as the official glossary and `docs/adr/` for architecture decisions. See `docs/agents/domain.md`.
