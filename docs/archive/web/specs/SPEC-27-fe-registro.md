# SPEC-27: Registration screen (reader)

**Status:** Ready
**Route group:** `(auth)`
**Related ClickUp task:** https://app.clickup.com/t/868jjtcd7
**Related docs:** `web/docs/prd-web.md`

---

## 1. Context

Reader self-registration screen, with inline validation and password-strength feedback, consuming `POST /v1/auth/register` (SPEC-17).

## 2. Out of Scope

- Registration backend (SPEC-17)
- Login screen (SPEC-28)
- The verification flow itself — only the post-registration waiting screen here (`/verify-email-sent`); token confirmation is SPEC-29

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given all fields are filled in correctly
When the user submits the form
Then they see the loading state, and on success are redirected to /verify-email-sent with the masked email
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Email already registered | API returns 409 | submit | message with links to "Log in" and "Forgot password" |
| Invalid fields | 422 error from the API | submit | errors mapped per field, same UI as inline validation |
| Double-submit | user clicks twice quickly | second click | blocked — button already disabled while loading |

### 3.3 Edge Cases

- Client-side validation is on-blur, not on-submit — feedback appears as soon as the field loses focus, not only on submit attempt
- The "Create account" button stays disabled while any field is invalid, even before the first submit
- Masked email on `/verify-email-sent` (`jo***@gmail.com`) — never show the full email on that screen

## 4. Contract

### 4.1 Route

```
/register
/verify-email-sent
```

### 4.2 API Dependencies

```
POST /v1/auth/register
```

### 4.3 Props / Params

_N/A — static route, no dynamic params. `/verify-email-sent` receives the masked email via query string or navigation state (not the full email in the URL)._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Default | initial load | empty fields |
| Validating | field loses focus | inline error if invalid |
| Loading | submit fired | button disabled + spinner |
| Success | 201 from the API | redirect to `/verify-email-sent` |
| Error 409 | duplicate email | message with login/reset links |
| Error 422 | API validation | errors per field |

## 5. Acceptance Criteria

- [ ] Valid submit → loading → redirect to `/verify-email-sent`
- [ ] Invalid email → inline error on blur, not on submit
- [ ] Password-strength indicator shows missing criteria in real time
- [ ] Mismatched confirm-password → inline error on blur
- [ ] Invalid fields → "Create account" button stays disabled, no request fired
- [ ] Error 409 → message with a link to login and to password recovery
- [ ] No double-submit possible while loading
- [ ] Correct `autocomplete` (`email`, `new-password`, `name`)
- [ ] Password fields have a show/hide toggle
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible — every field reachable via Tab, associated `label`, `aria-invalid` on errors
- [ ] Dark + light mode verified
- [ ] `/verify-email-sent`: resend with a 60s visual cooldown
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- `register.schema.ts` (client-side Zod) exactly mirrors the backend schema (SPEC-17) — same password rules, same character limits
- `SocialAuthButtons.tsx` ("Continue with Google") just redirects to `GET /v1/auth/google` (SPEC-20) — no OAuth logic of its own on the frontend
- `use-register.ts`: React Query `useMutation`, maps 409/422 errors to specific messages per field/screen
