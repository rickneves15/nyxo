# M2 Web — Account, workspace, and private reader

**Status:** Draft and deferred until the corresponding API package is verified and UI states are approved. These specs describe flows and acceptance, not new API contracts.

## M2-WEB-01 — Account approval and team admission

**Depends on:** M2-API-02, M2-API-03, M2-API-04. **UI:** `AUTH-001`–`AUTH-007`, `SCAN-001`–`SCAN-006`, `TEAM-002`, `TEAM-005`, and applicable Platform Admin review interfaces.

**Flow and contract:** Register and verify an account, apply as a scanlator, track the approval result, request team creation, and accept an invitation. Privileged staff use the approved factor flow when reviewing applications. Display API-owned states for pending application, verification failure, invitation expiry, and membership creation. Preserve safe return navigation after recovery or sign-in.

**Acceptance:** An invitee can open an invitation before approval but cannot enter the workspace. After verification, scanlator approval, and valid invitation acceptance the workspace becomes available. A failed or expired invite shows recovery without disclosing another account. Repeated submission does not produce a second membership.

## M2-WEB-02 — Team workspace, assignments, and membership lifecycle

**Depends on:** M2-API-01, M2-API-05, M2-API-07, M2-API-12. **UI:** `GLOB-001`, `TEAM-001`–`TEAM-010`, relevant account/privacy states.

**Flow and contract:** Select the active team, view its workspace, manage invitations/members, and grant work roles as authorized. Use the [shared CASL helpers and API-derived capabilities](../../adr/ADR-011-casl-authorization.md) for visible actions and editable fields. A Project Leader cannot grant themselves QA or publishing authority. Present scope, consequences and recovery before removing a member or archiving a team. Personal account/export actions remain separate from team exports.

**Acceptance:** Team switching does not retain the previous team's protected data or capabilities. A removed member with an open session loses access on subsequent navigation or actions while their other grants remain usable. Field affordances reflect the shared grants and the Web handles API denials if access changes while the page is open. Last-admin conflicts and task reassignment are visible and attributable, and a team archive does not silently alter existing reader links.

## M2-WEB-03 — Protected reader and asset previews

**Depends on:** M2-API-01, M2-API-06, M2-API-07. **UI:** `GLOB-009`, `READ-001`–`READ-009`, applicable production asset preview interfaces.

**Flow and contract:** Request reader metadata and protected images through the approved API access pattern. Keep QA/draft previews separate from reader content. Preserve existing `/chapter/{chapterReleaseId}` links and reading layout while moving to revocable delivery. Do not persist private media responses or access-bearing references in reusable client storage or render them in a public shell.

**Acceptance:** An eligible team member reads a private release without seeing production assets. An unrelated or removed member cannot retrieve another page using the old session/reference. A failed page or session does not switch releases automatically. The existing internal flow remains usable during migration until the staged cutover is verified.

## M2-WEB-04 — Catalog, production, QA, and team collaboration

**Depends on:** M2-API-08, M2-API-09, M2-API-10, M2-API-11. **UI:** `CAT-001`–`CAT-010`, `PROD-001`–`PROD-015`, `QA-001`–`QA-010`, `PUBL-001`–`PUBL-008`, `PART-001`–`PART-006`, and operational inbox interfaces.

**Flow and contract:** Register or reuse canonical entries, start releases, assign tasks, upload and recover pages, record QA, publish to authorized readers, correct on the same link, and manage partner scope and credits. Use the canonical chapter/part identity and accepted assets determined by the API. Distinguish a pending invitation, failed batch entries, a replacement conflict, QA rejection, and a pending correction from completed state.

**Acceptance:** Present `1.1` and `1.10` independently; continue partial batches; do not overwrite accepted files on a conflict. A partner can perform only the assigned work/review and cannot publish on behalf of the lead. The live reader keeps approved pages during correction. Support evidence for two independent invited teams after the operating gate opens.
