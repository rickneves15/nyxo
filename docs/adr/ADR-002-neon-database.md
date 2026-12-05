# ADR-002: Neon as Database Provider

**Status:** Superseded by [D2 — LocalStack and AWS for V1](https://github.com/rickneves15/nyxo/issues/13) on 2026-12-04
**Date:** May 2026

> See the [S0 infrastructure setup](../../packages/infra/README.md) for direct connections to the separate PostgreSQL 16 container and for the global LocalStack installation used for the AWS check.

## Context

NYXO needs a PostgreSQL database. Candidates considered: Neon, Supabase, Railway, self-hosted on Render.

## Decision

Use **Neon** (serverless PostgreSQL) with the `@neondatabase/serverless` HTTP driver for the API, and the WebSocket driver for BullMQ workers.

## Rationale

- Serverless scaling matches Render's free-tier cold-start model — no idle connection costs
- Generous free tier sufficient for V1 (≥ 20 teams, ≥ 500 releases target)
- Branching feature useful for preview environments later
- HTTP driver (`drizzle-orm/neon-http`) works well with Drizzle ORM in serverless/edge contexts

## Consequences

- Long-running transactions in BullMQ workers must use `neon-serverless` (WebSocket) driver, not `neon-http`
- Connection pooling behavior differs from traditional `pg` — must be considered when writing repository implementations
- Revisit if write throughput becomes a bottleneck beyond V2 targets (≥ 3,000 releases)
