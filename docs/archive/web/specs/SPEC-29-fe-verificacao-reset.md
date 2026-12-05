# SPEC-29: Email verification + password reset (screens)

**Status:** Ready
**Route group:** `(auth)`
**Related ClickUp task:** https://app.clickup.com/t/868jjtcdk
**Related docs:** —

---

## 1. Context

Three screens: the email-verification landing page (auto-submits the token), the password-reset request, and new-password confirmation.

## 2. Out of Scope

- Verification backend (SPEC-18) / reset (SPEC-22)
- Registration/login screens (SPEC-27/28)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a user clicks the verification link received by email
When the /verify-email?token= page mounts
Then the API is called automatically, and on success shows a confirmation with a login button
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Invalid verification token | expired/used link | `/verify-email` | clear message + option to request a new link |
| Invalid reset token | expired reset link | `/reset-password` mounts | redirect to `/forgot-password?error=link_expired`, without showing the form |
| Nonexistent email on forgot-password | any email | submit | same generic success message (security) |

### 3.3 Edge Cases

- `/verify-email` requires no click from the user — it fires the call automatically on mount
- `/reset-password` silently validates the token before showing the form — if invalid, it never gets to show the password fields
- A user who's already logged in trying to access any of these three routes → redirect to the appropriate dashboard

## 4. Contract

### 4.1 Route

```
/verify-email
/forgot-password
/reset-password
```

### 4.2 API Dependencies

```
POST /v1/auth/verify-email
POST /v1/auth/password-reset/request
POST /v1/auth/password-reset/confirm
```

### 4.3 Props / Params

_Query param `token` on `/verify-email` and `/reset-password`._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Verifying | `/verify-email` mounts | "Verifying your email..." spinner |
| Verify Success | 200 from the API | confirmation + "Go to login" button |
| Verify Error | invalid/used token | message + option to request a new link |
| Forgot Default | `/forgot-password` | empty email field |
| Forgot Success | submit (always) | generic message + 60s cooldown |
| Reset Loading | `/reset-password` mounts | silent token validation |
| Reset Form | valid token | new-password fields |
| Reset Success | 200 from the API | confirmation + 3s redirect countdown |

## 5. Acceptance Criteria

- [ ] `/verify-email` calls the API automatically on mount, with no interaction
- [ ] Invalid verification token → message + resend option
- [ ] `/forgot-password` always shows success, even for an unregistered email
- [ ] 60s resend cooldown, with a visual counter
- [ ] `/reset-password` never shows the form if the token is already invalid (redirects first)
- [ ] New password uses the same strength Zod schema as registration (SPEC-27)
- [ ] Successful reset → message + automatic redirect to `/login` after 3s, with a visible countdown
- [ ] An already-authenticated user is redirected away from these 3 routes
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- The 3 screens share the same `features/auth/schemas/register.schema.ts` for password validation (reuse from SPEC-27, don't duplicate)
- None of these screens store the URL `token` in state beyond what's needed for the call — don't persist it in localStorage
