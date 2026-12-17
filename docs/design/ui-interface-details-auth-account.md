# NYXO UI Interface Details — Auth / Account / Preferences (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Auth / Account / Preferences (`AUTH-001` to `AUTH-017`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`AUTH-001...AUTH-017`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shells, toasts, banners, destructive dialog, session-expired modal, uploader, form/list patterns).
- Values marked **Recommended** are design proposals; approved decisions remain in project docs/C2.

## Global notes (Auth/Account area)

- **Auth scope (full product):** supports account access, verification, recovery, onboarding, account/profile management, security sessions, preferences, invites, and active team context switching.
- **Roles:** Visitor, Reader, Scanlator, Team Member, Project Leader, Team Admin, Community Moderator, Platform Admin. Account surfaces are mostly role-agnostic; team/context and permissions vary.
- **Default language:** English UI copy by default; design must handle PT-BR/longer translations.
- **Session UX:** preserve return path after login/re-auth. Use `GLOB-009` when a protected action fails due to expired session.
- **Feedback:** use inline field validation for forms, toasts for global action outcomes, banners for persistent account conditions (e.g., unverified email).
- **Security UX:** do not expose whether an email exists in sensitive flows unless product/security policy explicitly allows it (recommended safe default for reset/verification resend messaging).
- **Forms:** show required fields, password rules, inline errors, submit loading, and double-submit protection.
- **Responsive:** desktop centered cards/panels or settings layout with side nav; mobile full-width stacked layouts with sticky/safe primary actions where needed.

## AUTH-001 — Login

### Goal
Allow an existing user to sign in and return to their intended destination.

### Who can access
- Visitors (logged out).
- Logged-in users may be redirected to home/workspace or shown "already signed in" state.

### Entry / exit
- **Entry:** header "Log in" CTA, protected-route redirect, session expired flow, signup/verification/reset links.
- **Exit:** post-login destination (return path / home / library / team workspace), signup, forgot password, support.

### Main UI blocks / sections
- Brand/logo and page title ("Log in")
- Login form (email, password)
- Password show/hide toggle
- "Forgot password?" link
- Primary submit button
- Secondary links ("Create account", "Back to home")
- Optional remember/context note (non-technical)
- Global error area (invalid credentials/session issue)

### Primary / secondary actions
- **Primary:** Sign in.
- **Secondary:** Show/hide password; go to forgot password; go to signup; go back.

### Business data shown
- Email input
- Password input (masked)
- Return-path context (optional message)

### States (required)
- **Loading:** submit in progress; fields/button disabled; spinner on button.
- **Empty:** empty form with validation on submit/blur as designed.
- **Error:** invalid credentials; account locked/suspended (safe message); unverified email prompt; network error; rate limit.
- **No permission:** suspended/banned account receives clear blocked-access message and support/legal path.
- **Success:** authenticated; redirect to return path.
- **Partial:** auth success but profile/context fetch fails (redirect to safe default with retry banner).

### Responsive / behavioral variants
- **Desktop:** centered auth card on neutral background.
- **Mobile:** full-width form with large tap targets.
- **Dark/light:** supported.
- **Return-path variant:** shows "Continue to NYXO" / "Continue to your page" context.

### UX / accessibility notes
- Autofocus first field; preserve entered email on error.
- Generic credential error message (recommended) to avoid account enumeration.
- Enter submits form; visible focus and labels.
- If account requires verification, provide "Resend verification email" action.

## AUTH-002 — Signup (Reader)

### Goal
Allow a visitor to create a reader account.

### Who can access
- Visitors (logged out).

### Entry / exit
- **Entry:** header "Sign up", login page link, CTA blocks (home/pricing/paywall).
- **Exit:** email verification pending screen (`AUTH-003`), login page, terms/privacy pages.

### Main UI blocks / sections
- Title ("Create account")
- Form: display name, email, password, confirm password (optional)
- Password strength/rules helper
- Terms/privacy consent checkbox/links
- Primary submit button
- Secondary link to login
- Optional marketing/preferences opt-in (if used; default off recommended)

### Primary / secondary actions
- **Primary:** Create account.
- **Secondary:** Show/hide password; open terms/privacy; go to login.

### Business data shown
- Display name
- Email
- Password requirements
- Terms/privacy acceptance

### States (required)
- **Loading:** submitting; disabled controls.
- **Empty:** untouched form; inline validation on interaction.
- **Error:** email already in use; weak password; invalid email; terms not accepted; network/server error.
- **No permission:** signup disabled/maintenance mode (banner/message).
- **Success:** account created; moves to verification pending.
- **Partial:** account created but verification email send fails (show resend action).

