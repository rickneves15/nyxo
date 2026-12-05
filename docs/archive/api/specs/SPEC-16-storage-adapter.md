# SPEC-16: Storage adapter (abstraction layer)

**Status:** Ready
**Context:** `shared` (`src/infra/storage/`, consumed mainly by `production`)
**Related ClickUp task:** https://app.clickup.com/t/868jj87bb
**Related docs:** `docs/domain-model.md` §4 (Production Context)

---

## 1. Context

A storage abstraction (the `StorageAdapter` interface) with two implementations: `R2StorageAdapter` (production, Cloudflare R2 via the S3-compatible SDK) and `LocalStorageAdapter` (dev/tests, local filesystem). No feature module should depend on R2 directly — always via the `STORAGE_ADAPTER` token. Blocks all production-asset uploads (Phase 5).

**Correction note:** the original ClickUp task uses `workId`/`chapterId` + a version segment (`v{N}`) in the asset key — pre-rename naming and model. In the current model, assets belong to a specific `ChapterRelease` (there's no v1/v2/v3 versioning — corrections reopen the same release, see `decisions-log.md`). This spec fixes the key to `teams/{teamId}/releases/{chapterReleaseId}/{type}/{pageNumber}_{filename}`.

## 2. Out of Scope

- The HTTP upload endpoint (pre-signed URL) — that's PROD-004 (SPEC-42)
- File type/size validation — also PROD-004
- CDN/caching strategy for public images

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given `NODE_ENV=production`
When a use case calls `storageAdapter.upload(...)` via injection of the `STORAGE_ADAPTER` token
Then `R2StorageAdapter` is used automatically, with the use case unaware of which concrete implementation is behind it
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Deleting a nonexistent file | `LocalStorageAdapter.delete(key)` with a key that doesn't exist | call | doesn't throw — idempotent operation |
| `exists()` for a nonexistent key | any adapter | `exists(key)` | returns `false`, never throws |

### 3.3 Edge Cases

- `buildAssetKey` sanitizes the filename to URL/filesystem-safe characters (`[^a-zA-Z0-9._-]` → `_`), always lowercase
- `pageNumber` is zero-padded (`001`, `002`...) for correct lexicographic ordering in the bucket
- The key doesn't include a version — re-uploading the same `(chapterReleaseId, type, pageNumber)` overwrites the previous object in the bucket

## 4. Contract

### 4.1 Endpoint / Event

_N/A — internal infrastructure module, no own HTTP endpoint (consumed by PROD-004 in SPEC-42)._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

```typescript
interface UploadOptions {
  key: string
  body: Buffer | ReadableStream
  contentType: string  // 'image/jpeg' | 'image/png' | 'image/webp'
  metadata?: Record<string, string>
}
```

### 4.4 Response (Success)

```typescript
interface UploadResult {
  url: string
  key: string
}
```

### 4.5 Response (Errors)

_N/A — storage errors propagate as native SDK exceptions (S3/filesystem), handled by the calling use case, not by this module._

## 5. Acceptance Criteria

- [ ] `LocalStorageAdapter.upload()` creates a file in `./uploads/` with no cloud credentials needed
- [ ] `LocalStorageAdapter.delete()` is idempotent
- [ ] `R2StorageAdapter` uses `@aws-sdk/client-s3` pointing at the R2 endpoint
- [ ] `buildAssetKey({ teamId, chapterReleaseId, assetType: 'raw', pageNumber: 1, filename: 'My Page 1!.jpg' })` → `teams/{teamId}/releases/{chapterReleaseId}/raw/001_my_page_1_.jpg`
- [ ] `StorageModule` injects `LocalStorageAdapter` in development/test and `R2StorageAdapter` in production, via `env.NODE_ENV`
- [ ] No feature module imports `R2StorageAdapter`/`LocalStorageAdapter` directly — always via the `STORAGE_ADAPTER` token
- [ ] `getSignedUrl()` in production expires exactly at the specified time
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — integration test of `LocalStorageAdapter` against the real filesystem
- [ ] E2E test for endpoint (if applicable) — N/A (no own endpoint)

## 6. Implementation Notes

- Corrected asset key: `teams/{teamId}/releases/{chapterReleaseId}/{assetType}/{pageNumber:000}_{sanitizedFilename}` — no version segment (see correction note above)
- `assetType` follows the enum from `docs/domain-model.md` §4 (Production Context): `raw | cleaned | redraw | translated_text | typeset | final`
- Depends on decision D-02 (Cloudflare R2 as storage), already resolved — see `docs/adr/`
