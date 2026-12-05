# SPEC-62: Release picker

**Status:** Ready
**Route group:** `(reader)`
**Related ClickUp task:** https://app.clickup.com/t/868k8n91a
**Related docs:** `SPEC-49-read-release-discovery.md`

---

## 1. Context

An intermediate screen shown only when a canonical chapter has more than one public release available.

## 2. Out of Scope

- Browse/Serie detail (SPEC-61)
- Reader core (SPEC-63/64)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a chapter with releases in 2 languages, one of them with 2 teams
When the reader visits /series/[serieId]/chapter/[chapterNumber]
Then they see the options grouped by language, each with a team/relative date
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Direct link with only 1 option | direct/shared access | page loads | redirects straight to the reader, without showing the screen |
| Chapter with no public release | a direct link to an unpublished chapter | access | 404 |

### 3.3 Edge Cases

- A language with multiple teams ordered by `publishedAt DESC`
- Mobile: sections stacked vertically instead of tabs

## 4. Contract

### 4.1 Route

```
/series/[serieId]/chapter/[chapterNumber]
```

### 4.2 API Dependencies

```
GET /v1/series/:serieId/chapters/:chapterNumber/releases
```

### 4.3 Props / Params

_`serieId` (UUID), `chapterNumber` (string)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Loading | loading | skeleton |
| Redirect | only 1 option | navigates directly, without rendering the list |
| List | 2+ options | grouped by language/team |
| Not Found | no public release | 404 |

## 5. Acceptance Criteria

- [ ] Never renders with only 1 total option — redirects directly (protection against a direct link)
- [ ] Selecting a release → navigates to `/chapter/[chapterReleaseId]`
- [ ] Multiple teams ordered by `publishedAt DESC`
- [ ] No public release → the page itself 404s
- [ ] Mobile: stacked sections, not horizontal tabs
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- Same data source as the Release Switcher (SPEC-65) — consider a shared component for the grouped list
