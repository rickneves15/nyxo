# SPEC-65: Release switcher + top/bottom bars + settings panel

**Status:** Ready
**Route group:** `(reader)`
**Related ClickUp task:** https://app.clickup.com/t/868k8n950
**Related docs:** `SPEC-49-read-release-discovery.md`, `docs/decisions-log.md` #0012

---

## 1. Context

UI elements shared by both readers (SPEC-63 pages/western and SPEC-64 long_strip): top bar, bottom bar, release switcher, and settings panel.

## 2. Out of Scope

- The reader core itself (SPEC-63/64)
- Library (SPEC-66)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a reader reading an English release from Team A
When they open the Release Switcher and pick the Spanish version from Team C
Then they navigate to the new release, always restarting at page 1
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Guest tries to favorite | not logged in | clicks the button | hidden or disabled with a "please log in" tooltip |
| Guest tries to report | not logged in | clicks "Report" | login prompt, never the form |

### 3.3 Edge Cases

- Top/bottom bar auto-hides after ~2s of inactivity
- A reading-direction override applies only to the current session, doesn't persist
- Favoriting is an optimistic update, without waiting for a round-trip

## 4. Contract

### 4.1 Route

```
Shared elements inside /chapter/[chapterReleaseId] (SPEC-63/64)
```

### 4.2 API Dependencies

```
GET /v1/series/:serieId/chapters/:chapterNumber/releases
PUT /v1/series/:serieId/favorite
POST /v1/reports
```

### 4.3 Props / Params

_Receives `chapterReleaseId`/`serieId`/`chapterNumber` from the parent reader (SPEC-63/64)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Bars Visible | recent interaction | bars visible |
| Bars Hidden | ~2s with no interaction | bars hidden |
| Switcher Open | click "Switch" | dropdown grouped by language/team |
| Settings Open | click "Settings" | direction/zoom/fit/report panel |
| Report Blocked (guest) | guest clicks Report | login prompt |

## 5. Acceptance Criteria

- [ ] Bars disappear after ~2s of inactivity and reappear on interaction, in both readers
- [ ] Release Switcher lists the same aggregation as the release picker (SPEC-62), with the current one marked
- [ ] Switching release always resets to page 1
- [ ] Favorite button hidden/disabled for guests
- [ ] Favoriting reflects on the icon immediately (optimistic)
- [ ] Direction override doesn't survive a reload
- [ ] Guest clicking "Report" → login prompt, never the form
- [ ] A logged-in user reporting with no reason → submit button disabled
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- Favoriting consumes `PUT /v1/series/:serieId/favorite` (decision 0012) — no longer a page bookmark
- The switcher component can share the grouped list with SPEC-62 (same data source)
