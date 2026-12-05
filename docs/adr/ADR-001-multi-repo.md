# ADR-001: Two Repositories, No Monorepo

**Status:** Superseded by [D3 — Monorepo transition](https://github.com/rickneves15/nyxo/issues/14) on 2026-12-04
**Date:** May 2026

## Context

NYXO consists of an API (NestJS) and a web frontend (Next.js). A common choice for related projects is a monorepo (Turborepo, Nx) with shared packages for types and utilities.

## Decision

Use **two independent repositories** — `nyxo-api` and `nyxo-web` — with no shared packages.

## Rationale

- Solo developer; monorepo tooling overhead (Turborepo/Nx config, shared package versioning) outweighs benefits at this stage
- API is API-first and must work standalone for future clients (mobile, third-party integrations)
- Independent deploy targets: Render (API) and Vercel (Web) — separate repos map cleanly to separate deploy pipelines
- Type sharing handled via manual duplication or OpenAPI generation, avoiding tight coupling

## Consequences

- Types between API and Web may drift — mitigated by keeping `prd-api.md` contracts as source of truth
- No automatic cross-repo type checking — acceptable tradeoff for V1
- Revisit if team grows beyond 2-3 developers or type drift becomes a recurring source of bugs
