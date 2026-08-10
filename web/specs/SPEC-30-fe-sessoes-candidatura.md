# SPEC-30: Active sessions + scanlator application

**Status:** Ready
**Route group:** `(auth)` / `(team)` (settings)
**Related ClickUp task:** https://app.clickup.com/t/868jjtcdq
**Related docs:** —

---

## 1. Context

Two screens: active-session management (`/settings/sessions`) and the scanlator application form (`/apply`).

## 2. Out of Scope

- Sessions backend (SPEC-23) / application backend (SPEC-25)
- The admin panel for reviewing applications (lives in the Admin Panel, out of scope here)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given an active, verified reader with no pending application
When they fill out the application form with all valid fields and submit
Then they see the status screen "Application submitted! Review within 5 business days."
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Application already pending | user visits `/apply` | page mounts | shows the status screen, not the form |
| Already a scanlator | `userType = scanlator` | visits `/apply` | redirect to `/dashboard` |
| Not logged in | guest | visits `/apply` or `/settings/sessions` | redirect to `/login?redirect=...` |
| Error loading sessions | network/API failure | `/settings/sessions` | "Couldn't load. [Try again]" |

### 3.3 Edge Cases

- The current session never has an enabled revoke button (or shows a tooltip explaining why)
- Revoking an individual session uses **inline** confirmation (less intrusive); revoking all uses a **modal** (a higher-impact action)
- A revoked session's card disappears with a fade-out, without reloading the whole list

## 4. Contract

### 4.1 Route

```
/settings/sessions
/apply
```

### 4.2 API Dependencies

```
GET /v1/auth/sessions
DELETE /v1/auth/sessions/:sessionId
POST /v1/auth/scanlator-application
```

### 4.3 Props / Params

_N/A — static routes, no dynamic params._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Sessions Loading | `/settings/sessions` mounts | card skeletons |
| Sessions Error | API failure | message + retry |
| Sessions List | data loaded | cards, current session highlighted |
| Apply Blocked (pending) | application already pending | status screen |
| Apply Blocked (scanlator) | already a scanlator | redirect |
| Apply Form | eligible reader | full form |
| Apply Success | 201 from the API | "under review" status screen |

## 5. Acceptance Criteria

- [ ] Current session is visually identified, with no self-revoke option
- [ ] Revoking an individual session uses inline confirmation
- [ ] Revoking all uses a confirmation modal
- [ ] Card removed with an animation after a successful revoke
- [ ] Real-time character counter in the textarea (0/2000)
- [ ] Multi-select of languages with search
- [ ] At least one role required before enabling submit
- [ ] Portfolio URL validated only if filled in (optional field)
- [ ] Existing pending application → status screen, form never appears
- [ ] Guest → redirect to `/login?redirect=/apply`
- [ ] Already-approved scanlator → redirect to `/dashboard`
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- Both screens live under `features/auth/` (sessions) and `features/identity/` or `features/auth/apply/` (application) — the exact organization is up to the implementation, keeping the standard `components/hooks/services` pattern per feature
- The post-application status screen reuses the same visual component regardless of the outcome (pending/approved/rejected), varying only the content — avoids duplicating layout
