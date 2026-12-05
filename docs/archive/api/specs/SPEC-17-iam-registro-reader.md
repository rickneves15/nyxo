# SPEC-17: User registration (reader) — backend

**Status:** Ready
**Context:** `identity`
**Related ClickUp task:** https://app.clickup.com/t/868jjpc6m
**Related docs:** `docs/domain-model.md` §2 (Identity Context)

---

## 1. Context

Self-registration endpoint for readers (`userType = reader`), with no approval — creates `User` + `UserProfile` in the same transaction and triggers email verification (SPEC-18 consumes the event).

## 2. Out of Scope

- Email verification itself (SPEC-18)
- Login (SPEC-19)
- Scanlator registration (a separate application flow, SPEC-25)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given an email that isn't registered yet
When POST /v1/auth/register with a valid email, a strong password, and a valid displayName
Then User is created with status 'pending_verification', UserProfile is created in the same transaction, and UserRegisteredEvent is fired
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Email already exists (any case) | `USER@Example.com` already registered | registering with `user@example.com` | 409 `EMAIL_ALREADY_EXISTS` |
| Weak password | password with no uppercase letter | registration | 422, `password` field |
| Short displayName | 1 character | registration | 422, `displayName` field |
| Rate limit | 21st attempt from the same IP in 15 min | registration | 429 |

### 3.3 Edge Cases

- The email is normalized (`toLowerCase().trim()`) **before** checking for duplicates — `USER@X.com` and `user@x.com` are the same
- The error message must not reveal whether the account exists but is `deleted` — use the same generic response
- `UserProfile` is created in the **same transaction** as `User` — full rollback on failure

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/auth/register
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| guest | ✅ (`@Public()`) |

### 4.3 Request

```typescript
{
  email: string        // valid, max 320 chars
  password: string     // min 8, 1 uppercase, 1 number, 1 special character
  displayName: string  // 2-100 chars
}
```

### 4.4 Response (Success)

```json
{ "data": { "message": "verification_email_sent" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 409 | EMAIL_ALREADY_EXISTS | email already registered |
| 422 | VALIDATION_ERROR | weak password or invalid displayName |
| 429 | TOO_MANY_REQUESTS | > 20 req/15min from the same IP |

## 5. Acceptance Criteria

- [ ] `POST /v1/auth/register` with valid data → 201, `UserRegisteredEvent` fired
- [ ] Duplicate email (any case) → 409 `EMAIL_ALREADY_EXISTS`
- [ ] Password with no uppercase/number/special char → 422 on the `password` field
- [ ] `displayName` with 1 char → 422 on the `displayName` field
- [ ] Password never appears in logs (Pino redact, see SPEC-09)
- [ ] Password always hashed with bcrypt rounds=12
- [ ] `user.status = 'pending_verification'` on creation
- [ ] `UserProfile` created in the same transaction (rollback on failure)
- [ ] Rate limit: 20 req/15min/IP, 21st → 429
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — `DrizzleUserRepository.saveWithProfile` against the test database
- [ ] E2E test for endpoint (if applicable) — full flow via supertest

## 6. Implementation Notes

- Module structure: `domains/identity/{enterprise,application,infra,presentation}` — the pattern followed by every backend module
- `username` auto-generated from `displayName` (slugify + numeric suffix on collision)
- `BcryptHashService` implements `IHashService` (an interface in the domain) — the use case never imports `bcrypt` directly
- A Zod schema (`registerReaderSchema`) shared between HTTP validation and the use case's DTO
