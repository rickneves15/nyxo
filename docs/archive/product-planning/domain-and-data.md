# NYXO — Domain and Data Model (Final Version)

**Status:** Draft
**Last updated:** 2026-12-17

## Purpose

Define the domain model, key entities, relationships, and state rules for the full NYXO product.

## Core domain areas

1. Identity & access (users, roles, sessions)
2. Catalog (series, chapters, metadata, media)
3. Team operations (teams, memberships, assignments)
4. Production workflow (releases, tasks, assets, QA)
5. Publishing & reader access (publication states, entitlements)
6. Moderation/legal ops (reports, cases, actions, standing)
7. Monetization (plans, subscriptions, invoices/payments)
8. Notifications & audit (events, notifications, logs)

## Key entities (conceptual)

| Entity | Description | Key relationships |
|---|---|---|
| User | Platform account | memberships, roles, sessions, library, notifications |
| Session | Authenticated session/token record | belongs to user |
| ScanlatorApplication | Request to become scanlator | belongs to user; reviewed by admin |
| Team | Scanlation group/workspace | members, releases, subscriptions, settings |
| TeamMembership | User membership in team | user + team + role |
| Series | Canonical work entry | chapters, metadata, followers, team associations |
| Chapter | Canonical chapter in series | series; chapter releases |
| ChapterRelease | Team/language release for a chapter | chapter + team + language; tasks/assets/publication |
| WorkflowStage | Stage definition/state | used by releases/tasks |
| Task | Work item in release workflow | release + assignee + stage |
| Asset | Uploaded file/version (raw/cleaned/typeset/etc.) | release/task; versioned |
| QAReview | Review decision/annotations | release/assets/reviewer |
| Publication | Publish/schedule/visibility state | release |
| ReportCase | Moderation/legal report case | target (release/series/user/team), reporter |
| ModerationAction | Action taken on case/target | case + actor + target |
| AccountStanding | Standing/strikes state | user/team; actions history |
| Partnership | Partner/publisher relationship | partner + claimed series |
| Subscription | Team or reader subscription | owner (team/user) + plan |
| Invoice/Payment | Billing records | subscription |
| Notification | In-app notification | recipient + event target |
| AuditEvent | Immutable action/event log | actor + target + metadata |

## Important relationships and invariants

- A **Series** has many **Chapters**.
- A **Chapter** may have many **ChapterReleases** (different teams/languages).
- Pilot baseline invariant (retained as valid rule candidate): at most one release per `(teamId, chapterId, language)`.
- A **ChapterRelease** has tasks, assets, QA reviews, and publication state/history.
- A published reader URL should remain stable for the same release identity (correction republishes same release when applicable).
- Visibility/access checks must consider publication state, moderation blocks, and entitlements.

## State models (high-level)

### ChapterRelease lifecycle (conceptual)
- `draft` -> `in_progress` -> `qa` -> `approved` -> `published`
- Rejection/correction loop: `qa`/`approved`/`published` -> correction requested -> rework -> `qa` -> `approved` -> republish
- Blocked/takedown state may overlay or transition based on moderation/legal action (must be auditable)

### Task state (pilot baseline compatible)
- `todo` -> `in_progress` -> `done`
- `done`/`in_progress` -> `reopened` (on QA rejection/correction)

### Publication/availability
- `draft` (not public)
- `scheduled`
- `live` (private/unlisted/public as configured)
- `unpublished` / `blocked` / `removed` (policy-specific)

### Moderation case
- `new` -> `triaged` -> `in_review` -> `waiting_user/legal` -> `resolved` / `dismissed` / `escalated`
- SLA timers attached by case type.

## Permissions model (high-level)

### Dimensions
- Global role (visitor/user/mod/admin)
- Team membership role (admin/member/custom role)
- Series-scoped assignment (project leader/member)
- Resource ownership (own profile/history/library)

### Examples
- Team Admin can manage team settings/members/invites and team releases.
- Project Leader can manage assigned series releases/tasks but not all team admin settings.
- Moderator can act on cases but not platform settings.
- Platform Admin can override/manage global configuration.

## Data and audit requirements

- Store audit events for sensitive actions (role changes, moderation actions, publish/unpublish, billing-impacting actions, admin overrides).
- Keep moderation case timelines (messages, actions, evidence metadata, SLA events).
- Preserve version history for assets and relevant release publication changes.
- Soft-delete vs hard-delete strategy must be explicit per entity (legal/compliance-sensitive).

## Data classification (planning)

- **Public:** published series/chapter metadata, public pages.
- **Authenticated user data:** profile, preferences, history/library/following.
- **Operational sensitive:** team workflow data, unpublished assets, internal notes.
- **Highly sensitive:** auth secrets, payment-related identifiers (tokenized), legal case evidence/contact data.

## Open data/spec items to detail before implementation

- Final permission matrix (role x action x resource)
- Canonical state machines and allowed transitions (per module)
- Retention policies (logs, cases, deleted accounts, assets)
- Search indexing model and denormalization strategy
- Entitlement model for premium/early access
