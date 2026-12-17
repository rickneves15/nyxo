# S3 — Start work, complete tasks, and advance releases

Related issues: [S3 #24](https://github.com/rickneves15/nyxo/issues/24), [application #42](https://github.com/rickneves15/nyxo/issues/42), [persistence #43](https://github.com/rickneves15/nyxo/issues/43), and [HTTP #44](https://github.com/rickneves15/nyxo/issues/44). The current S3 automatic advancement rule supersedes the manual-only rule in the archived task spec.

An active Team Admin of `solo-pilot` can perform the operations below on pilot releases. Task work can start and finish in the release's current stage while its status is `draft`, `in_progress`, or `in_review`. Tasks for future stages can be planned but cannot be started early; new tasks cannot be added to a stage the release has already passed.

| Endpoint | Input and success |
| --- | --- |
| `PATCH /v1/tasks/:id/start` | `todo` or `reopened` → `in_progress`; returns `200 { task }`. |
| `PATCH /v1/tasks/:id/complete` | `in_progress` → `done`; returns `200 { task }`. The new release stage is visible in the release detail. |
| `POST /v1/releases/:id/advance` | `{ targetStageId }`; returns `200 { release }` when moving to the immediate next stage of the fixed workflow, up to and including QA. |

Starting an already started task and completing an already completed task return its current representation without repeating writes or emitting events. Completion records `completedAt`; starting records `startedAt` and clears a previous completion timestamp when restarting a reopened task.

Completing the last outstanding task of a production stage automatically advances by one stage. Stage advancement uses `in_progress` for Translation, Cleaning, and Typesetting, and `in_review` when entering QA. A stage with no tasks can advance manually; a stage with outstanding tasks cannot. A legacy cancelled task does not block either path. Completing tasks in QA never advances to Approved. Neither operation can approve or publish a release.

Completion, any automatic advancement, and the workflow history entry commit together. Task creation and progression coordinate through locks on the same release row so concurrent requests can neither skip a stage nor ignore an outstanding task. Publish `production.task.completed` and `production.stage.advanced` to the local event logger after commit, only for changes that happened.

Invalid IDs or bodies return `400`, missing bearer authentication returns `401`, missing active Team Admin access returns `403`, and unknown or out-of-team resources return `404`. Invalid state changes, pending tasks, attempts to skip a stage, and direct advancement out of QA return `409`.