### Responsive / behavioral variants
- **Desktop:** centered card; optional side value proposition panel.
- **Mobile:** single-column stacked form.

### UX / accessibility notes
- Password rules visible before submit, not only after failure.
- Clear labels and error text near fields.
- Do not require unnecessary personal data for reader signup.

## AUTH-003 — Email Verification

### Goal
Confirm the user's email address and activate the account.

### Who can access
- Logged-out user with pending verification link.
- Logged-in unverified user.

### Entry / exit
- **Entry:** verification link in email, post-signup screen, unverified banner CTA.
- **Exit:** login/onboarding (`AUTH-007`), resend confirmation, support.

### Main UI blocks / sections
- Status icon/illustration
- Title/message (pending/success/invalid/expired)
- Email address context (masked)
- Actions: Resend email, Open login, Continue
- Help text (check spam, wait a few minutes)

### Primary / secondary actions
- **Primary:** Continue (after success) / Resend verification email.
- **Secondary:** Change email (if supported) or go to login/support.

### Business data shown
- Verification status
- Masked email
- Token validity state (expired/invalid/success)

### States (required)
- **Loading:** validating token; resending email.
- **Empty:** pending state with no action taken yet.
- **Error:** invalid/expired token; resend rate limit; network error.
- **No permission:** token not authorized/already used (safe message).
- **Success:** email verified; CTA to continue to onboarding/login.
- **Partial:** verified but auto-login/session creation unavailable -> prompt login.

### Responsive / behavioral variants
- **Desktop/mobile:** centered status card.
- **Dark/light:** success/error icons maintain contrast.

### UX / accessibility notes
- Status communicated by icon + text + heading.
- Resend action provides cooldown feedback.
- Safe messaging avoids leaking account details.

## AUTH-004 — Forgot Password

### Goal
Let users request a password reset link.

### Who can access
- Visitors (logged out).

### Entry / exit
- **Entry:** login "Forgot password?" link.
- **Exit:** confirmation state (same page), login page.

### Main UI blocks / sections
- Title and instructions
- Email input
- Submit button
- Back to login link
- Confirmation message area

### Primary / secondary actions
- **Primary:** Send reset link.
- **Secondary:** Back to login; resend (cooldown).

### Business data shown
- Email entered
- Submission status

### States (required)
- **Loading:** submitting request.
- **Empty:** email field empty.
- **Error:** invalid email format; rate limit; network error.
- **No permission:** account restricted (use safe generic response recommended).
- **Success:** generic confirmation message ("If an account exists..." recommended).
- **Partial:** request accepted but email delivery delayed (same generic success + help text).

### Responsive / behavioral variants
- **Desktop/mobile:** centered simple form.

### UX / accessibility notes
- Generic success response recommended to prevent account enumeration.
- Clear next-step instructions (check inbox/spam).

## AUTH-005 — Reset Password

### Goal
Allow user to set a new password using a valid reset token.

### Who can access
- Visitor with reset link/token.

### Entry / exit
- **Entry:** reset email link.
- **Exit:** login (`AUTH-001`) after success, forgot password request (`AUTH-004`) on invalid/expired token.

### Main UI blocks / sections
- Title ("Set a new password")
- New password field + rules
- Confirm password field
- Submit button
- Token invalid/expired fallback message

### Primary / secondary actions
- **Primary:** Reset password.
- **Secondary:** Show/hide password; request new reset link.

### Business data shown
- Password rules
- Token validity status

### States (required)
- **Loading:** validating token; submitting new password.
- **Empty:** empty fields.
- **Error:** invalid/expired token; password mismatch; weak password; reused password (if enforced); network error.
- **No permission:** token invalid/used (safe message).
- **Success:** password updated; CTA to sign in.
- **Partial:** password updated but session revocation messaging delayed (still success).

### Responsive / behavioral variants
- **Desktop/mobile:** centered card.

### UX / accessibility notes
- Show password requirements upfront.
- Confirm password mismatch shown inline.
- After success, recommend signing in again on all devices (message).

## AUTH-006 — Re-authentication / Session Expired

### Goal
Restore access when a session expires during navigation or sensitive actions.

### Who can access
- Previously authenticated users with expired session.

### Entry / exit
- **Entry:** protected route/action intercept, `GLOB-009` modal trigger.
- **Exit:** restored session to previous context, or logout/login page.

