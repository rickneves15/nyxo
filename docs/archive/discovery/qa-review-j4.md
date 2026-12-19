# J4 — QA Review Prototype

- **Status:** Rick approved the prototype flow for the pilot on 2026-12-04. The production screens will be designed separately.
- **Related work:** [C1 — Solo pilot journeys](https://github.com/rickneves15/nyxo/issues/15), J4 / slice S5, and the [pilot PRD](../product-baseline-before-consolidation.md#solo-pilot-scope).

## What this tests

Can the reviewer inspect a release, leave feedback that points to the right page or location, and understand what happens after approval or return? The prototype uses eight final demo pages. It shares illustrative artwork with J3 but starts with its own data.

## Try it

Run the same [prototype app as J3](asset-grid-j3.md#try-it) and open `http://127.0.0.1:4311/prototype/qa-review`.

1. Select a page using the arrows or thumbnails, zoom in, and mark it checked.
2. Use **Add page note** for feedback about the whole page, or click the artwork to pin a note to a spot. Move between pages to see how the notes and checked markers are kept separate.
3. Choose **Request corrections**. A short reason cannot be submitted. After the return, the demo shows that publication stays locked and preserves the review notes for reference.
4. Select **Reset demo**, then **Approve release**. Confirm the decision to see publication become available in the simulated workflow.

## Evidence and open decisions

Chromium checks covered desktop and a 375 px mobile viewport, page selection and bounds, zoom, page-level and pinned notes, rejection reason validation, confirmation and cancellation, both outcomes, and reset. Type checking and the Next.js build passed.

Approval makes publication available, and a return reopens production work. The prototype does not select which tasks are reopened. Pinned coordinates, an optional per-page check, and the 20-character rejection reason drawn from the [legacy QA spec](../api/specs/SPEC-42-prod-qa-review.md) are being tried here. Confirm those details and whether all pages must be checked before approval when writing S5. Reloading discards the simulated review; no release is published.
