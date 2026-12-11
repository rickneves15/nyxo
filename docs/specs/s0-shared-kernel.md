# S0-Shared — Shared Kernel (Core Domain Primitives)

- **Status:** Approved as part of S0 foundation on 2026-12-11.
- **Pilot journey:** J1 — Setup and seed. This spec defines the pure-domain primitives used by every bounded context.
- **Sources:** [S0 Foundation](s0-foundation.md), [ADR-003](../adr/ADR-003-drizzle-over-prisma.md), [ADR-006](../adr/ADR-006-uuid-v7.md), legacy [SPEC-08](../archive/api/specs/SPEC-08-core-entities-either.md) (superseded).

---

## Problem statement

Every bounded context needs a common foundation: entity identity, value objects, functional error handling, and aggregate root mechanics. The legacy SPEC-08 documented UUID v4 and an older project structure. The reconstruction standardizes on UUID v7, strict TypeScript, and the four-layer DDD architecture.

---

## Solution

Define the **shared kernel** (`packages/types/src/` + `apps/api/src/core/`) as a pure-TypeScript library with zero framework dependencies. It exports:

1. **`UniqueEntityID`** — Value object wrapping UUID v7 (time-ordered, RFC 9562).
2. **`ValueObject`** — Base class for immutable value objects with structural equality.
3. **`Entity` / `AggregateRoot`** — Base classes for domain entities with identity-based equality and domain event collection.
4. **`Either<L, R>`** — Functional result type for use-case error handling (no exceptions).
5. **`AppError` hierarchy** — Typed domain errors (`NotFoundError`, `ValidationError`, `UnauthorizedError`, `ForbiddenError`, `ConflictError`).

All bounded contexts consume this via `@nyxo/types` (value objects) and `@/core` (entities, Either, errors).

---

## User stories

1. As a domain modeler, I want a single `UniqueEntityID` implementation so that all entities share the same identity semantics and UUID version.
2. As a use-case author, I want `Either<AppError, T>` so that error handling is explicit, type-safe, and does not use exceptions for control flow.
3. As a reviewer, I want the shared kernel to have 100% unit test coverage so that the foundation is trustworthy.

---

## Implementation decisions

### UniqueEntityID (UUID v7)

- **Location:** `packages/types/src/value-objects/unique-entity-id.ts`
- **Generation:** `UniqueEntityID.create()` → `uuid.v7()` (RFC 9562, time-ordered, millisecond precision).
- **Insert defaults:** Drizzle UUID primary keys use `$defaultFn` with `UniqueEntityID.create()`. This runs in the application when an insert omits the ID. Direct SQL inserts must provide an ID explicitly.
- **Validation:** `UniqueEntityID.createFromString()` accepts any non-empty string (v4, v7, or other); the domain does not enforce version on input, only on generation.

### ValueObject

- **Location:** `packages/types/src/value-objects/value-object.ts`
- **Equality:** Structural (deep comparison of `props`).
- **Immutability:** `props` is `readonly`; no setters.

### Entity / AggregateRoot

- **Location:** `apps/api/src/core/entities/` (or `packages/types` if shared with web)
- **Identity:** `Entity` holds a private `_id: UniqueEntityID`. `equals()` compares by ID only.
- **Domain events:** `AggregateRoot` adds `domainEvents: DomainEvent[]`, `addEvent()`, `clearEvents()`.
- **No framework deps:** Pure TypeScript; no NestJS, Drizzle, or RxJS imports.

### Either<L, R>

- **Location:** `apps/api/src/core/either.ts`
- **API:** `left(value: L)`, `right(value: R)`, `.isLeft()`, `.isRight()`, `.value` (narrowed by type guard).
- **Usage:** Every use case returns `Promise<Either<AppError, T>>`. Controllers unwrap and map to HTTP responses.

### AppError hierarchy

- **Location:** `apps/api/src/core/errors/`
- **Base:** `abstract class AppError extends Error { readonly code: string; readonly statusCode: number }`
- **Concrete errors:**
  - `NotFoundError` — 404, `NOT_FOUND`
  - `ValidationError` — 422, `VALIDATION_ERROR`, optional `fields: { field, message }[]`
  - `UnauthorizedError` — 401, `UNAUTHORIZED`
  - `ForbiddenError` — 403, `FORBIDDEN`
  - `ConflictError` — 409, `CONFLICT`
- **Pattern:** `switch (error.constructor.name)` in controllers; no `instanceof` on abstract base.

---

## Scenarios and acceptance criteria

| Scenario | Expected result |
|---|---|
| `UniqueEntityID.create()` | Returns a valid UUID v7 string (regex: `^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$` with variant bits). |
| `UniqueEntityID.createFromString('valid-v4')` | Accepts and wraps the string; no version enforcement on input. |
| `UniqueEntityID.createFromString('')` | Throws `Error('UniqueEntityID cannot be empty')`. |
| `Entity.equals(other)` | `true` iff both are `Entity` and `_id.value === other._id.value`. |
| `AggregateRoot.clearEvents()` | Empties the `domainEvents` array. |
| `Either.right(42).isRight()` | `true`; `.value === 42` (TypeScript narrows). |
| `Either.left(new NotFoundError('X')).isLeft()` | `true`; `.value.statusCode === 404`, `.value.code === 'NOT_FOUND'`. |
| `ValidationError` with `fields` | `.value.fields` is `{ field: string; message: string }[]`. |
| Barrel export | All symbols importable from `@nyxo/types` (value objects) and `@/core` (entities, Either, errors). |
| Zero external deps in kernel | No `import` of NestJS, Drizzle, RxJS, or `uuid` (except in `unique-entity-id.ts` implementation). |

---

## Testing decisions

- **Unit tests:** 100% coverage on `unique-entity-id.ts`, `value-object.ts`, `entity.ts`, `aggregate-root.ts`, `either.ts`, and all error classes.
- **No integration/E2E:** Pure logic, no I/O.
- **Test location:** Co-located `*.spec.ts` files next to source.

---

## Out of scope

- Domain event dispatcher/handler registration (belongs in infrastructure or a separate core module).
- Concrete per-context errors (e.g., `ChapterNotFoundError`) — only the base hierarchy here.
- Pagination types (`PaginationParams`, `PaginatedResult<T>`) — defined in application layer per context.
- Repository interfaces — defined in each bounded context's `enterprise/` layer.

---

## Rationale for UUID v7

See [ADR-006](../adr/ADR-006-uuid-v7.md). Summary: time-ordered IDs improve database index locality, cursor pagination, and debuggability. Generated solely by the application layer; database has no default.

---

## Legacy references

- Supersedes `docs/archive/api/specs/SPEC-08-core-entities-either.md` (which documented UUID v4 via `crypto.randomUUID()`).
- The old `src/core/` structure from the legacy API repo maps to the new `apps/api/src/core/` + `packages/types/`.