### Main UI blocks / sections
- Session-expired message
- Account identity context (masked email/avatar)
- Password re-entry field (baseline)
- Actions: Continue / Log out
- Error feedback

### Primary / secondary actions
- **Primary:** Re-authenticate.
- **Secondary:** Log out; forgot password.

### Business data shown
- Masked account identity
- Return context

### States (required)
- **Loading:** re-auth submitting.
- **Empty:** password empty.
- **Error:** wrong password; network error; account blocked.
- **No permission:** account no longer active.
- **Success:** session restored; continue previous action.
- **Partial:** re-auth ok but original action must be retried manually.

### Responsive / behavioral variants
- **Desktop/mobile:** modal (GLOB-009) or dedicated page fallback.

### UX / accessibility notes
- Do not lose user context silently.
- Provide logout escape hatch.

## AUTH-007 — Initial User Onboarding

### Goal
Set basic preferences/profile after first successful account creation/login.

### Who can access
- Newly authenticated users (first-time setup).

### Entry / exit
- **Entry:** first login after verification/signup.
- **Exit:** home (`PUB-001`), library (`LIB-001`), or scanlator application (`SCAN-001`) depending on user choice.

### Main UI blocks / sections
- Welcome header
- Stepper/progress (optional)
- Basic profile setup (display name/avatar optional)
- Preferences (language, theme)
- Interest/intent selection (reader / scanlator / team owner) **Recommended**
- Actions: Skip, Continue, Finish

### Primary / secondary actions
- **Primary:** Save and continue.
- **Secondary:** Skip step; back; upload avatar.

### Business data shown
- Display name
- Language/theme preferences
- User intent (optional)
- Avatar preview

### States (required)
- **Loading:** saving preferences.
- **Empty:** optional fields empty.
- **Error:** save failed; upload failed.
- **No permission:** N/A.
- **Success:** onboarding completed; redirect.
- **Partial:** some preferences saved, others failed.

### Responsive / behavioral variants
- **Desktop:** centered multi-step card.
- **Mobile:** single-step stacked screens.

### UX / accessibility notes
- Skippable non-critical steps.
- Keep onboarding short; avoid blocking reading.

## AUTH-008 — Account Settings Overview

### Goal
Provide a hub for account/profile/security/preferences/notifications/billing-related shortcuts.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** avatar menu "Settings", direct URL.
- **Exit:** specific settings pages (`AUTH-009`...`AUTH-015`, `NOTIF-003`, billing pages).

### Main UI blocks / sections
- Settings side navigation
- Overview cards (Profile, Security, Preferences, Notifications, Privacy, Billing shortcuts)
- Account status summary (verification, 2FA status if any, active sessions count)

### Primary / secondary actions
- **Primary:** Open a settings section.
- **Secondary:** Quick actions (change avatar, view sessions, manage notifications).

### Business data shown
- User profile summary
- Account status indicators
- Links to relevant sections by role

### States (required)
- **Loading:** settings summary skeleton.
- **Empty:** no optional data (avatar, bio).
- **Error:** failed to load summary cards.
- **No permission:** billing/team sections hidden when not applicable.
- **Success:** navigation to selected section.
- **Partial:** some summary widgets fail.

### Responsive / behavioral variants
- **Desktop:** left settings nav + content.
- **Mobile:** stacked list of settings sections.

### UX / accessibility notes
- Clear section labels and icons.
- Current settings section visibly active.

## AUTH-009 — Edit Profile

### Goal
Let users update profile information.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** account settings, onboarding.
- **Exit:** save returns to overview; cancel/back.

### Main UI blocks / sections
- Avatar upload (`GLOB-017` pattern)
- Display name, username/handle (if used), bio
- Public profile visibility toggle (if enabled)
- Links/socials (optional)
- Save/cancel actions

### Primary / secondary actions
- **Primary:** Save profile.
- **Secondary:** Upload/remove avatar; cancel.

### Business data shown
- Profile fields and current values
- Avatar preview
- Visibility setting

### States (required)
- **Loading:** loading profile; saving.
- **Empty:** bio/optional fields empty.
- **Error:** validation errors; username taken; upload failure.
- **No permission:** some fields read-only by policy.
- **Success:** profile saved toast.
- **Partial:** avatar uploaded but profile save fails (or vice versa).

### Responsive / behavioral variants
- **Desktop:** form in settings content panel.
- **Mobile:** stacked form.

### UX / accessibility notes
- Character counters for bio/name limits.
- Avatar crop/preview recommended.

## AUTH-010 — Account Security

### Goal
Manage password and security settings.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** settings overview.
- **Exit:** sessions page, save confirmation.

