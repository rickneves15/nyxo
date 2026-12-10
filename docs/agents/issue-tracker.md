# Issue tracker: GitHub

Issues for the NYXO reconstruction live in the `rickneves15/nyxo` GitHub repository. Use the `gh` CLI for all operations. The repository is inferred from `git remote -v` when commands run inside the checkout.

Write issue titles, descriptions, and comments in English. Keep domain terms, command names, paths, and links intact.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --json number,title,body,labels,comments`.
- **List issues**: `gh issue list --state open --json number,title,labels --jq '[.[] | {number, title, labels: [.labels[].name]}]'` with appropriate `--label` and `--state` filters.
- **Make an issue a sub-issue of a parent**: GitHub sub-issues are available, but the installed `gh` 2.46.0 has no `--parent` or `--add-sub-issue` flags. Use the API with the child's database ID:

  ```sh
  child_id=$(gh api repos/rickneves15/nyxo/issues/<child> --jq .id)
  gh api --method POST repos/rickneves15/nyxo/issues/<parent>/sub_issues -F sub_issue_id="$child_id"
  ```

  If sub-issues are unavailable, put `Part of #<parent>` at the top of the child body.

- **Blocking**: GitHub native issue dependencies are the canonical representation. The installed `gh` 2.46.0 has no blocking flags, so use the API with database IDs:

  ```sh
  blocker_id=$(gh api repos/rickneves15/nyxo/issues/<blocker> --jq .id)
  gh api --method POST repos/rickneves15/nyxo/issues/<child>/dependencies/blocked_by -F issue_id="$blocker_id"
  ```

  A ticket is unblocked when every blocker is closed. Where dependencies are unavailable, add `Blocked by: #<n>, #<n>` at the top of the child body.

- **Count open blockers**: `gh api repos/rickneves15/nyxo/issues/<n> --jq .issue_dependencies_summary.blocked_by`
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: post the explanation with `gh issue comment <number> --body "..."`, then `gh issue close <number>`.

## Specs

NYXO uses Spec-Driven Development. Keep the current spec in [docs/specs/](../specs/) and link it from the issue body before implementation. Link the issue from the spec when useful. Use the [archive index](../archive/README.md) to find older references. Do not duplicate the spec body inside the issue.

An issue is `ready-for-agent` only when its linked spec and acceptance criteria are sufficient for implementation.

## SDD states

The existing conceptual flow (`Backlog → Spec → Ready → In Progress → Review → Done`) is expressed on GitHub with triage state labels plus GitHub issue state:

- Backlog: open, no triage state label
- Spec: `needs-info` while the spec is being written, or `needs-triage` when its contents need review
- Ready: `ready-for-agent` or `ready-for-human`
- In Progress / Review: open, assigned; update the issue with a comment when entering review
- Done: closed with an explanation comment

Category labels remain `bug` and `enhancement`. Every triaged issue carries one category label and one triage state label.

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests; `/triage` reads this flag.)_

## When a skill says "publish to the issue tracker"

Create a GitHub issue in `rickneves15/nyxo`, link the relevant spec where one exists, and apply the labels required by the skill.

## When a skill says "fetch the relevant ticket"

Read the issue with `gh issue view <number> --json number,title,body,labels,comments`.

## Git workflow

**Always create a Pull Request and merge via PR — never commit directly to `main`.**

Workflow for all changes:

1. Create a feature branch from `main`: `git checkout -b feature/ticket-description`
2. Make commits following [Conventional Commits](https://www.conventionalcommits.org/)
3. Push the branch: `git push origin feature/ticket-description`
4. Open a PR with `gh pr create` linking the issue
5. Run CI checks (lint, typecheck, build, test) — must pass
6. Request review if needed
7. Merge via `gh pr merge --squash` (or merge button on GitHub)
8. Delete the feature branch after merge

This ensures:
- CI runs on the PR before merge
- Changes are reviewable and traceable
- `main` stays deployable at all times
- Rollback is simple (revert the merge commit)

**Exception:** Hotfixes to `main` may be committed directly only with explicit human approval, but a follow-up PR should still be opened for review.
