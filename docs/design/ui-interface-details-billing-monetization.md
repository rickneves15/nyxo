# NYXO UI Interface Details — Billing / Monetization (Layer 2)

**Status:** Draft for Figma design (Layer 2 detailing)  
**Last updated:** 2026-12-17  
**Area:** Billing / Monetization (`BILL-001` to `BILL-010`)  
**Scope:** UI design detailing for Figma. No code, API contracts, or implementation decisions.

## Sources and constraints

- Layer 1 inventory: `docs/design/ui-interface-inventory.md`
- Design foundations: `docs/design/ui-design-foundations.md`
- Global patterns: `docs/design/ui-interface-details-global-system.md`
- Public/pricing patterns: `docs/design/ui-interface-details-public-home.md`
- Product/domain context: `docs/prd.md`, `docs/glossary.md`, `docs/domain-model.md`
- A4 business model context: https://github.com/rickneves15/nyxo/issues/18
- Approved planning decisions from this session: full NYXO product scope, UI-first Figma detailing, all screens/states/behaviors/feedbacks.

## How to use this document

- Each interface is a Figma design target with a stable ID (`BILL-001...BILL-010`).
- Apply the global state matrix from `docs/design/ui-interface-inventory.md` where applicable.
- Use global patterns from `GLOB-*` (shell, dialogs, toasts, banners, form/list states).

## Global notes (Billing area)

- **Purpose:** support NYXO monetization flows for full product scope: B2B team subscription and reader premium/early-access monetization.
- **A4 baseline (approved direction):** B2B SaaS, $29/mo per team (up to 10 members) + $5/member extra, pilot free, Stripe, publisher 70/30 V2 discussions. Pricing/tax/legal assumptions still require validation before charging (PRD note) — UI should be designed but copy must avoid presenting unvalidated legal/tax claims as final.
- **Access:** team billing managed by Team Admin/owner; reader billing by authenticated reader account owner.
- **Trust/clarity:** prices, taxes/fees, renewal dates, and consequences of cancellation/downgrade must be explicit.
- **States:** handle payment pending/failed/success, grace period, past due, canceled, trial (if used).

## BILL-001 — Plans Page (Public/App)
### Goal
Compare available plans and start checkout.
### Who can access
- Visitors and authenticated users.
### Entry / exit
- Entry: public nav/pricing (`PUB-022`), paywall, team settings. Exit: checkout/login/signup.
### Main UI blocks / sections
- Plan cards (Team/Business/B2B, Reader Premium if offered)
- Billing cycle toggle (monthly/annual)
- Feature comparison table
- FAQ/notes (taxes, limits)
- CTA per plan
### Primary / secondary actions
- Primary: choose plan/start checkout.
- Secondary: toggle cycle; contact sales/support.
### Business data shown
- Plan names/prices/limits (e.g., seats included, extra member price)
- Feature availability
- Renewal terms
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop comparison grid; mobile stacked cards.
### UX / accessibility notes
- Price and renewal period clearly adjacent.

## BILL-002 — Team Checkout / Subscription
### Goal
Complete team subscription purchase.
### Who can access
- Authenticated Team Admin/owner.
### Entry / exit
- Entry: BILL-001/team billing. Exit: success/failure/pending.
### Main UI blocks / sections
- Order summary (plan, seats, cycle, total)
- Billing details form
- Payment method (Stripe/payment UI)
- Terms/renewal confirmation
- Confirm/pay button
### Primary / secondary actions
- Primary: confirm and pay.
- Secondary: edit plan/seats; cancel.
### Business data shown
- Plan/seat counts
- Subtotal/taxes/total (when known)
- Renewal terms
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop summary + form; mobile stacked.
### UX / accessibility notes
- Clear total and recurring charge disclosure.

## BILL-003 — Team Subscription Management
### Goal
Manage current team plan and renewal.
### Who can access
- Team Admin/owner.
### Entry / exit
- Entry: team settings/billing. Exit: change plan, seats, cancel.
### Main UI blocks / sections
- Current plan card
- Renewal date/status
- Seat usage (used/included/extra)
- Actions: upgrade/downgrade/cancel/reactivate
### Primary / secondary actions
- Primary: manage plan.
- Secondary: view invoices/payment methods.
### Business data shown
- Plan, status, renewal date, seat usage, next amount.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop cards; mobile stacked.
### UX / accessibility notes
- Cancellation impact explained before confirm.

