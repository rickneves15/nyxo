# SPEC-39: Team screens — profile, members, invitations, partnerships

**Status:** Ready
**Route group:** `(team)`
**Related ClickUp task:** https://app.clickup.com/t/868jjtcgh
**Related docs:** —

---

## 1. Context

Team-management screens: public profile, the members/invitations/serie-scoped-roles panel (admin), and partnership management, consuming SPEC-35/36/37.

## 2. Out of Scope

- Backend (SPEC-35/36/37)
- The workflow board / production itself (Phase 8, [54]+)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a team_admin invites an existing scanlator
When the invitation is sent
Then it immediately appears in the "Pending" section (optimistic update), with no reload wait
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Removing the sole team_admin | a team with 1 admin | removal attempt | clear error, action not allowed |
| Invitation for a reader | `/invitations/[token]` accessed by a reader | page mounts | banner "Complete the scanlator application first", not a generic error |
| Expired token | invitation > 7 days old | `/invitations/[token]` | clear message + suggestion to contact the admin |

### 3.3 Edge Cases

- Removing a member with active tasks → a confirmation modal warns how many tasks will be unassigned before confirming
- "Propose Partnership" only appears on the public profile for a `team_admin` of a team **different** from the one being shown
- Accepting a received partnership → the card animates the transition from "Received" to "Active", without reloading the whole list

## 4. Contract

### 4.1 Route

```
/teams/[teamId]
/dashboard/team/members
/dashboard/team/partnerships
/invitations/[token]
```

### 4.2 API Dependencies

```
GET /v1/teams/:teamId
GET/PATCH/DELETE /v1/teams/:teamId/members
POST/DELETE /v1/teams/:teamId/invitations
GET/POST /v1/invitations/:token(/accept)
POST/PATCH/GET /v1/teams/:teamId/partnerships
POST/DELETE /v1/teams/:teamId/series/:serieId/roles
```

### 4.3 Props / Params

_`teamId` (UUID) on team routes; `token` (string) on `/invitations/[token]`._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Profile Public | any visitor | profile with no admin actions |
| Profile Admin View | team_admin of another team | + "Propose Partnership" button |
| Members Table | admin visits `/members` | table with inline-editable roles |
| Remove Confirm | click on "Remove" | modal with the count of affected tasks |
| Invite Sent | invitation sent | appears in "Pending" (optimistic) |
| Partnerships Empty | none exist | empty state per section (active/sent/received) |
| Invitation Blocked (reader) | non-scanlator on the link | explanatory banner |
| Invitation Expired | expired token | message + contact CTA |

## 5. Acceptance Criteria

- [ ] Public profile accessible with no login
- [ ] "Propose Partnership" only visible to a `team_admin` of a different team
- [ ] Member role editable inline (dropdown), no separate modal
- [ ] Removing a member with active tasks → confirmation with a specific count
- [ ] Removing the sole `team_admin` → clear error, action blocked in the UI
- [ ] Invitation sent → optimistic update on the pending list
- [ ] Serie-scoped-roles modal: add/remove with no page reload
- [ ] Accepting a partnership → transition animation between sections
- [ ] `/invitations/[token]` for a reader → specific banner, not a generic error
- [ ] Expired token → clear, actionable message
- [ ] Responsive: works at 375px viewport (members table becomes cards on mobile)
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- The members and partnerships panels live under `features/team/` — `components/hooks/services` by convention
- The serie-scoped-roles modal fetches the list of series where the team already produces something, not the whole catalog — avoids a giant, mostly-useless selector
