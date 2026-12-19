# S3 — Create a pilot Task

Related issues: [S3 #24](https://github.com/rickneves15/nyxo/issues/24), [application #42](https://github.com/rickneves15/nyxo/issues/42), [persistence #43](https://github.com/rickneves15/nyxo/issues/43), and [HTTP #44](https://github.com/rickneves15/nyxo/issues/44).

## Behavior

An active Team Admin of `solo-pilot` can create a Task for a ChapterRelease in that Team and assign it to themselves. The target stage must belong to the workflow attached to that release. The operator can plan tasks for other stages of the same workflow without changing the release's current stage or lifecycle status.

After [the release advances](s3-progress-tasks-and-releases.md), creating a task in a stage it has already passed returns `409`.

## HTTP contract

`POST /v1/releases/:releaseId/tasks` accepts:

| Field | Rule |
| --- | --- |
| `workflowStageId` | Required UUID. |
| `assigneeId` | Optional UUID. Defaults to the authenticated operator; only self-assignment is allowed. |
| `pageRange` | Optional inclusive range, e.g. `1-10` or `1-1`. Both bounds must be positive PostgreSQL integers, with start no greater than end. Omission stores both bounds as `null`. |
| `priority` | Optional `low`, `normal`, or `high`; defaults to `normal`. |

Success is `201 { task }`. The task uses the same fields as the task entry in the [release detail](s3-read-chapter-releases.md): `id`, `workflowStageId`, `type`, `assignees`, `startPage`, `endPage`, `status`, and `priority`. The ID is UUID v7, `type` is the lowercase stage name, `assignees` contains the operator, and `status` starts in `todo`. The database also records the operator as creator.

| Outcome | Status |
| --- | --- |
| Malformed UUID, invalid page range, or invalid request body | 400 |
| Missing or invalid bearer authentication | 401 |
| Caller lacks pilot Team Admin membership, or tries to assign another user | 403 |
| Release does not exist in the pilot Team | 404 |
| Stage does not exist or is outside the release's workflow | 422 |

Stage ownership is checked in the same transaction as the insert. A successful insert emits `production.task.created` through the local event logger. Rejected requests do not create a task or emit an event. Task completion, workflow advancement, and QA remain separate operations.
