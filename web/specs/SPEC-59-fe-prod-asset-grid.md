# SPEC-59: Asset Grid + upload flow (pre-signed R2)

**Status:** Ready
**Route group:** `(production)`
**Related ClickUp task:** https://app.clickup.com/t/868k8m0bz
**Related docs:** `SPEC-42-prod-asset-upload.md`

---

## 1. Context

The Release Workspace's "Assets" tab: a grid by page number × asset type, with direct upload to R2 via a pre-signed URL.

## 2. Out of Scope

- Upload backend (SPEC-42)
- The Release Workspace shell (SPEC-58)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given an empty grid cell (page 5, type 'cleaned')
When the user selects a valid file
Then the upload follows the 3 steps (upload-url → PUT to R2 → confirmation) and the cell becomes a thumbnail with no reload
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| File > 50MB | large-file selection | before step 1 | blocked with a clear message |
| Unsupported type | a file outside jpeg/png/webp | selection | blocked in the picker and revalidated |
| Confirmation fails (422) | file not found in R2 | step 3 | clear message + retry with no reselecting |

### 3.3 Edge Cases

- Re-uploading the same `(pageNumber, type)` on an unpublished release silently replaces it
- Re-uploading on a `published` release → a correction-cycle warning before proceeding

## 4. Contract

### 4.1 Route

```
/releases/[releaseId] — Assets tab
```

### 4.2 API Dependencies

```
POST /v1/releases/:releaseId/assets/upload-url
POST /v1/releases/:releaseId/assets
GET /v1/releases/:releaseId/assets
DELETE /v1/assets/:id
```

### 4.3 Props / Params

_`releaseId` (UUID)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Grid Empty Cell | page/type with no asset | upload button |
| Uploading | file selected | real progress bar |
| Grid Filled | asset confirmed | thumbnail |
| Lightbox | click on a thumbnail | enlarged preview |
| Correction Warning | published release, re-upload | warning modal |

## 5. Acceptance Criteria

- [ ] Grid renders every page × type combination
- [ ] File > 50MB blocked before step 1
- [ ] Invalid type blocked in the picker and revalidated
- [ ] Progress bar reflects the real upload to R2
- [ ] Confirmation failure → clear message + retry with no reselecting
- [ ] Re-upload on an unpublished release silently replaces it
- [ ] Re-upload on a published release → correction warning before confirming
- [ ] Click on a thumbnail → lightbox
- [ ] Responsive: works at 375px viewport (grid becomes a scrollable list)
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- The 3-step upload exactly as defined in SPEC-42's contract — no file passes through the Next.js/NestJS server
