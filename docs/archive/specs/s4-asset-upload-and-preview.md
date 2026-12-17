# S4 — Upload and preview pilot images

Related issues: [infrastructure #13](https://github.com/rickneves15/nyxo/issues/13), [S4 #51](https://github.com/rickneves15/nyxo/issues/51), and [upload #45](https://github.com/rickneves15/nyxo/issues/45).

Use a private S3 bucket through LocalStack in the pilot, with the same S3 adapter for AWS. This supersedes the R2 and CloudFront requirements in the original S4 ticket for this step. The API uses a configured bucket; it does not provision it or require storage to be running for unrelated routes.

## Upload

`POST /v1/releases/:releaseId/assets` accepts one `multipart/form-data` file in `file`, a `type` of `raw`, `cleaned`, `redraw`, `typeset`, or `final`, and a required positive integer `pageNumber`. Assets are linked to the release. This contract keeps the existing required page number and does not define Task links or the non-image `translated_text` format.

In the release detail's Assets form, the operator can drop one image onto the Images area or use the file picker. A single drop replaces the current file selection. Dropping multiple files shows an error and leaves the selection unchanged. The operator chooses **Asset type** and **Start page**, then selects **Upload images**. Both input methods use the same multipart upload, status messages, and API validation.

The API accepts JPEG, PNG, or WebP, checks the actual image and its declared MIME type, and validates a maximum of 50 MiB (52,428,800 bytes) and at least 800 pixels on the shorter side. It uses a bounded decoder. The key is `releases/{releaseId}/{type}/{pageNumber}/{assetId}.{ext}`. PostgreSQL stores the object key and image metadata; signed URLs are generated on demand and never persisted. The existing file URL column holds a stable `s3://` reference for new uploads.

Success returns `201 { asset }` with `id`, `type`, `pageNumber`, `mimeType`, `fileSizeBytes`, `width`, `height`, `previewUrl`, and `expiresAt`. PostgreSQL enforces one non-deleted asset per release, page, and type. A duplicate returns `409`, including concurrent uploads; the rejected upload's private object is removed. If a database write fails with an unknown outcome, retain the private object rather than risk breaking a committed asset.

## Preview

`GET /v1/assets/:id/url` returns `200 { url, expiresAt }` for an existing non-deleted asset. The signed S3 GET URL expires after one hour. The API response is not cacheable. Preview signing uses the configured endpoint, which must be reachable by the preview client when using LocalStack.

## List and remove assets

`GET /v1/releases/:releaseId/assets` returns `200 { data }` with the same asset metadata as release detail: `id`, `type`, `pageNumber`, `mimeType`, `fileSizeBytes`, `width`, `height`, and `uploadedAt`. Optional `type` and positive `pageNumber` filters combine. Results are ordered by page, then asset type. A known release without matching assets returns an empty list; deleted assets and storage keys are never returned.

`DELETE /v1/assets/:id` returns `204` and sets `deletedAt`. Retrying a deletion returns `204` without changing that timestamp. The asset disappears from the list and release detail, and the API stops issuing preview URLs for it. The old S3 object remains; previously issued signed URLs can still work until expiry. A new upload to that page and type gets a new asset ID and S3 key. The migration preserves the deleted state of older assets; their original deletion times were not recorded, so it backfills the timestamp at migration time.

Upload and deletion are allowed while the release is `draft`, `in_progress`, or `in_review`. They return `409` for `approved`, `published`, or `archived` releases. The database rechecks lifecycle eligibility at write time while holding a release lock, so a normal upload or deletion cannot bypass QA or the later [correction flow #55](https://github.com/rickneves15/nyxo/issues/55).

All four operations require active Team Admin membership in `solo-pilot`. Requests without valid authentication return `401`; other authenticated callers receive `403`. Assets or releases outside the pilot return `404`. Malformed IDs, invalid filters, missing or extra multipart parts, and invalid page numbers return `400`; oversized files return `413`; unsupported formats or MIME mismatches return `415`; invalid images or images below the required dimensions return `422`. Storage configuration or operation failures return `503`.

Test with PostgreSQL 16 and an S3 bucket in LocalStack: upload, retrieve the signed image, renew the preview, filter metadata, reject invalid uploads and duplicate slots, and reopen a slot after deletion while retaining the old object. The AssetGrid and the published correction flow are separate steps.

## Run locally

Start the [shared LocalStack emulator](../../../packages/infra/README.md#check-localstack-hobby) and enable the S4 variables in [`apps/api/.env.example`](../../../apps/api/.env.example). Create the configured bucket once per emulator instance with the AWS CLI:

```sh
AWS_ACCESS_KEY_ID=test AWS_SECRET_ACCESS_KEY=test AWS_DEFAULT_REGION=us-east-1 \
  aws --endpoint-url http://127.0.0.1:4566 s3api create-bucket --bucket nyxo-assets-dev
```

Keep the bucket private. On AWS, configure `ASSET_BUCKET` and `AWS_REGION`, leave `ASSET_S3_ENDPOINT` unset, and use AWS runtime credentials.

Keep the local emulator on loopback. LocalStack's default configuration does not enforce S3 access policies or validate signed URL expiry like AWS. For those checks, use [IAM policy enforcement](https://docs.localstack.cloud/aws/developer-tools/security-testing/iam-policy-enforcement/) and [S3 signature validation](https://docs.localstack.cloud/aws/services/s3/#signature-validation) on an emulator configured for them.

Run the integration tests with `IDENTITY_TEST_DATABASE_URL` set to a migrated disposable PostgreSQL database and `ASSET_TEST_S3_ENDPOINT=http://127.0.0.1:4566`. The S3 test creates and removes its own bucket.
