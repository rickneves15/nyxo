# M2 API — Team access and private-content isolation

**Status:** Draft for review. **Scope:** API and shared HTTP contracts. **Source:** [PRD: first M2 package](../../prd.md#m2-first-package-team-access-and-private-content-isolation).

## Common contract

- Reuse the current JWT/session model and API error conventions. Validate and map HTTP at the adapter; keep resource authorization and mutations enforceable at the application seam, even for callers other than HTTP.
- Apply the [shared CASL v7 policy](../../adr/ADR-011-casl-authorization.md). Supply trusted current facts, evaluate the actual subject and action, project allowed read fields, and reject unauthorized writes. A shared policy module does not move session or database logic into Web.
- New routes below use `/api` without a version number. Existing `/v1` callers stay supported until the [verified cutover](engineering-tooling.md#eng-api-04--openapi-compatibility-and-scalar) is complete.
- Proposed HTTP errors for the new surfaces: `400` for invalid input, `401` for invalid authentication, `404` for missing or concealed resources outside the caller's visible scope, `403` for insufficient authority within visible scope, and `409` for current-state conflicts. Existing route behavior remains compatible unless its change is separately reviewed.
- Requests do not supply authoritative owner IDs, audit actors, or entitlements. Load the actual scoped records and derive actor identity from the session. DTOs expose only the fields necessary for the operation.
- Preserve current UUIDs, active publications, and the internal [M1 regression path](../../prd.md#m1-planning-internal-validation-and-regression-baseline). Staging can use seeded users and test providers. The manual M1 runs and Web changes do not gate API implementation.
- Web pages, runtime rollout to invited teams, public commerce, exceptional case-linked staff grants, and partnership-based access are out of scope for this package. Later M2 work adds co-production grants without broadening default team membership.

## M2-API-01 — Resource-scoped production authorization

**Context:** Existing production flows mix stored team membership with a fixed seeded-team assumption. A shared `Serie` does not imply a shared workspace. **Requirements:** `FR-TEAM-002`, `FR-TEAM-003`, `NFR-SEC-001`.

**Contract:** Introduce the shared `@nyxo/authorization` ability construction and production rule definitions. Keep current production routes and shared response envelopes. For a list, resolve the requested team context and enforce CASL-derived scope before paging or counting; verify any Drizzle adapter returns the same authorized set as the ability. For a release, workflow, task, asset, QA record, or publication by ID, resolve ownership and active relationships from storage and check the action on that concrete subject. When parent and resource IDs are supplied, require matching scope. Check operation grants and field grants separately from input validation and business transitions.

| Given | When | Then |
|---|---|---|
| A and B work on the same `Serie` | B queries A's private production | Lists expose no A records; direct reads and writes do not disclose A's private resources. |
| A Project Leader has authority on work X only | They attempt the corresponding operation on Y | No read or mutation is granted through the X assignment. |
| An active member can read their team's privately published release and has no work grant | They request draft assets, QA records, or tasks | Private reader permission does not authorize those production records. |
| A scoped member may update an ordinary production field but cannot change ownership, approval, or visibility | They submit a mixed payload containing a forbidden field | Reject the mutation without applying only the permitted part or producing publication or role side effects. |
| A caller may read a release but not a restricted field on it | They request the release through a list or direct read | Both responses omit the restricted field and do not expose it through previews or derived result counts. |
| A seeded internal account uses the existing flow | It starts production and publishes privately | Existing IDs, session and route contracts, and the ordinary one-team workflow still work. |

**Acceptance and notes:** Test shared abilities for roles, resource state and ownership, active or removed relationships, and field reads and writes. Verify their API behavior for scoped lists/counts, direct reads, nested scope mismatch, and mutations with two teams. Preserve the seeded internal regression. Media-reference revocation is tested by [M2-API-06](#m2-api-06--revocable-private-reader-and-media); introducing CASL does not make an already issued storage URL revocable.

## M2-API-02 — Account enrollment and email verification

**Context:** The existing login/refresh flow supports seeded accounts. Invited teams need independent account enrollment. **Requirements:** `FR-AUTH-001`, `FR-AUTH-002`, `FR-TEAM-001`.

**Proposed contract:**

| Operation | Input and successful response |
|---|---|
| `POST /api/auth/register` | Account email and password under the identity policy; `202` with a generic outcome. A successful request gives the account reader eligibility only, subject to verification. |
| `POST /api/auth/email-verification/resend` | Email; `202` with the same generic outcome for eligible and ineligible requests. |
| `POST /api/auth/email-verification/confirm` | Verification credential; `204` after success. Invalid, consumed, or expired credentials return the same safe failure class with no account details. |

| Given | When | Then |
|---|---|---|
| An email address is already registered | Registration or resend is repeated | No duplicate account or user enumeration through the public response. |
| A verification credential is used twice or has expired | The user confirms it | It cannot verify a different account, create access twice, or extend an expired credential. |
| Mail delivery fails | An invited person attempts enrollment | The account stays unverified; the operation is retryable without activating membership. |

**Acceptance and notes:** Keep existing login, refresh, `/me`, logout and session revocation behavior working for existing valid accounts. Cover repeated requests, concurrent confirmation, and failed delivery. Invitation acceptance is handled by M2-API-04. Password recovery, personal exports, and deletion are covered by M2-API-12. Confirm first delivery provider, credential expiration, resend limits, and enrollment compatibility before implementation approval; CI uses a controlled transport.

## M2-API-03 — Privileged authentication and audit evidence

**Context:** Platform approvals and other privileged operations require 2FA; their callers must not impersonate privilege by supplying a flag. **Requirements:** `NFR-SEC-002`, `NFR-SEC-005`.

**Contract:** A successful factor challenge establishes auditable proof bound to the active actor and session. Privileged use cases must require both the appropriate role and valid proof. Revoked sessions and lost or replaced factors invalidate relying proof. Confirm factor enrollment, recovery, lifetime, and transport details before signing off HTTP contracts. Keep proofs, credentials, and recovery material out of public response DTOs and ordinary logs.

| Given | When | Then |
|---|---|---|
| A Platform Admin is signed in without valid factor proof | They decide a scanlator or team request | The action is denied and produces no approval or membership change. |
| An ordinary reader completes a login | They request a privileged action | Proof alone cannot grant the missing role. |
| A verified privileged session is revoked | Its credentials are used again | The protected operation is rejected and no stale proof is accepted. |

**Acceptance and notes:** Document the factor decision, enrollment and recovery protections, and test verification failure, reuse across sessions, revocation, and success. Preserve the existing session contract for ordinary accounts. Rights-enforcement authority and support-access grants are separate capabilities in M3.

## M2-API-04 — Scanlator approval, team creation, and admission

**Context:** Scanlator eligibility, team approval, and accepting an invitation are separate decisions. **Requirements:** `FR-TEAM-001`, `FR-TEAM-002`, `FR-TEAM-005`.

**Proposed contract:**

| Operation | Actor and outcome |
|---|---|
| `POST /api/scanlator-applications`; `GET /api/me/scanlator-applications` | Signed-in applicant submits and views their own applications. Creation returns `201`; statuses are reviewable independently of membership. |
| `POST /api/admin/scanlator-applications/:id/decision` | Platform Admin with valid factor proof records approval or rejection, with a reason for rejection. Returns `200` with the outcome. |
| `POST /api/team-creation-requests`; `GET /api/me/team-creation-requests` | Approved scanlator submits a request and views their own. Creation returns `201`. |
| `POST /api/admin/team-creation-requests/:id/decision` | Authorized Platform Admin decides the request. `200` includes the resulting team ID after approval. |
| `POST /api/teams/:teamId/invitations`; `DELETE /api/teams/:teamId/invitations/:id` | Own Team Admin creates (`201`) or revokes (`204`) a pending invitation. |
| `POST /api/team-invitations/accept` | Signed-in invitee presents the invitation credential. `200` returns the membership after acceptance; unavailable or mismatched invitations are concealed. |

| Given | When | Then |
|---|---|---|
| Two requests approve the same team-creation application | The requests complete | One team and one first-admin membership are created together. Replaying the same decision returns the recorded result without another team. |
| A valid invitation arrives before scanlator approval | The invitee attempts acceptance | Membership is not activated. The invitation can still be accepted after approval within its seven-day lifetime. |
| An invite is expired, revoked, or bound to another verified account | Someone tries to accept it | No membership is created and unrelated team or account details are not disclosed. |
| Two acceptance or revoke operations overlap | They complete | Only a valid committed acceptance can grant access; retry cannot create a duplicate membership. |

**Acceptance and notes:** Reuse the current collaboration and application records where possible. Treat eligibility, expiration, intended verified recipient, invitation state, and membership creation as a consistent admission decision. Do not expose invitation credentials in normal DTOs or logs. Confirm application review/reapplication and delivery policy as part of the spec review. Paid seat checks are added by M5 before paid activation.

## M2-API-05 — Scoped grants, removal, and last-admin continuity

**Context:** Team membership and authority over a given `Serie` can change without ending the account's sessions or other valid memberships. **Requirements:** `FR-TEAM-002`, `FR-TEAM-003`, `FR-TEAM-006`, `NFR-SEC-001`, `NFR-SEC-002`.

**Proposed contract:** `GET /api/teams/:teamId/memberships` returns scoped membership data; `PATCH /api/teams/:teamId/memberships/:id` records a permitted role change; `DELETE /api/teams/:teamId/memberships/:id` ends membership. `PUT /api/teams/:teamId/series/:serieId/grants/:userId` sets explicit work grants for an eligible direct member; it does not confer grants outside the route scope. Administration is restricted to the relevant Team Admin; keep QA, project leadership, and publishing authority separate. Return `409` when a change would leave an active team without an active Team Admin.

| Given | When | Then |
|---|---|---|
| An active member has an open task and submitted files | Their membership ends | Its grants cease on subsequent requests, open work is available to reassign, and submitted work and attribution survive. |
| Two admins attempt to remove or demote each other concurrently | The decisions complete | An active team retains an administrator. No partial membership or task state remains. |
| A delegated Project Leader can assign tasks | They try to grant themselves QA or publishing or remove another team member | The action is denied and audited where required, without altering effective grants. |

**Acceptance and notes:** Test with a valid session retained across revocation; other team memberships must continue working. Store the reason and actor for administrative changes. Account deletion, voluntary team closure, exceptional recovery, and pending schedule cancellation are addressed in M2-API-12; this issue enforces the active-team invariant they depend on.

## M2-API-06 — Revocable private reader and media

**Context:** The private reader currently exposes storage-signed previews for the seeded workflow. Ceasing to issue new links does not by itself revoke a previously issued link. **Requirements:** `FR-PUBLSH-002`, `FR-TEAM-002`, `NFR-SEC-001`.

**Proposed contract:** Add `GET /api/chapter/:chapterReleaseId/pages/:pageNumber/content` for private reader media and `GET /api/assets/:id/content` for authorized production asset retrieval. Authenticate and recheck the actual publication or production grant before delivery. Return the approved bytes and content type on success; conceal unavailable private content with `404` for callers without visibility. A revocable API-controlled reference is the baseline to evaluate; do not issue reusable direct storage links for newly enabled multi-team private routes. Responses, caches, and logs must not expose storage credentials or reusable media access.

| Given | When | Then |
|---|---|---|
| An active direct member has no production assignment on A's work | They read the private publication and then request a raw asset | Approved reader pages are available; the unrelated raw asset is denied. |
| A removed member retains their old session and media reference | They try to retrieve another page | Access is denied using the old reference, even though the session can still be valid for another team. |
| An authorized user previews a pending correction and also opens the reader | The reader fetches the same page | Reader content is from the approved live version, never the pending correction. |
| Storage fails after authorization | The user retries a read | Preserve access decisions and show a recoverable failure; never serve a different version merely as a fallback. |

**Acceptance and notes:** Verify response and cache isolation, load cost, and the behavior of old storage links through the cutover. Preserve the existing internal reader contract until its coordinated Web migration. Record how legacy links are invalidated or allowed to expire before enabling external access. Revocation prevents new retrieval; it does not remove bytes already delivered to a device. Confirm delivery infrastructure and response metadata before implementing the affected transport.

## M2-API-07 — API acceptance for isolated teams

**Context:** Invite readiness depends on evidence of isolation, not the presence of individual endpoints. **Requirements:** `FR-TEAM-001`–`FR-TEAM-003`, `FR-PUBLSH-002`, `NFR-SEC-001`, `NFR-SEC-002`, `NFR-SEC-005`.

**Contract:** No new public endpoint. Exercise the existing and approved new HTTP contracts with seeded records, PostgreSQL, and an isolated storage environment. Save existing CI and staging evidence without private media or raw credentials.

| Given | When | Then |
|---|---|---|
| Two teams publish private releases under one `Serie` | Each authorized member reads their release and attempts reads, writes, lists, and media access against the other | Each team's ordinary access works and unrelated records remain concealed. |
| A pending invitee, departed member, and wrong-scope leader have valid sessions | Each tries the corresponding protected operation | No valid session is mistaken for a current grant. |
| A test operator approves team creation and repeats the request | Protection and retries are exercised | Privileged proof is required and only one team and first admin result. |

**Acceptance and notes:** Run the current M1 automated regression, build/typecheck, and the isolated-team scenarios. Document environment, tested SHA, pass/fail, media cutover evidence, and remaining deployment gates. M1 manual acceptance is a separate prerequisite for inviting real teams.