### Main UI blocks / sections
- Password change form (current, new, confirm)
- 2FA section (future-capable/optional; show only if enabled)
- Security recommendations/alerts
- Active sessions shortcut

### Primary / secondary actions
- **Primary:** Change password.
- **Secondary:** Enable/manage 2FA (if available); view sessions.

### Business data shown
- Password rules
- 2FA status
- Last password change (optional)

### States (required)
- **Loading:** saving password.
- **Empty:** fields empty.
- **Error:** wrong current password; weak new password; mismatch.
- **No permission:** N/A.
- **Success:** password changed; session handling notice.
- **Partial:** password changed but other sessions revocation fails.

### Responsive / behavioral variants
- **Desktop/mobile:** sectioned form.

### UX / accessibility notes
- Require current password for change.
- Clear post-change guidance about sessions.

## AUTH-011 — Active Sessions

### Goal
Allow users to review and revoke active sessions/devices.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** security settings.
- **Exit:** back to security/settings.

### Main UI blocks / sections
- Session list (current device highlighted)
- Device/browser/OS, location approximation (if available), last active, created time
- Actions: Revoke session, Revoke all other sessions

### Primary / secondary actions
- **Primary:** Revoke all other sessions.
- **Secondary:** Revoke one session.

### Business data shown
- Session device metadata
- Last seen timestamp
- Current session marker

### States (required)
- **Loading:** list loading; revoke action in progress.
- **Empty:** only current session.
- **Error:** failed to load/revoke.
- **No permission:** N/A.
- **Success:** session revoked toast/list update.
- **Partial:** some revocations fail in bulk action.

### Responsive / behavioral variants
- **Desktop:** table/list.
- **Mobile:** cards.

### UX / accessibility notes
- Confirm revoke-all action (`GLOB-008` recommended).
- Clearly label current session.

## AUTH-012 — Appearance / Language Preferences

### Goal
Let users set theme and language preferences.

### Who can access
- Authenticated users (and public users via global selectors; this screen is account-level).

### Entry / exit
- **Entry:** settings overview.
- **Exit:** back to settings.

### Main UI blocks / sections
- Theme selector (`GLOB-016`)
- Language selector (`GLOB-015`)
- Optional content language preferences (reading/discovery) **Recommended**
- Save/apply feedback

### Primary / secondary actions
- **Primary:** Save preferences (if persisted form) or apply immediate changes.
- **Secondary:** Reset to defaults.

### Business data shown
- Current theme/language
- Available languages

### States (required)
- **Loading:** loading/saving preferences.
- **Empty:** no optional preferences selected.
- **Error:** save failure.
- **No permission:** N/A.
- **Success:** preferences applied.
- **Partial:** theme applied locally but server sync failed.

### Responsive / behavioral variants
- **Desktop/mobile:** simple settings form.

### UX / accessibility notes
- Immediate preview for theme.
- Language names in recognizable form.

## AUTH-013 — Notification Preferences

### Goal
Control notification channels and event types.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** settings overview, notifications center.
- **Exit:** save/back.

### Main UI blocks / sections
- Channel toggles (in-app, email, push if available)
- Event groups (reading, team, QA, publishing, moderation, billing)
- Frequency options (instant/digest) where relevant
- Save actions

### Primary / secondary actions
- **Primary:** Save preferences.
- **Secondary:** Reset defaults; toggle all in group.

### Business data shown
- Event categories
- Channel availability
- Current preference values

### States (required)
- **Loading:** loading/saving preferences.
- **Empty:** no channels available (rare).
- **Error:** save failure.
- **No permission:** team-only categories hidden when not applicable.
- **Success:** saved toast.
- **Partial:** some categories fail to save.

### Responsive / behavioral variants
- **Desktop:** matrix/table layout.
- **Mobile:** grouped accordion/cards.

### UX / accessibility notes
- Clear labels for event types.
- Avoid overwhelming defaults; group by domain.

## AUTH-014 — Privacy and Visibility

### Goal
Control profile/history visibility and data privacy options.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** settings overview.
- **Exit:** save/back.

### Main UI blocks / sections
- Profile visibility (public/private)
- Reading history visibility/preferences
- Follow/library visibility (if applicable)
- Data export/download request (optional/future-capable)
- Blocked users/hidden content (optional)

### Primary / secondary actions
- **Primary:** Save privacy settings.
- **Secondary:** Request data export; manage blocked users.

### Business data shown
- Visibility toggles
- Privacy-sensitive feature states

