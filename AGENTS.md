# NYXO Agent Instructions

## Context

- Read `docs/prd.md` first (canonical active documentation), then use `docs/design/`, `docs/adr/`, or `docs/archive/` only as needed for the task.
- Write project files and GitHub issue content in English. Use Brazilian Portuguese in chat with Rick. Default the app to English; present UI copy in the selected language when the app provides a language switcher.
- Import from the file that declares the symbol. Do not use barrel files or intermediary re-exports; use explicit package subpaths between workspaces. See `docs/adr/ADR-009-no-barrel-pattern.md`.

## Agent skills

### Issue tracker

Track work in `rickneves15/nyxo` GitHub Issues. See [Work tracking](docs/prd.md#work-tracking) for triage labels, specification approval, and pull requests.

### Domain docs

Use [Domain and data model](docs/prd.md#domain-and-data-model) for canonical terminology and `docs/adr/` for architectural rationale.
