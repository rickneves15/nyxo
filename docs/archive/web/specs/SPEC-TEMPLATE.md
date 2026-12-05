# SPEC-{ID}: {Title}

**Status:** Draft | Ready | In Progress | Done
**Route group:** `(auth)` | `(reader)` | `(production)` | `(team)` | `(admin)`
**Related ClickUp task:** {link}
**Related docs:** `prd-web.md` §{section}, `prd-api.md` §{section} (if consuming new endpoint)

---

## 1. Context

<!--
Why does this page/component exist? What user journey does it serve?
Reference the relevant prd-web.md section. 2-4 sentences.
-->

## 2. Out of Scope

<!--
Explicit boundaries. What this spec does NOT cover, even if related.
-->

- 

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given {precondition — e.g., user is authenticated as team_admin}
When {action — e.g., user clicks "Invite Member"}
Then {expected result — e.g., dialog opens with email input}
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| {name} | {precondition} | {action} | {UI result — error message, empty state, etc.} |

### 3.3 Edge Cases

<!--
Loading states, race conditions, optimistic update rollback, realtime conflicts.
-->

- 

## 4. Contract

### 4.1 Route

```
{method group} {path}
```

### 4.2 API Dependencies

| Endpoint | Used For |
|----------|----------|
| `{METHOD} /v1/{path}` | |

### 4.3 Props / Params

```typescript
interface PageProps {
  params: { /* ... */ }
}
```

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Loading | | |
| Empty | | |
| Error | | |
| Success | | |

## 5. Acceptance Criteria

- [ ] 
- [ ] 
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

<!--
Which components/hooks from spec-web.md structure are involved,
which Zod schema, any deviations.
-->

- 
