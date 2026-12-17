# S5 — Record pilot QA decisions

Related issues: [S5 #52](https://github.com/rickneves15/nyxo/issues/52), [QA #46](https://github.com/rickneves15/nyxo/issues/46), and [Production use cases #42](https://github.com/rickneves15/nyxo/issues/42).

An active Team Admin of `solo-pilot` can explicitly approve or reject a release only in the QA stage of the fixed pilot workflow and with lifecycle status `in_review`. Reaching QA or completing its tasks does not approve the release.

- Approval moves the release to Approved and sets its lifecycle status to `approved`. Outstanding QA tasks must be completed before approval; cancelled legacy tasks do not block it.
- Rejection leaves the release in QA and `in_review`, reopens completed tasks in the QA stage only, and records the rejection reason on those tasks. Earlier-stage tasks, open QA tasks, and cancelled tasks keep their status.
- Record each decision, operator, timestamp, notes, and annotations in `qa_reviews`. Annotations are JSONB on the review row instead of on the release as originally proposed in #52, so another review does not overwrite prior feedback. The migration preserves non-array legacy text as a JSON string and keeps existing `NULL` values.
- Take the same release lock used by task progression. The review, task or release changes, and approval stage history commit together. Emit one `production.release.approved` or `production.release.rejected` event for each committed decision. Publishing remains a separate operation.

## HTTP

`POST /v1/releases/:id/qa/approve` and `POST /v1/releases/:id/qa/reject` accept `{ notes, pageAnnotations? }` and return `200 { release }` with the existing release shape. Both decisions require at least 20 characters of notes after trimming. Each annotation has a positive `pageNumber` and non-empty `text`. A pinned annotation also includes both `x` and `y` as fractions from 0 to 1, measured from the top-left of the page. A page-level annotation omits both coordinates. The API does not track a page-by-page checklist.

Malformed IDs or input return `400`, missing bearer authentication returns `401`, missing active Team Admin access returns `403`, and missing or out-of-team releases return `404`. Decisions outside QA or approval with outstanding QA tasks return `409`.

Verify rejection, reopening and retries of tasks, explicit approval after the tasks are complete, protection against concurrent approvals, and persisted review data with PostgreSQL.

## Web review modal

- On a final page, add a page note for the whole page or select a point on the image and add a pinned note. With the preview focused, `Enter` or `Space` starts the draft at the center; the arrow keys move it in 1% steps, or in 10% steps with `Shift`, up to any edge. The modal displays and announces the draft position and keeps focus on the preview until the operator moves on. The preview target is at least 44 × 44 CSS pixels, with the overlay and coordinates measured against the displayed image.
- The overlay and current page's annotation list use matching pin labels. The list gives each pin's position as percentages from the left and top. Notes at the exact same coordinates share one marker (for example, `2+`), with a separate list entry for each note. Removing a note updates the shared marker or removes it if no notes remain at that point.
- Saved annotations stay with their respective pages when switching pages. The decision request includes annotations from every page in the review. Page notes omit coordinates; pins use normalized `x` and `y` relative to the image itself, with `(0, 0)` at the top-left.
- In the open dialog, unmodified `A` activates Approve only when that button is focused and enabled; unmodified `R` does the same for Reject. The shortcuts ignore composition and key repeat. The buttons retain their existing decision rules.

Rectangle annotations and multi-user notifications are outside the solo pilot.
