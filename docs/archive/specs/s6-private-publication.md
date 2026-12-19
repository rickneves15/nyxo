# S6 — Publish a pilot release privately

Related issues: [S6 #53](https://github.com/rickneves15/nyxo/issues/53), [private publication #47](https://github.com/rickneves15/nyxo/issues/47), and [S3 #24](https://github.com/rickneves15/nyxo/issues/24).

An active Team Admin of `solo-pilot` can publish a release once it is in the fixed workflow's Approved stage with status `approved`. In one transaction, create a private `live` Publication, move the release to Published, and record the stage change. Publish `production.release.published` only after commit. A repeat by the same operator returns the original Publication and timestamp without duplicating the transition or event.

## HTTP

| Endpoint | Success |
| --- | --- |
| `POST /v1/releases/:id/publish` | `200 { publication }` with `id`, `chapterReleaseId`, `visibility`, `status`, and `publishedAt`. |
| `GET /v1/releases/:id/publication` | `200 { publication, pages }` with signed URLs for active `final` assets. |
| `GET /v1/chapter/:chapterReleaseId` | `200 { publication, chapter, readingLayout, isFullColor, pages }`, the private reader data contract. |

Each page contains `id`, `pageNumber`, `url`, `expiresAt`, and nullable `width` and `height`, ordered by page number. Non-final and deleted assets are excluded. The reader includes the Serie title, Chapter number and title; the release's layout override takes precedence over the Serie layout, and color comes from the Serie. Releases without final pages return an empty `pages` list.

Both reads require a live private publication in the pilot Team, a published release, and the authenticated operator who made the publication with current pilot Team Admin access. The S4 asset preview endpoint also checks the publisher after publication. Unauthorized authenticated readers and missing or unpublished releases return `404`. Unauthenticated requests return `401`. Invalid IDs return `400`. Publishing without pilot Team Admin membership returns `403`; trying to publish before approval returns `409`.

Reuse the [S4 S3 signing adapter](s4-asset-upload-and-preview.md). Signed URLs are generated on authorized reads and expire after one hour. They are not persisted, and publication does not depend on the storage service being available. This supersedes the CloudFront and sign-at-publish wording in #53 for the pilot. Reader and publication data responses are not cacheable. Signing failures return `503`.

Verify the QA gate, publication and stage history atomicity, concurrent retries, reader access, and signed previews against PostgreSQL and LocalStack. The Next.js reader UI, corrections, scheduling, public access, and unpublishing remain separate.
