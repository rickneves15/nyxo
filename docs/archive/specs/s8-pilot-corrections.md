# S8 — Correct a published pilot release

Related issues: [S8 #55](https://github.com/rickneves15/nyxo/issues/55), [correction cycle #49](https://github.com/rickneves15/nyxo/issues/49), and [pilot rules #7](https://github.com/rickneves15/nyxo/issues/7).

An active `solo-pilot` Team Admin who published a release can submit one replacement image at a time. The original remains the active asset while the replacement is under review. The private publication stays live and keeps its ID, timestamp, and reader URL throughout the correction.

## Upload and review

- `POST /v1/releases/:releaseId/assets` accepts the existing image fields and two optional multipart fields: `correction=true` and `correctsAssetId` (the current asset's UUID). Use both together. The original must be active, belong to this release, and match the submitted type and page number. The response includes `asset.correctionOf` for a correction.
- Starting a correction creates a pending Asset linked to the original. On the first upload, the release moves from Published to QA with status `in_review`. `GET /v1/releases/:releaseId/correction` returns `{ pending: { asset, correctsAssetId } | null }` to the authorized publisher; use the existing asset preview route for either image. Pending assets are absent from ordinary release assets and reader pages.
- The existing QA endpoints require `correctionAssetId` for a correction decision. This identifies the reviewed candidate so a delayed or repeated request cannot decide a different upload. Ordinary QA requests omit it.
- Approving requires completed QA tasks, soft-deletes the old asset, promotes the replacement and returns the release directly to Published in the same transaction. The next reader request returns the new page. Rejecting leaves the previous image live, soft-deletes the rejected candidate, reopens completed QA tasks, and leaves the release in QA. The operator can submit another replacement for the same original. Approval without a pending candidate is a conflict.
- Ordinary asset writes remain locked while a live publication exists. A competing correction, inactive or mismatched original, stale decision, or invalid stage returns `409`. A release or publication unavailable to the operator returns `404`.

## Persistence and reading

Keep the S4 private S3 objects on replacement or rejection. PostgreSQL enforces one active asset per release/type/page and one pending asset per release. Record each QA review against its candidate and append the correction transitions to workflow history. Publish correction events after commit.

Reader and publication endpoints still require the current pilot publisher. Read only active final assets for a live publication, including while the release is back in QA. The reading room lists the operator's live publications separately from the release's workflow status.

Verify upload, approval, rejection, retry, rollback, concurrent claims, and reader access. The same reader route must serve the old image before approval and the new image on the next read after approval.
