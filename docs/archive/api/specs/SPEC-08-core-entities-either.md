# SPEC-08: Base entities and the Either pattern (Core Shared Kernel)

**Status:** Ready
**Context:** `shared` (`src/core/`, consumed by all bounded contexts)
**Related ClickUp task:** https://app.clickup.com/t/868jj87ab
**Related docs:** —

---

## 1. Context

`src/core/` is the shared kernel: `Entity`/`AggregateRoot`, `UniqueEntityID`, the `Either<L,R>` monad for functional error handling, and the `AppError` hierarchy. It is pure TypeScript, with zero dependency on NestJS/Drizzle — testable in isolation and used by absolutely every bounded context.

## 2. Out of Scope

- `DomainEvents` dispatcher / handler registration (lives in CORE-002 alongside logger/utilities, or may be treated as part of this one — see Implementation Notes)
- Concrete error implementations per bounded context (e.g., `ChapterNotFoundError`) — only the base hierarchy here

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a use case function returns Either<AppError, T>
When the caller checks `.isRight()`
Then TypeScript narrows the type to `Right<L, T>` and `.value` is of type `T`, with no manual type assertion
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Entity not found | use case doesn't find a record | returns `left(new NotFoundError('Chapter'))` | `.isLeft()` is `true`, `.value.statusCode === 404` |
| Field validation | invalid data in an operation | `ValidationError` built with `fields` | `.value.fields` is an array of `{ field, message }` |

### 3.3 Edge Cases

- `UniqueEntityID()` with no argument generates a UUID v4 via `crypto.randomUUID()` — no external lib needed
- `Entity.equals()` compares by identity (`_id`), never by structural equality of `props`
- `AggregateRoot` keeps a private `domainEvents` list; `clearEvents()` must be called after dispatch to avoid reprocessing events

## 4. Contract

### 4.1 Endpoint / Event

_N/A — internal library, no HTTP endpoint or own domain event (only the `DomainEvent` interface that other events implement)._

### 4.2 Auth & Permissions

_N/A_

### 4.3 Request

_N/A_

### 4.4 Response (Success)

_N/A_

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 404 | NOT_FOUND | `NotFoundError` |
| 401 | UNAUTHORIZED | `UnauthorizedError` |
| 403 | FORBIDDEN | `ForbiddenError` |
| 409 | CONFLICT | `ConflictError` |
| 422 | VALIDATION_ERROR | `ValidationError` (with optional `fields`) |

## 5. Acceptance Criteria

- [ ] 100% coverage on `core/either.ts` (isLeft/isRight/type narrowing)
- [ ] `Entity.equals()` compares by ID, not by reference
- [ ] `AggregateRoot.clearEvents()` clears the events array
- [ ] `UniqueEntityID()` with no argument produces a valid UUID v4; with an argument, preserves the value
- [ ] `NotFoundError` has `statusCode = 404` and `code = 'NOT_FOUND'` (same pattern for the other errors in §4.5)
- [ ] `ValidationError` accepts an optional `fields` (array of `{ field, message }`)
- [ ] All exports accessible via `@/core` (barrel export)
- [ ] Zero imports of NestJS, Drizzle, or any external lib in this module
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — N/A (pure module, no I/O)
- [ ] E2E test for endpoint (if applicable) — N/A

## 6. Implementation Notes

- `PaginationParams`/`PaginatedResult<T>` use cursor-based pagination (`limit` default 24, max 100; `cursor` opaque in base64) — the standard for all listings in the project
- `AppError` is abstract; each concrete error defines `code` and `statusCode` as readonly properties, not via constructor param — keeps the switch/case-by-`error.constructor.name` pattern used in controllers
- Single barrel export in `core/index.ts` — all external consumption goes through `@/core`, never importing internal files directly
