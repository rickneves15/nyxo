# SPEC-42: Asset upload — pre-signed URLs + R2 (backend)

**Status:** Ready
**Context:** `production`
**Related ClickUp task:** https://app.clickup.com/t/868k851ne
**Related docs:** `docs/domain-model.md` §4, `SPEC-16-storage-adapter.md`

---

## 1. Context

Uploading assets (processed pages) via pre-signed R2 URLs, so large files never pass through the NestJS server. Consumes the `StorageAdapter` from SPEC-16.

## 2. Out of Scope

- The `StorageAdapter` itself (SPEC-16)
- Upload UI (SPEC-59/FE-PROD-006)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a ChapterRelease in production
When the client requests an upload-url, PUTs directly to R2, and confirms
Then the Asset is registered with the correct fileUrl and shows up in the listing
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| No serie role | user has no role on the series | `upload-url` | 403 |
| Key doesn't exist in R2 | confirmation with a `key` that was never actually sent | `POST /assets` | 422 "File not found" |
| Invalid type | `type` outside the enum | any call | 422 |

### 3.3 Edge Cases

- `uploadUrl` expires in exactly 5 minutes
- Re-uploading the same `(pageNumber, type)` replaces the previous asset — no duplication; the old file is removed from R2 asynchronously (a cleanup job, doesn't block the response)
- Confirmation makes a `HEAD` request to R2 before creating the record — never blindly trusts that the client actually uploaded the file

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/releases/:releaseId/assets/upload-url
POST /v1/releases/:releaseId/assets
GET /v1/releases/:releaseId/assets
DELETE /v1/assets/:id
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| user with a serie-scoped role on the release's series | ✅ upload/confirmation |
| project_leader or team_admin | ✅ delete |

### 4.3 Request

```typescript
// upload-url
{ pageNumber: number, type: 'raw' | 'cleaned' | 'typeset' | 'final' }
// confirmation
{ pageNumber: number, type: string, key: string }
```

### 4.4 Response (Success)

```json
{ "data": { "uploadUrl": "https://...", "key": "teams/.../raw/001_....jpg", "expiresIn": 300 } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 403 | FORBIDDEN | no serie role |
| 422 | VALIDATION_ERROR | `key` not found in R2, or invalid `type` |

## 5. Acceptance Criteria

- [ ] `upload-url` with no serie role → 403
- [ ] `uploadUrl` expires in 5 minutes
- [ ] Confirming with a nonexistent `key` in R2 → 422
- [ ] Re-uploading the same `(pageNumber, type)` → replaces, doesn't duplicate
- [ ] `GET /assets` ordered by `pageNumber`
- [ ] Deleting an asset → removes the record + fires an async cleanup in R2
- [ ] Invalid type → 422
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — full flow with `LocalStorageAdapter` (SPEC-16) against the test database/storage
- [ ] E2E test for endpoint (if applicable) — upload-url → confirmation → listing via supertest

## 6. Implementation Notes

- Uses `IStorageAdapter` (the `STORAGE_ADAPTER` token) from SPEC-16 — never couples directly to `@aws-sdk/client-s3`
- The asset key follows the corrected format from SPEC-16: `teams/{teamId}/releases/{chapterReleaseId}/{type}/{pageNumber:000}_{filename}`
- The async cleanup job can use BullMQ (a simple queue, no special priority)
