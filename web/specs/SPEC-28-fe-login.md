# SPEC-28: Login screen

**Status:** Ready
**Route group:** `(auth)`
**Related ClickUp task:** https://app.clickup.com/t/868jjtcde
**Related docs:** `web/docs/prd-web.md`

---

## 1. Context

Email/password login, Google OAuth, and "remember me", with secure access-token handling (in memory, not localStorage) and automatic refresh via cookie.

## 2. Out of Scope

- Login backend (SPEC-19) / OAuth (SPEC-20)
- Registration screen (SPEC-27)

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given valid credentials
When the user submits the login form
Then they are redirected based on userType (reader → /browse, scanlator → /dashboard, platform_admin → /admin), or to the original route if they came from a protected redirect
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Wrong credentials | 401 from the API | submit | "Incorrect email or password" — generic, doesn't specify which field |
| Email not verified | 403 `EMAIL_NOT_VERIFIED` | submit | message with a "Resend verification" link |
| Suspended account | 403 `ACCOUNT_SUSPENDED` | submit | contact-support message |
| Rate limit | 429 with `retryAfter` | submit | visible countdown based on `retryAfter` |

### 3.3 Edge Cases

- Page reload fires a silent refresh via cookie (`POST /auth/refresh`) before deciding whether to show the login screen or authenticate directly
- If the reload refresh fails → stays on/redirects to `/login`, with no visible error loop
- `?redirect=` preserved throughout the entire login flow, including the Google OAuth path

## 4. Contract

### 4.1 Route

```
/login
```

### 4.2 API Dependencies

```
POST /v1/auth/login
POST /v1/auth/refresh
GET /v1/auth/google
```

### 4.3 Props / Params

_Query param `redirect` (optional) — the route to send the user to after a successful login._

### 4.4 Component States

| State | Trigger | UI |
|-------|---------|-----|
| Default | initial load | empty fields |
| Loading | submit fired | button disabled + spinner |
| Error 401 | invalid credentials | generic message |
| Error 403 (not verified) | email not verified | message + resend link |
| Error 403 (suspended) | suspended account | support message |
| Error 429 | rate limit | countdown |
| Success | 200 from the API | redirect based on userType/redirect |

## 5. Acceptance Criteria

- [ ] Valid login → correct redirect by `userType`
- [ ] Error 401 → generic message, never specifies which field is wrong
- [ ] `EMAIL_NOT_VERIFIED` → working resend link
- [ ] Error 429 → countdown using the response's `retryAfter`
- [ ] "Remember me" reflects the session duration already defined by the backend (7d/24h) — no expiration logic on the client
- [ ] Access token kept in memory — never in `localStorage`/`sessionStorage` (verifiable via devtools)
- [ ] Reload → silent refresh via cookie, no need to re-enter credentials if the session is still valid
- [ ] Show/hide toggle on the password field
- [ ] `autocomplete="email"` / `autocomplete="current-password"`
- [ ] Enter in the password field submits the form
- [ ] `?redirect=` preserved and correctly applied after login
- [ ] Responsive: works at 375px viewport
- [ ] Keyboard accessible
- [ ] Dark + light mode verified
- [ ] Component test covers states in §4.4

## 6. Implementation Notes

- `token-store.ts`: a simple module with an in-memory variable + getters/setters, consumed by `api-client.ts` (SPEC-08)
- `use-login.ts`: on success, calls `token-store.setAccessToken()` and navigates — never writes the token to any persistent storage
- The "Continue with Google" button points to `GET /v1/auth/google` as a direct link (not fetch), letting the browser follow the 302 redirect naturally