## BILL-004 — Extra Members / Seats
### Goal
Adjust paid seats for a team.
### Who can access
- Team Admin/owner.
### Entry / exit
- Entry: BILL-003/team members limit prompt. Exit: updated subscription.
### Main UI blocks / sections
- Current included seats and extra seats
- Seat selector/quantity input
- Price impact preview
- Confirm/cancel
### Primary / secondary actions
- Primary: update seats.
- Secondary: cancel.
### Business data shown
- Included seats, extra seats, per-seat price, prorated/next charge preview.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop modal/panel; mobile sheet.
### UX / accessibility notes
- Show price change before confirming.

## BILL-005 — Invoices and Payments
### Goal
View billing history and payment outcomes.
### Who can access
- Team Admin/owner (team) and reader account owner (reader billing).
### Entry / exit
- Entry: billing settings. Exit: invoice detail/download/retry payment.
### Main UI blocks / sections
- Invoices/payments table
- Filters (status/date)
- Invoice detail drawer/download
- Failed payment actions
### Primary / secondary actions
- Primary: view/download invoice.
- Secondary: retry payment.
### Business data shown
- Invoice number/date/amount/status/payment method.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop table; mobile cards.
### UX / accessibility notes
- Status labels clear (paid/failed/pending/refunded).

## BILL-006 — Payment Methods
### Goal
Manage stored payment methods.
### Who can access
- Billing owner (team/reader).
### Entry / exit
- Entry: billing settings. Exit: saved/removed method.
### Main UI blocks / sections
- Saved methods list (brand, last4, expiry, default)
- Add/update method form
- Remove/set default actions
### Primary / secondary actions
- Primary: add/update method.
- Secondary: remove/set default.
### Business data shown
- Payment method metadata (masked), default status.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop list+form; mobile stacked.
### UX / accessibility notes
- Never show full card number.

## BILL-007 — Paywall / Premium Access (Reader)
### Goal
Explain premium/early-access restriction and offer upgrade.
### Who can access
- Readers (logged in/out).
### Entry / exit
- Entry: gated chapter/release/content. Exit: checkout/login/series.
### Main UI blocks / sections
- Access restriction message
- Benefits list
- Plan/price CTA
- Sign-in CTA (logged out)
- Secondary link (back to series)
### Primary / secondary actions
- Primary: subscribe/upgrade.
- Secondary: sign in; go back.
### Business data shown
- Gated content context
- Plan benefits/price
- Eligibility (early access window).
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop panel/modal; mobile full-screen/stacked.
### UX / accessibility notes
- Be explicit about what is locked and why.

## BILL-008 — Reader Subscription Management
### Goal
Manage reader premium subscription.
### Who can access
- Authenticated reader subscriber.
### Entry / exit
- Entry: account settings/billing. Exit: cancel/reactivate/update payment.
### Main UI blocks / sections
- Current subscription status
- Renewal/cancel date
- Benefits summary
- Manage actions
### Primary / secondary actions
- Primary: manage subscription.
- Secondary: update payment method; view invoices.
### Business data shown
- Plan, status, renewal period, payment status.
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop/mobile cards.
### UX / accessibility notes
- Cancellation end-of-period clearly stated.

## BILL-009 — Early Access / Access Window
### Goal
Communicate when content becomes available.
### Who can access
- All users viewing gated/scheduled content.
### Entry / exit
- Entry: chapter/release page, paywall.
- Exit: subscribe/wait/return.
### Main UI blocks / sections
- Availability message
- Countdown/date-time
- Eligibility explanation (public/premium/team)
- CTA(s)
### Primary / secondary actions
- Primary: subscribe or remind/return.
- Secondary: view series.
### Business data shown
- Availability time/window
- Eligibility rules
- Release/series context
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop inline/banner; mobile stacked.
### UX / accessibility notes
- Countdown not sole indicator; include absolute date/time/timezone.

## BILL-010 — Billing Failure State
### Goal
Help users recover from failed or overdue payments.
### Who can access
- Affected billing owners.
### Entry / exit
- Entry: billing banner, failed invoice, blocked access. Exit: update payment/retry.
### Main UI blocks / sections
- Failure summary
- Reason (safe/payment-provider generic)
- Update payment method CTA
- Retry payment CTA
- Grace period/access impact notice
### Primary / secondary actions
- Primary: update payment method / retry.
- Secondary: contact support; view invoices.
### Business data shown
- Failed amount/date
- Subscription impact
- Next retry/grace period (if applicable)
### States (required)
- Loading, Empty, Error, No permission, Success, Partial.
### Responsive / behavioral variants
- Desktop banner/panel; mobile stacked.
### UX / accessibility notes
- No sensitive card details; clear recovery path.

## Cross-interface behavior checklist (BILL)

- Prices/renewal/seat limits/extra-member costs are explicit.
- Team billing and reader billing are clearly separated.
- Payment failures provide recovery actions.
- Destructive/cancel actions explain impact and timing.
- Desktop/mobile and dark/light variants are required in Figma.
