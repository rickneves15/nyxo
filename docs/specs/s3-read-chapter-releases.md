# S3 — List and view ChapterReleases

Related issues: [S3 #24](https://github.com/rickneves15/nyxo/issues/24), [persistence #43](https://github.com/rickneves15/nyxo/issues/43), and [HTTP #44](https://github.com/rickneves15/nyxo/issues/44).

Use the same access rule as [release creation](s3-create-chapter-release.md): the authenticated User must be an active Team Admin of the fixed pilot Team. The server scopes both queries to that Team. An unauthenticated request returns `401`; an authenticated caller without that membership receives `403`. Release IDs outside the pilot Team return the same `404` as missing IDs.

## List

`GET /v1/releases` returns `200 { data, pagination: { page, limit, total } }`. Each entry has the release fields from the creation response; `status` may be any persisted lifecycle status and `currentWorkflowStageId` may be `null` for older records.

- `status`: optional lifecycle status (`draft`, `in_progress`, `in_review`, `approved`, `published`, `archived`).
- `stage`: optional WorkflowStage UUID. Both filters apply when supplied. An unknown stage UUID matches no release.
- `page`: positive integer, default `1`, maximum `2147483647`.
- `limit`: integer between `1` and `100`, default `20`.

Invalid parameters return `400`. Return releases by newest `createdAt` first, with descending `id` as a tiebreaker. `total` counts all matching pilot releases before pagination; a page beyond the results returns an empty `data` array and the same total.

## Detail

`GET /v1/releases/:id` validates the release UUID (`400` for malformed IDs) and returns `200 { release, tasks, assets, currentStage }`. The `release` uses the list entry shape. `currentStage` gives its ID, name, order, and QA flag, or is `null` when the release has no stage. Tasks include stage, type, assignees, page bounds, priority, and status. Assets include type, page number, MIME type, size, dimensions, and upload time. Deleted assets are excluded. The detail returns metadata; asset preview URLs belong to S4.

Verify both HTTP operations with PostgreSQL, including authorization, pagination and combined filtering, older releases without a stage, and detail scoping.