### States (required)
- **Loading:** loading/saving.
- **Empty:** no blocked users/export requests.
- **Error:** save/request failure.
- **No permission:** feature unavailable by policy/region.
- **Success:** settings saved.
- **Partial:** export requested but email confirmation pending.

### Responsive / behavioral variants
- **Desktop/mobile:** grouped settings sections.

### UX / accessibility notes
- Explain impact of public/private choices in plain language.
- Use confirmations for sensitive data actions.

## AUTH-015 — Account and Data (Danger Zone)

### Goal
Provide sensitive account actions (deactivate/delete/export) with strong safeguards.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** settings overview.
- **Exit:** cancel, confirmation flow, logout.

### Main UI blocks / sections
- Danger zone container
- Actions: deactivate account, delete account, export data (if placed here)
- Impact explanations
- Confirmation dialogs (`GLOB-008`) with typed confirmation for irreversible actions

### Primary / secondary actions
- **Primary:** Confirm selected action.
- **Secondary:** Cancel.

### Business data shown
- Consequences of deactivation/deletion
- Retention/export notes (high-level)

### States (required)
- **Loading:** action processing.
- **Empty:** N/A.
- **Error:** action failed; eligibility blocked (e.g., active team ownership constraints).
- **No permission:** action not allowed for role/ownership condition.
- **Success:** account deactivated/deleted/export requested.
- **Partial:** export requested but follow-up pending.

### Responsive / behavioral variants
- **Desktop/mobile:** clearly separated danger zone card.

### UX / accessibility notes
- Strong visual separation and explicit labels.
- No default destructive focus.
- Explain blockers (e.g., transfer team ownership first).

## AUTH-016 — Received Invites

### Goal
Let users review and respond to team invitations.

### Who can access
- Authenticated users.

### Entry / exit
- **Entry:** email/deep link, notification, settings/account menu.
- **Exit:** team workspace (`TEAM-001`), invites list.

### Main UI blocks / sections
- Invites list (pending/accepted/expired/declined)
- Invite details: team name/logo, role, inviter, scope, expiration
- Actions: Accept, Decline

### Primary / secondary actions
- **Primary:** Accept invite.
- **Secondary:** Decline; view team.

### Business data shown
- Team identity
- Invited role/scope
- Inviter
- Expiration/status

### States (required)
- **Loading:** loading invites; accepting/declining.
- **Empty:** no invites.
- **Error:** invite expired; already accepted; action failed.
- **No permission:** invite not for current account.
- **Success:** invite accepted; context switch prompt.
- **Partial:** accepted but team context switch failed.

### Responsive / behavioral variants
- **Desktop:** table/cards.
- **Mobile:** stacked cards.

### UX / accessibility notes
- Show role/scope before accept.
- Confirm decline optional; accept should be clear.

## AUTH-017 — Active Team / Context Switcher

### Goal
Allow multi-team users to switch active team context.

### Who can access
- Authenticated users who belong to one or more teams; also visible as empty/setup state for eligible scanlators.

### Entry / exit
- **Entry:** topbar/sidebar context switcher, team workspace entry, invite acceptance.
- **Exit:** selected team workspace/dashboard.

### Main UI blocks / sections
- Current context indicator (personal/team)
- Team list/search
- Team role badge and avatar/logo
- Recent teams
- Action to create/join team (if eligible)

### Primary / secondary actions
- **Primary:** Switch team context.
- **Secondary:** Search teams; create team; view invites.

### Business data shown
- Team name/avatar
- User role in team
- Last used indicator

### States (required)
- **Loading:** loading team list.
- **Empty:** no teams (CTA apply as scanlator/create team).
- **Error:** failed to switch context.
- **No permission:** team unavailable/no access.
- **Success:** context switched.
- **Partial:** team list loaded but roles metadata missing.

### Responsive / behavioral variants
- **Desktop:** dropdown/popover from topbar.
- **Mobile:** bottom sheet/full-screen selector.

### UX / accessibility notes
- Current context clearly labeled.
- Search useful when many teams.
- Switching context should preserve safe return path when possible.

## Cross-interface behavior checklist (AUTH)

- All auth forms support inline validation, submit loading, and keyboard submit.
- Sensitive flows use safe, non-enumerating messages where recommended.
- Verification/reset/re-auth flows provide clear next actions.
- Settings pages use consistent save feedback (toast + inline status).
- Destructive account actions require explicit confirmation.
- Desktop/mobile and dark/light variants are required in Figma.
- Logged-in/logged-out/expired-session variants are covered.
