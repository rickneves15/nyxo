# SPEC-61: Browse + Serie detail

**Status:** Ready
**Route group:** `(reader)`
**Related ClickUp task:** https://app.clickup.com/t/868k8n8yw
**Related docs:** `web/docs/prd-web.md` §3.1–§3.2

---

## 1. Context

Public content discovery: a series grid and a Serie detail page. **This task absorbed `[34] FE-CAT-001`** (a duplicate found during this audit session — the same screen, created in an earlier session in the Design System list; `[34]` was marked superseded in ClickUp).

## 2. Out of Scope

- Release picker (SPEC-62)
- Reader core (SPEC-63/64)
- Catalog admin (SPEC-35)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a public Serie with chapters in multiple languages/teams
When the reader searches on /browse and visits the Serie
Then they see full metadata, related series, and the chapter list with an indicator of how many translations each one has
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Search with no results | a query with no match | `/browse` | "No series found" + a correction CTA |
| Cover fails to load | broken image URL | any screen | fallback with the title's initial |
| Serie with no translation at all | no public release | `/series/[serieId]` | grayed-out chapters, "No translation published yet" |

### 3.3 Edge Cases

- A chapter with 1 release → jumps straight to the reader; with 2+ → opens the release picker (SPEC-62)
- "Related Series" disappears entirely with no `SerieRelationship`
- Synopsis truncates at 3 lines with "See more"/"See less"

## 4. Contract

### 4.1 Route

```
/browse
/series/[serieId]
```

### 4.2 API Dependencies

```
GET /v1/series
GET /v1/series/:serieId
GET /v1/series/:serieId/chapters
```

### 4.3 Props / Params

_`serieId` (UUID) on `/series/[serieId]`; `/browse` filters via query string._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Browse Skeleton | initial load | 6–12 skeleton cards |
| Browse Empty | search with no result | message + correction CTA |
| Browse Populated | results loaded | grid with "Load more" |
| Serie Detail | series page loaded | header + related + chapters |
| Chapter No Translation | chapter with no release | grayed-out row, no link |

## 5. Acceptance Criteria

- [ ] `/browse` never lists a series with `isPublic=false`
- [ ] Search debounced at 300ms, cancels in-flight requests
- [ ] Combinable filters, reflected in the URL
- [ ] Skeleton with no layout shift
- [ ] Empty state with a correction CTA, not generic
- [ ] Cover fallback with the title's initial
- [ ] Chapter with 1 release → skips the release picker; 2+ → opens it (SPEC-62)
- [ ] "Related Series" disappears with no relationship
- [ ] Expandable synopsis works
- [ ] Correct chapter ordering (decimals, specials by `sortOrder`)
- [ ] Responsive: 3 columns desktop / 2 tablet / 1 mobile
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- Consolidation of two ClickUp tasks during this session — see the decisions log, if applicable, for the record of this merge
