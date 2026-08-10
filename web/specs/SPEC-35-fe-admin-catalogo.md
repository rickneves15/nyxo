# SPEC-35: Admin — catalog management and corrections

**Status:** Ready
**Route group:** `(admin)`
**Related ClickUp task:** https://app.clickup.com/t/868jjtcf0
**Related docs:** —

---

## 1. Context

`platform_admin` panel for Serie/Chapter CRUD and processing the correction queue — consumes SPEC-30/31/32.

## 2. Out of Scope

- Backend (SPEC-30/31/32)
- Approval of `ScanlatorApplication`/`TeamCreationRequest` (separate admin screens, outside the current Build Sequence)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a platform_admin fills out the new-Serie form with all required fields
When they submit
Then the Serie is created and they're redirected to that series's chapter-management screen
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Non-admin accesses `/admin/*` | reader/scanlator user | navigates to any admin route | redirect to `/login` (or 403 if already logged in with no privilege) |
| Empty correction queue | no pending corrections | `/admin/corrections` | empty state "No pending corrections" |
| Malformed CSV | a row with a missing column | bulk import | error pointing at the specific row, without aborting the previously valid rows |

### 3.3 Edge Cases

- Cover upload: immediate client-side preview (before submit) via `URL.createObjectURL`, without waiting for a round-trip
- Rejecting a correction requires a reason — the inline input appears only on clicking "Reject", it doesn't clutter the UI by default
- A chapter created inline in the table doesn't reload the whole page — the new row appears in the correct position immediately

## 4. Contract

### 4.1 Route

```
/admin/catalog
/admin/catalog/series/new
/admin/catalog/series/[serieId]/edit
/admin/catalog/series/[serieId]/chapters
/admin/corrections
```

### 4.2 API Dependencies

```
GET/POST/PATCH/DELETE /v1/admin/series
GET/POST/PATCH/DELETE /v1/admin/series/:serieId/chapters
POST /v1/admin/series/:serieId/cover
GET/PATCH /v1/admin/correction-requests
```

### 4.3 Props / Params

_`serieId` (UUID) on the edit/chapters routes._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Form Default | new Serie / loaded edit | empty or filled fields |
| Form Validating | required field empty on submit | inline error on the field |
| Uploading Cover | file selected | preview + progress |
| Chapters Empty | Serie with no chapters | empty state + "Add chapter" CTA |
| Corrections Empty | empty queue | "No pending corrections" |
| Corrections List | corrections loaded | cards with Approve/Reject |
| Reject Input | click on "Reject" | required inline textarea |

## 5. Acceptance Criteria

- [ ] Non-admin → redirect/403 on any `/admin/*` route
- [ ] Real-time validation on the Serie form's required fields
- [ ] Immediate cover preview, working drag-and-drop (with a click fallback)
- [ ] Multi-select of genres with internal search
- [ ] Add chapter inline with no page reload
- [ ] CSV import: error points at the specific row, valid rows aren't discarded
- [ ] Approving a correction → card removed with animation, queue counter updates
- [ ] Rejecting with no reason → confirmation blocked
- [ ] Empty queue → clear empty state
- [ ] Responsive: works at 375px viewport (chapter table becomes stacked cards on mobile)
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- The chapters table uses inline editing (a cell becomes an input on click), not a per-chapter modal — reduces friction for admins registering many chapters in sequence
- CSV import is a "bonus if feasible" in the original task — can slip to a following iteration if time is tight, manual entry covers the critical path
- Form components (Select, Toggle, Multi-select) come from the already-standardized Design System (Shadcn/ui), with no custom styling on this screen
