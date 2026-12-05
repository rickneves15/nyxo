# SPEC-48: Webhook configuration + delivery worker (backend)

**Status:** Ready
**Context:** `publishing`
**Related ClickUp task:** https://app.clickup.com/t/868k85ft8
**Related docs:** `docs/prd.md` §4.5, §13, §15.3

---

## 1. Context

Per-team webhook configuration and an asynchronous delivery worker (BullMQ) with an HMAC-SHA256 signature and retries.

## 2. Out of Scope

- Publishing/unpublishing/deleting itself (SPEC-46/47) — this spec only delivers the events they fire

## 3. Scenarios

### 3.1 Happy Path

```gherkin
Given a team with an active webhook subscribed to release.published
When a release is published
Then the worker delivers the signed payload to the configured endpoint within seconds
```

### 3.2 Error / Empty States

| Scenario | Given | When | Then |
|----------|-------|------|------|
| Non-HTTPS URL | `url` starts with `http://` | configuration | 422 |
| Out-of-scope event | `events` includes something like `early_access.granted` | configuration | 422 |
| Endpoint returns 500 | simulated failure | delivery | 3 retries, 2s/4s/8s backoff |
| 10 consecutive failures | webhook failing repeatedly | subsequent deliveries | `status='disabled'`, email to team_admin |

### 3.3 Edge Cases

- `signature` is an HMAC-SHA256 of the body + timestamp, in the `X-NYXO-Signature` header — consumers must validate against replay (reject a difference > 5min, `docs/prd.md` §15.3)
- Deleting a webhook cancels pending delivery jobs for that specific webhook (doesn't affect others)
- Supported events in V1: only `release.published`, `release.unpublished`, `release.deleted`

## 4. Contract

### 4.1 Endpoint / Event

```
POST /v1/teams/:teamId/webhooks
GET /v1/teams/:teamId/webhooks
PATCH /v1/webhooks/:id
DELETE /v1/webhooks/:id
GET /v1/webhooks/:id/deliveries
```

### 4.2 Auth & Permissions

| Role | Allowed? |
|------|----------|
| team_admin | ✅ |

### 4.3 Request

```typescript
{
  url: string     // HTTPS required
  secret: string
  events: Array<'release.published' | 'release.unpublished' | 'release.deleted'>
}
```

### 4.4 Response (Success)

```json
{ "data": { "id": "uuid", "status": "active" } }
```

### 4.5 Response (Errors)

| HTTP | Code | When |
|------|------|------|
| 422 | VALIDATION_ERROR | non-HTTPS URL, or an event outside the V1 list |

## 5. Acceptance Criteria

- [ ] Non-HTTPS `url` → 422
- [ ] Event outside the V1 list → 422
- [ ] Publishing fires delivery to every active subscribed webhook
- [ ] HMAC signature is verifiable
- [ ] Simulated failure → 3 retries with 2s/4s/8s backoff
- [ ] 10 consecutive failures → webhook disabled + admin notified
- [ ] `GET /deliveries` shows a history with each attempt's status
- [ ] Deleting a webhook cancels that webhook's pending jobs
- [ ] Unit tests cover all scenarios in §3
- [ ] Integration test for repository (if applicable) — a real worker against the test queue (BullMQ + a mock HTTP server)
- [ ] E2E test for endpoint (if applicable) — configuration → publication → verify delivery received

## 6. Implementation Notes

- The `webhook_configurations`/`webhook_delivery_logs` schema is already defined in SPEC-15
- `secret` is stored as `secretHash` in the database (never in plain text) — but the original `secret` is needed to sign requests, so it must be retained in a recoverable form (e.g., encrypted with an application key, not a one-way hash) — adjust the column naming when implementing
