# SPEC-{ID}: {Title}

**Status:** Draft | Ready | In Progress | Done
**Context:** `{bounded-context}` (identity / catalog / production / collaboration / publishing / reading)
**Related ClickUp task:** {link}
**Related docs:** `prd.md` §{section}, `domain-model.md` §{section}

---

## 1. Context

<!--
Why does this feature/task exist? What problem does it solve?
Reference the relevant PRD section(s). 2-4 sentences.
-->

## 2. Out of Scope

<!--
Explicit boundaries. What this spec does NOT cover, even if related.
Prevents scope creep during implementation.
-->

- 

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given {precondition}
When {action}
Then {expected result}
```

### 3.2 Error Cases

| Scenario | Given | When | Then |
|----------|-------|------|------|
| {name} | {precondition} | {action} | {error code + message} |

### 3.3 Edge Cases

<!--
Boundary conditions, race conditions, concurrent access, empty states.
-->

- 

## 4. Contract

### 4.1 Endpoint / Event

```
{METHOD} /v1/{path}
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | |
| reader | |
| scanlator | |
| ... | |

### 4.3 Request

```json
{
  "field": "type, constraints"
}
```

### 4.4 Response (Success)

```json
{
  "field": "type"
}
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 400 | VALIDATION_ERROR | |
| 404 | NOT_FOUND | |
| 409 | CONFLICT | |

## 5. Acceptance Criteria

- [ ] 
- [ ] 
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable)
- [ ] E2E test for endpoint (if applicable)

## 6. Implementation Notes

<!--
Decisions already made: which use case, which entities/VOs involved,
which domain events are emitted, any deviations from the standard pattern.
-->

- 
