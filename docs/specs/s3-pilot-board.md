# S3 — Pilot Kanban board

Related issues: [S3 #24](https://github.com/rickneves15/nyxo/issues/24) and [HTTP #44](https://github.com/rickneves15/nyxo/issues/44).

`GET /v1/teams/:teamId/board` returns `200 { teamId, columns: [{ stageId, name, order, releases }] }` for an active Team Admin of `solo-pilot`. The Web workspace can pass `solo-pilot` instead of the UUID and use the returned canonical `teamId` for release creation. The seven columns are the [seeded workflow stages](s3-fixed-pilot-workflow.md) in workflow order, including empty columns. Releases in each column use the [release list entry shape](s3-read-chapter-releases.md) and are ordered by `createdAt` and `id`, newest first.

Group releases by their persisted current stage, independently of lifecycle status. The board only shows releases in the pilot Team and its fixed workflow. Older releases without a matching stage remain available in the list and detail endpoints, but have no board column. The board reads stages and releases from the same PostgreSQL snapshot, so each card has at most one column even during an advance.

Invalid Team UUIDs return `400`. Missing bearer authentication returns `401`. A request for another Team or without active pilot Team Admin membership returns `403`. If the fixed workflow is inactive or its seven stages have not been provisioned, return `503`.

Verify that the empty board has seven columns and that a card starts in Draft, moves when the release advances or its last task is completed, and stays in QA after review tasks are completed. This step delivers the board HTTP contract.
