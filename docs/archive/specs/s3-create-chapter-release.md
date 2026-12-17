# S3 — Create a ChapterRelease

Related issues: [S3 #24](https://github.com/rickneves15/nyxo/issues/24), [application #42](https://github.com/rickneves15/nyxo/issues/42), [persistence #43](https://github.com/rickneves15/nyxo/issues/43), and [HTTP #44](https://github.com/rickneves15/nyxo/issues/44).

## Behavior

An active Team Admin of the fixed pilot Team can create a ChapterRelease for an existing catalog Chapter. The server assigns the [seeded WorkflowDefinition and Draft stage](s3-fixed-pilot-workflow.md) and records the authenticated User as creator. The lifecycle status is `draft`. No Tasks are created implicitly. After persistence succeeds, emit `production.release.created` through the local event logger; no subscribers or durable event delivery are required in this step.

## HTTP contract

`POST /v1/releases` accepts `{ chapterId, teamId, language }` with UUIDs for both IDs. The language is a two-letter code normalized to lowercase. Success is `201 { release }` with `id`, `chapterId`, `teamId`, `language`, `status`, `workflowDefinitionId`, `currentWorkflowStageId`, `createdAt`, and `updatedAt`. The response dates are ISO timestamps.

| Outcome | Status |
| --- | --- |
| Invalid request fields | 400 |
| Missing or invalid bearer authentication | 401 |
| Caller lacks active Team Admin membership in the fixed Team, or requests a different Team | 403 |
| Chapter does not exist | 404 |
| A release already exists for the Team, Chapter, and language | 409 |
| The fixed workflow and Draft stage have not been provisioned | 503 |

## Acceptance criteria

- A release references the existing Chapter and fixed workflow and starts in Draft. Its ID is UUID v7.
- Repeated or concurrent requests for the same normalized Team, Chapter, and language cannot create a second release. A different language can have its own release.
- Rejected requests do not create a release or emit a creation event. Database uniqueness is the authority for concurrent writes.
- Verify the public HTTP contract against migrated PostgreSQL with the seeded operator and workflow.

Release listing and detail, Task writes, stage advancement, board, QA, and publishing are separate operations.
