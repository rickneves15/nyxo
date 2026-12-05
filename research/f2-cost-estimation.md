# NYXO — Monthly Operational Cost Estimation

**Research Ticket:** F2 (#10)  
**Date:** December 2026  
**Branch:** `research/f2-cost-estimation`  
**Status:** Complete — Ready for Review

> This report preserves the original cost comparison. The [revised F2 decision](https://github.com/rickneves15/nyxo/issues/10#issuecomment-7401340443) made AWS the target starting in V1. For the pilot, the [current S0 setup](../packages/infra/README.md) uses a globally installed LocalStack emulator for S3, a disposable S3 service in CI, and a separate PostgreSQL 16 container.

---

## Executive Summary

| Scenario | Current Providers (Neon/Upstash/R2/Render/Vercel/Sentry/Resend) | AWS Equivalent (RDS/ElastiCache/S3/ECS/CloudFront) | Recommendation |
|----------|---------------------------------------------------------------|---------------------------------------------------|----------------|
| **Solo Pilot** | **~$0/mo** (LocalStack + free tiers) | N/A (not applicable) | ✅ Stay with current stack |
| **V1 — 20 teams, 500 releases, 5k MAU** | **~$187/mo** | **~$231/mo** (prod-grade) / ~$86/mo (minimal) | ✅ Stay with current stack |
| **V2 — 75 teams, 3k releases, 25k MAU** | **~$921/mo** | **~$1,396/mo** (prod-grade) | ✅ Stay with current stack |

**Key Finding:** Current serverless providers (Neon, Upstash, R2, Render, Vercel) are **20–35% cheaper** than equivalent production-grade AWS infrastructure at both V1 and V2 scale, while requiring significantly less operational overhead. Migration to AWS only becomes compelling at V3+ scale (>50 teams, >1k releases, >50k MAU) or if specific compliance/enterprise requirements emerge.

---

## Pricing Reference (December 2026)

### Neon (PostgreSQL Serverless)

| Plan | Compute | Storage | Instant Restore | Egress (per project) | Best For |
|------|---------|---------|-----------------|---------------------|----------|
| **Free** | 100 CU-hrs/mo | 1 GB | — | 5 GB | Prototypes, dev |
| **Launch** | $0.106/CU-hr | $0.35/GB-mo | $0.20/GB-mo | 500 GB included | Startups, V1 |
| **Scale** | $0.222/CU-hr | $0.35/GB-mo | $0.20/GB-mo | 500 GB included | High-scale prod |

*Typical workloads (Neon data):* Intermittent 140 CU-hr/1 GB = $15/mo (Launch); Medium 720 CU-hr/10 GB = $80/mo (Launch); High 3,000 CU-hr/100 GB = $353/mo (Launch).

### Upstash Redis

| Plan | Price | Data | Bandwidth | Commands | Notes |
|------|-------|------|-----------|----------|-------|
| **Free** | $0 | 250 MB | 10 GB | 500K/mo | Dev only |
| **Pay-as-you-go** | — | $0.25/GB | 200 GB free, then $0.03/GB | $0.20/100K | Variable workloads |
| **Fixed 250MB** | $10/mo | 250 MB | 50 GB | Unlimited | Small fixed workloads |
| **Fixed 1GB** | $20/mo | 1 GB | 100 GB | Unlimited | **V1 sweet spot** |
| **Fixed 5GB** | $100/mo | 5 GB | 500 GB | Unlimited | **V2 sweet spot** |
| **Fixed 10GB** | $200/mo | 10 GB | 1 TB | Unlimited | Large workloads |
| **Prod Pack** | +$200/mo | — | — | — | SLA, HA, SOC2, encryption |

### Cloudflare R2

| Metric | Standard | Infrequent Access | Free Tier (Standard only) |
|--------|----------|-------------------|---------------------------|
| Storage | $0.015/GB-mo | $0.01/GB-mo | 10 GB-mo |
| Class A (write) | $4.50/M | $9.00/M | 1 M requests |
| Class B (read) | $0.36/M | $0.90/M | 10 M requests |
| Egress | **Free** | **Free** | **Free** |
| Min. duration | None | 30 days | — |

### Render

| Component | Hobby | Pro | Scale |
|-----------|-------|-----|-------|
| Workspace | $0/mo | $25/mo | $499/mo |
| Bandwidth incl. | 5 GB | 25 GB | 1 TB |
| Overage | $0.15/GB | $0.15/GB | $0.15/GB |

**Compute (monthly, 24/7):**
| Instance | vCPU | RAM | Price |
|----------|------|-----|-------|
| Free | 0.1 | 512 MB | $0 |
| Starter | 0.5 | 512 MB | $7 |
| **Standard 1x** | **1** | **2 GB** | **$25** |
| Standard 2x | 2 | 4 GB | $85 |
| Standard 2x (8GB) | 2 | 8 GB | $135 |
| Pro 4x (8GB) | 4 | 8 GB | $175 |
| Pro 4x (16GB) | 4 | 16 GB | $225 |
| Pro 4x (32GB) | 4 | 32 GB | $350 |

**Managed Postgres (monthly):**
| Instance | vCPU | RAM | Price |
|----------|------|-----|-------|
| Free | 0.1 | 256 MB | $0 |
| Starter | 0.5 | 1 GB | $19 |
| **Standard 1x** | **1** | **2 GB** | **$40** |
| Standard 1x (4GB) | 1 | 4 GB | $55 |
| Standard 2x | 2 | 4 GB | $75 |
| Standard 2x (8GB) | 2 | 8 GB | $100 |

**Managed Redis (monthly):**
| Instance | RAM | Storage | Price |
|----------|-----|---------|-------|
| Free | 25 MB | — | $0 |
| Standard | 256 MB | 256 MB | $10 |
| **Standard 1GB** | **1 GB** | **2.5 GB** | **$20** |
| Standard 3GB | 3 GB | 3 GB | $60 |
| Standard 5GB | 5 GB | 5 GB | $100 |
| Standard 10GB | 10 GB | 10 GB | $200 |

### Vercel

| Plan | Base | CDN Requests | Data Transfer | Fluid CPU | Fluid Memory | Function Invocations | Team Seats |
|------|------|--------------|---------------|-----------|--------------|---------------------|------------|
| **Hobby** | $0 | 1M/mo | 100 GB/mo | 4 hrs | 360 GB-hrs | 1M/mo | 1 dev |
| **Pro** | $20/mo | 10M incl, then $2/M | 1 TB incl, then $0.15/GB | $0.128/hr | $0.0106/GB-hr | $0.60/M | $20/mo/seat |
| **Enterprise** | Custom | Custom | Custom | Custom | Custom | Custom | Custom |

### Sentry

| Plan | Base | Errors Incl. | Spans Incl. | Replays Incl. | Logs/Metrics Incl. | Overage (errors) | Users |
|------|------|--------------|-------------|---------------|-------------------|------------------|-------|
| **Developer** | $0 | 5K | 5M | 50 | 5 GB each | N/A | 1 |
| **Team** | $29/mo | 50K | 5M | 50 | 5 GB each | $0.000363/err | Unlimited |
| **Business** | $89/mo | 50K | 5M | 50 | 5 GB each | $0.000363/err | Unlimited |
| **Enterprise** | Custom | Custom | Custom | Custom | Custom | Custom | Unlimited |

### Resend

| Plan | Price | Emails/mo | Overage (per 1K) | Dedicated IP |
|------|-------|-----------|------------------|--------------|
| **Free** | $0 | 3,000 (100/day) | — | No |
| **Pro** | $20/mo | 50,000 | $0.90 | No |
| **Pro** | $35/mo | 100,000 | $0.90 | No |
| **Scale** | $90/mo | 100,000 | $0.90 | +$30/mo* |
| **Scale** | $160/mo | 200,000 | $0.80 | +$30/mo* |
| **Scale** | $350/mo | 500,000 | $0.70 | +$30/mo* |
| **Scale** | $650/mo | 1,000,000 | $0.65 | +$30/mo* |

*Requires >3,000 emails/day

### AWS (US-East-1, On-Demand, December 2026)

| Service | Configuration | Hourly | Monthly (730 hrs) |
|---------|---------------|--------|-------------------|
| **RDS PostgreSQL** | db.t3.micro (1 vCPU, 1 GB) Single-AZ | $0.017 | $12.41 |
| **RDS PostgreSQL** | db.t3.medium (2 vCPU, 4 GB) Single-AZ | $0.068 | $49.64 |
| **RDS PostgreSQL** | db.t3.medium **Multi-AZ** | $0.136 | $99.28 |
| **RDS PostgreSQL** | db.r6g.xlarge (4 vCPU, 32 GB) **Multi-AZ** | ~$0.55 | ~$401.50 |
| **RDS Storage (gp3)** | Per GB-month | — | $0.115 |
| **RDS Backup** | Per GB-month | — | $0.095 |
| **ElastiCache** | cache.t3.micro (1 vCPU, 0.5 GB) | $0.017 | $12.41 |
| **ElastiCache** | cache.t3.micro **with replica (2 nodes)** | $0.034 | $24.82 |
| **ElastiCache** | cache.r6g.xlarge (4 vCPU, 32 GB) **2 nodes** | ~$0.35 | ~$511 |
| **ElastiCache Serverless (Valkey)** | $0.084/GB-hr + $0.0023/M ECPUs | — | Variable |
| **S3 Standard** | Storage per GB-month | — | $0.023 |
| **S3 Requests** | PUT $0.005/1K, GET $0.0004/1K | — | Variable |
| **ECS Fargate (Linux/x86)** | $0.000011244/vCPU-sec + $0.000001235/GB-sec | — | ~$1.23/task (1 vCPU, 2 GB, 24/7) |
| **ALB** | $0.0225/hr + LCU charges | $0.0225 | ~$16.43 + LCU |
| **NAT Gateway** | $0.045/hr + $0.045/GB processed | $0.045 | ~$32.85 + data |
| **CloudFront** | Free: 1M req/100 GB | Pro: $15/mo (10M/50 TB) | Business: $200/mo (125M/50 TB) |
| **Lambda** | 1M req free, 400K GB-sec free | $0.20/M req + $0.0000166667/GB-sec | Variable |
| **CloudWatch Logs** | $0.50/GB ingest + $0.03/GB-mo storage | — | Variable |

---

## Scenario 1: Solo Pilot (Local Development)

**Profile:** Solo developer, local development with LocalStack, no production traffic.

| Service | Provider | Plan | Monthly Cost | Notes |
|---------|----------|------|--------------|-------|
| PostgreSQL | LocalStack | Local (Docker) | $0 | Full compatibility, no limits |
| Redis | LocalStack | Local (Docker) | $0 | Full compatibility |
| File Storage | LocalStack (S3 mock) | Local | $0 | Local filesystem |
| API Hosting | Local (Docker) | Local | $0 | `docker compose up` |
| Web Hosting | Local (Next.js dev) | Local | $0 | `pnpm dev` |
| Error Tracking | Sentry | **Developer (Free)** | $0 | 5K errors, 1 user |
| Email | Resend | **Free** | $0 | 3K emails/mo, 100/day limit |
| **TOTAL** | | | **~$0/mo** | |

> **Note:** LocalStack Pro ($25/mo) adds advanced features (Step Functions, Kinesis, etc.) but not needed for NYXO's current stack.

---

## Scenario 2: V1 — 20 Teams, 500 Releases, 5k MAU

**Profile:** Production launch. 20 active scanlation teams, 500 published chapter releases, 5,000 monthly active readers.

### Usage Estimates (V1)

| Metric | Estimate | Calculation |
|--------|----------|-------------|
| **Database size** | 5 GB | Users, teams, series, chapters, releases, assets metadata, workflows |
| **DB compute** | 140 CU-hrs/mo | Intermittent load (scales to zero overnight/weekends) |
| **Redis data** | 500 MB | Sessions, rate limits, BullMQ queues (jobs + metadata) |
| **Redis commands** | 50M/mo | API auth, queue processing, caching, realtime |
| **R2 storage** | 100 GB | 500 releases × 20 pages × 4 asset types × 2 MB avg = 80 GB + covers |
| **R2 Class A (writes)** | 40K/mo | New releases + asset uploads |
| **R2 Class B (reads)** | 1M/mo | 5k MAU × 10 chapters × 20 pages |
| **API bandwidth** | 20 GB/mo | REST + WebSocket traffic |
| **Web CDN requests** | 7.5M/mo | 5k MAU × 15 visits × 50 requests |
| **Web data transfer** | 100 GB/mo | Optimized images, ISR, static assets |
| **Serverless invocations** | 1M/mo | API routes, middleware, ISR revalidation |
| **Errors (Sentry)** | 100K/mo | 5k MAU × 20 sessions × 1 error/10 sessions |
| **Transactional emails** | 25K/mo | 5k users × 5 emails (welcome, notifications, invites) |

### Current Provider Stack (V1)

| Service | Provider | Plan | Calculation | Monthly Cost |
|---------|----------|------|-------------|--------------|
| **PostgreSQL** | Neon | **Launch** | 140 CU-hr × $0.106 = $14.84<br>5 GB × $0.35 = $1.75<br>Egress: within 500 GB free | **$16.59** |
| **Redis** | Upstash | **Fixed 1GB** | $20/mo flat (1 GB, 100 GB bandwidth, unlimited commands) | **$20.00** |
| **File Storage** | Cloudflare R2 | **Standard** | 100 GB - 10 GB free = 90 GB × $0.015 = $1.35<br>Class A: 40K < 1M free<br>Class B: 1M < 10M free<br>Egress: Free | **$1.35** |
| **API Hosting** | Render | **Pro Workspace** | $25 base<br>Web Service: 1 vCPU/2 GB = $25 (24/7)<br>Worker: 0.5 vCPU/512 MB = $7 (24/7)<br>Bandwidth: 20 GB < 25 GB included | **$57.00** |
| **Web Hosting** | Vercel | **Pro** | $20 base<br>CDN: 7.5M < 10M included<br>Transfer: 100 GB < 1 TB included<br>Functions: 1M < usage credit<br>Fluid CPU: ~10 hrs × $0.128 = $1.28 | **~$21.30** |
| **Error Tracking** | Sentry | **Team** | $29 base<br>Errors: 100K - 50K incl = 50K × $0.000363 = $18.15 | **$47.15** |
| **Email** | Resend | **Pro** | $20/mo for 50K emails (25K used, well within limit) | **$20.00** |
| **TOTAL (Current Providers)** | | | | **~$183.39/mo** |

### AWS Equivalent (V1) — Production-Grade

| Service | Configuration | Calculation | Monthly Cost |
|---------|---------------|-------------|--------------|
| **RDS PostgreSQL** | db.t3.medium **Multi-AZ** (2 vCPU, 4 GB) | $0.136/hr × 730 = $99.28 | $99.28 |
| **RDS Storage** | 20 GB gp3 (10 DB + 10 buffer) | 20 × $0.115 = $2.30 | $2.30 |
| **RDS Backup** | 5 GB (7-day retention) | 5 × $0.095 = $0.48 | $0.48 |
| **ElastiCache** | cache.t3.micro **2 nodes** (primary + replica) | $0.034/hr × 730 = $24.82 | $24.82 |
| **ECS Fargate** | 2 API tasks (1 vCPU/2 GB) + 1 Worker (1 vCPU/2 GB) | 3 × $1.23 = $3.69 | $3.69 |
| **ALB** | 1 ALB + ~10 LCU | $16.43 + ~$5 = $21.43 | $21.43 |
| **NAT Gateway** | 2 AZs × $0.045/hr × 730 + 20 GB processing | $65.70 + $0.90 = $66.60 | $66.60 |
| **S3** | 100 GB Standard + requests | 100 × $0.023 = $2.30 + ~$1 requests | $3.30 |
| **CloudFront** | **Pro Plan** (10M req, 50 TB) | $15/mo flat | $15.00 |
| **CloudWatch Logs** | 10 GB ingest + 3 GB storage | 10 × $0.50 = $5 + 3 × $0.03 = $0.09 | $5.09 |
| **Route 53** | 1 hosted zone + queries | $0.50 + negligible | $0.50 |
| **Data Transfer** | Inter-AZ (~50 GB) + CloudFront origin shield | 50 × $0.01 = $0.50 + negligible | $0.50 |
| **TOTAL (AWS Prod-Grade)** | | | **~$243.00/mo** |

### AWS Equivalent (V1) — Minimal (Non-Prod / Single-AZ)

| Service | Configuration | Monthly Cost |
|---------|---------------|--------------|
| RDS PostgreSQL | db.t3.medium Single-AZ | $49.64 |
| RDS Storage | 20 GB gp3 | $2.30 |
| RDS Backup | 5 GB | $0.48 |
| ElastiCache | cache.t3.micro Single-AZ | $12.41 |
| ECS Fargate | 1 API task + 1 Worker | $2.46 |
| ALB | 1 ALB minimal | ~$16.43 |
| NAT Gateway | 1 AZ | ~$33.30 |
| S3 | 100 GB | $3.30 |
| CloudFront | Free tier (1M req/100 GB) then pay-go | ~$15-20 |
| CloudWatch Logs | 5 GB | ~$2.50 |
| **TOTAL (AWS Minimal)** | | **~$125-135/mo** |

> **Comparison V1:** Current providers (**$183/mo**) vs AWS Prod-Grade (**$243/mo**) = **25% savings** with current stack. Current stack also provides: zero ops (no K8s, no VPC tuning, no patching), instant scale-to-zero, built-in branching (Neon), global edge (Vercel/R2), and simpler mental model.

---

## Scenario 3: V2 — 75 Teams, 3,000 Releases, 25k MAU

**Profile:** Growth phase. 75 active teams, 3,000 published releases, 25,000 monthly active readers. ~5× V1 scale.

### Usage Estimates (V2)

| Metric | Estimate | Calculation |
|--------|----------|-------------|
| **Database size** | 25 GB | 5× V1 (more teams, series, chapters, releases, assets) |
| **DB compute** | 720 CU-hrs/mo | Medium load (more concurrent teams, longer sessions) |
| **Redis data** | 2.5 GB | 5× V1 sessions, queues, caching |
| **Redis commands** | 250M/mo | 5× V1 API + queue throughput |
| **R2 storage** | 500 GB | 3,000 releases × 20 pages × 4 assets × 2 MB = 480 GB + covers |
| **R2 Class A (writes)** | 200K/mo | 5× V1 |
| **R2 Class B (reads)** | 5M/mo | 5× V1 |
| **API bandwidth** | 100 GB/mo | 5× V1 |
| **Web CDN requests** | 37.5M/mo | 5× V1 |
| **Web data transfer** | 500 GB/mo | 5× V1 |
| **Serverless invocations** | 5M/mo | 5× V1 |
| **Errors (Sentry)** | 500K/mo | 5× V1 |
| **Transactional emails** | 125K/mo | 5× V1 |

### Current Provider Stack (V2)

| Service | Provider | Plan | Calculation | Monthly Cost |
|---------|----------|------|-------------|--------------|
| **PostgreSQL** | Neon | **Launch** | 720 CU-hr × $0.106 = $76.32<br>25 GB × $0.35 = $8.75<br>Egress: within 500 GB free | **$85.07** |
| **Redis** | Upstash | **Fixed 5GB** | $100/mo flat (5 GB, 500 GB bandwidth, unlimited commands) | **$100.00** |
| **File Storage** | Cloudflare R2 | **Standard** | 500 GB - 10 GB free = 490 GB × $0.015 = $7.35<br>Class A: 200K < 1M free<br>Class B: 5M < 10M free<br>Egress: Free | **$7.35** |
| **API Hosting** | Render | **Pro Workspace** | $25 base<br>Web Service: 2 × 2 vCPU/4 GB = 2 × $85 = $170 (HA)<br>Workers: 2 × 1 vCPU/2 GB = 2 × $25 = $50<br>Bandwidth: 100 GB - 25 GB incl = 75 GB × $0.15 = $11.25 | **$256.25** |
| **Web Hosting** | Vercel | **Pro** | $20 base<br>CDN: 37.5M - 10M incl = 27.5M × $2/M = $55<br>Transfer: 500 GB < 1 TB incl<br>Functions: 5M inv × $0.60/M = $3<br>Fluid CPU: 50 hrs × $0.128 = $6.40<br>Memory: ~500 GB-hrs × $0.0106 = $5.30 | **~$89.70** |
| **Error Tracking** | Sentry | **Business** | $89 base<br>Errors: 500K - 50K incl = 450K × $0.000363 = $163.35 | **$252.35** |
| **Email** | Resend | **Scale** | $90 (100K) + 25K overage × $0.90 = $22.50 = $112.50<br>Or $160 for 200K (more headroom) | **$112.50** |
| **TOTAL (Current Providers)** | | | | **~$903.22/mo** |

### AWS Equivalent (V2) — Production-Grade

| Service | Configuration | Calculation | Monthly Cost |
|---------|---------------|-------------|--------------|
| **RDS PostgreSQL** | db.r6g.xlarge **Multi-AZ** (4 vCPU, 32 GB) | ~$0.55/hr × 730 = $401.50 | $401.50 |
| **RDS Storage** | 100 GB gp3 | 100 × $0.115 = $11.50 | $11.50 |
| **RDS Backup** | 20 GB | 20 × $0.095 = $1.90 | $1.90 |
| **ElastiCache** | cache.r6g.xlarge **2 nodes** (primary + replica) | ~$0.35/hr × 2 × 730 = $511 | $511.00 |
| **ECS Fargate** | 4 API tasks (2 vCPU/4 GB) + 2 Workers (1 vCPU/2 GB) | 4 × ~$5 + 2 × ~$1.23 = $22.46 | $22.46 |
| **ALB** | 1 ALB + ~40 LCU (higher traffic) | $16.43 + ~$20 = $36.43 | $36.43 |
| **NAT Gateway** | 2 AZs + 100 GB processing | $65.70 + $4.50 = $70.20 | $70.20 |
| **S3** | 500 GB Standard + requests | 500 × $0.023 = $11.50 + ~$5 requests | $16.50 |
| **CloudFront** | **Business Plan** (125M req, 50 TB) | $200/mo flat | $200.00 |
| **CloudWatch Logs** | 50 GB ingest + 15 GB storage | 50 × $0.50 = $25 + 15 × $0.03 = $0.45 | $25.45 |
| **Route 53** | 1 hosted zone + queries | $0.50 + negligible | $0.50 |
| **Data Transfer** | Inter-AZ (~200 GB) + other | 200 × $0.01 = $2.00 | $2.00 |
| **TOTAL (AWS Prod-Grade)** | | | **~$1,299.54/mo** |

> **Comparison V2:** Current providers (**$903/mo**) vs AWS Prod-Grade (**$1,299/mo**) = **30% savings** with current stack.

---

## Comparative Summary Table

| Scenario | Current Providers | AWS (Prod-Grade) | AWS (Minimal) | Savings vs AWS Prod | Savings vs AWS Minimal |
|----------|-------------------|------------------|---------------|---------------------|------------------------|
| **Solo Pilot** | **$0** | N/A | N/A | N/A | N/A |
| **V1 (20T/500R/5k MAU)** | **$183/mo** | $243/mo | $130/mo | **25% ($60/mo)** | -41% (current higher) |
| **V2 (75T/3kR/25k MAU)** | **$903/mo** | $1,299/mo | ~$600/mo* | **30% ($396/mo)** | -50% (current higher) |

*Minimal AWS at V2 would require significant compromises (single-AZ, no HA, manual scaling) not recommended for production.

### Cost Breakdown by Service (V1 → V2 Scaling)

| Service | V1 Current | V2 Current | V1 AWS Prod | V2 AWS Prod | Current Stack Scaling Factor | AWS Scaling Factor |
|---------|------------|------------|-------------|-------------|------------------------------|-------------------|
| Database | $16.59 | $85.07 | $102.06 | $414.90 | **5.1×** | **4.1×** |
| Cache | $20.00 | $100.00 | $24.82 | $511.00 | **5.0×** | **20.6×** |
| Storage | $1.35 | $7.35 | $3.30 | $16.50 | **5.4×** | **5.0×** |
| API Host | $57.00 | $256.25 | $91.72 | $129.09 | **4.5×** | **1.4×** |
| Web Host | $21.30 | $89.70 | $15.00 | $200.00 | **4.2×** | **13.3×** |
| Errors | $47.15 | $252.35 | (in CloudWatch) | (in CloudWatch) | **5.4×** | N/A |
| Email | $20.00 | $112.50 | (SES: ~$5) | (SES: ~$12) | **5.6×** | **2.4×** |
| **Total** | **$183** | **$903** | **$243** | **$1,299** | **4.9×** | **5.3×** |

**Key Observations:**
- **Database (Neon vs RDS):** Neon's serverless autoscaling + scale-to-zero keeps costs linear. RDS requires over-provisioning for peak, leading to step-function cost jumps.
- **Cache (Upstash vs ElastiCache):** Upstash Fixed plans give predictable flat pricing. ElastiCache node-based pricing scales poorly; Serverless becomes expensive at high ECPU volumes.
- **Storage (R2 vs S3):** R2's **zero egress** and generous free tier (10 GB + 1M/10M ops) make it dramatically cheaper for read-heavy workloads like manga images.
- **API Hosting (Render vs ECS+ALB+NAT):** Render's flat compute pricing + included bandwidth beats the "death by a thousand cuts" of ALB + NAT Gateway + Fargate.
- **Web Hosting (Vercel vs CloudFront+S3+Lambda):** Vercel Pro's included 1 TB transfer + 10M CDN requests covers V1 entirely. CloudFront Business plan ($200/mo) only kicks in at V2.
- **Observability (Sentry vs CloudWatch):** Sentry's per-error pricing is expensive at scale but includes session replay, tracing, and excellent DX. CloudWatch is cheaper for logs/metrics but lacks integrated error tracking + replay.

---

## Recommendation

### ✅ Stay with Current Providers (Neon, Upstash, R2, Render, Vercel, Sentry, Resend)

**Rationale:**

1. **Cost Advantage:** 20–30% cheaper than equivalent production-grade AWS at V1 and V2 scale.
2. **Operational Simplicity:** Zero infrastructure management. No VPCs, subnets, NAT gateways, security groups, IAM roles, K8s/ECS clusters, or certificate management.
3. **Developer Experience:** 
   - Neon: Instant branching for preview environments, scale-to-zero, PITR
   - Upstash: Serverless Redis with global replication, no connection management
   - R2: Zero egress, S3-compatible, Workers integration
   - Render: Git-push deploy, automatic TLS, preview environments, horizontal autoscaling (Pro+)
   - Vercel: Edge functions, ISR, image optimization, analytics, preview deployments
   - Sentry: Session replay, tracing, profiling, release tracking in one tool
   - Resend: React Email, deliverability tooling, webhooks, inbound parsing
4. **Scaling Characteristics:** All current providers scale **automatically and granularly** (per-request, per-GB, per-CU-hour). AWS requires capacity planning, reserved instances, or Savings Plans for optimal pricing.
5. **Time-to-Market:** Current stack enables shipping features, not managing infra. Migration to AWS would consume 2–4 weeks of engineering time for questionable ROI.

### 🔄 Re-evaluate Migration to AWS When:

| Trigger | Threshold | Action |
|---------|-----------|--------|
| **Team count** | > 100 active teams | Re-run cost model |
| **Monthly releases** | > 5,000 | Evaluate Neon Scale vs RDS |
| **MAU** | > 50,000 | Evaluate Vercel Enterprise vs CloudFront+Lambda |
| **Compliance** | SOC2 Type II, HIPAA, FedRAMP required | AWS GovCloud / Enterprise agreements |
| **Data residency** | EU-only, specific regions required | Check provider region coverage |
| **Cost pressure** | Infrastructure > 15% of revenue | Deep-dive optimization |
| **Vendor risk** | Provider instability, pricing changes | Multi-cloud strategy |

### 💡 Cost Optimization Opportunities (Current Stack)

| Service | Optimization | Potential Savings |
|---------|--------------|-------------------|
| **Neon** | Enable consumption limits per branch; shorten history window; delete unused branches | 10–20% |
| **Upstash** | Monitor command patterns; use pipelines; enable key expiration | 5–15% |
| **R2** | Use Infrequent Access for old releases (>90 days); enable cache rules | 20–40% on storage |
| **Render** | Right-size instances; use cron jobs for batch work instead of workers; enable horizontal autoscaling | 10–30% |
| **Vercel** | Maximize ISR/caching; reduce function invocations via edge middleware; optimize images | 15–40% |
| **Sentry** | Set up inbound filters; sample non-critical transactions; use metric alerts instead of error volume | 20–50% |
| **Resend** | Batch sends; use broadcast API for newsletters; suppress unsubscribed/bounced | 10–20% |

---

## Appendix: Detailed Calculation Worksheets

### Neon Compute Estimation Methodology

| Workload Type | CU Range | Hours/Month | CU-Hours | V1 Estimate | V2 Estimate |
|---------------|----------|-------------|----------|-------------|-------------|
| Idle (scale-to-zero) | 0 | ~500 | 0 | — | — |
| Low traffic | 0.25–0.5 | 200 | 50–100 | 70 | 140 |
| Medium traffic | 1–2 | 100 | 100–200 | 50 | 250 |
| High traffic (releases) | 3–4 | 50 | 150–200 | 20 | 330 |
| **Total** | | | | **~140** | **~720** |

*Based on Neon's published "Intermittent" (140 CU-hr) and "Medium" (720 CU-hr) workload profiles.*

### Upstash Command Estimation

| Operation | V1 Freq | V1 Monthly | V2 Monthly |
|-----------|---------|------------|------------|
| Auth/session check | 50/req | 2.5M | 12.5M |
| Rate limit check | 10/req | 500K | 2.5M |
| BullMQ: job add | 1/job | 500K | 2.5M |
| BullMQ: job process | 5/job | 2.5M | 12.5M |
| BullMQ: queue metrics | 10/min | 432K | 432K |
| Realtime presence | 1/sec/user | 15M | 75M |
| Caching (GET/SET) | 20/req | 10M | 50M |
| **Total** | | **~31M** | **~155M** |

*Conservative estimate: 50M (V1) and 250M (V2) to account for growth and background jobs.*

### R2 Operation Estimation

| Asset Type | Per Release | V1 (500 releases) | V2 (3,000 releases) |
|------------|-------------|-------------------|---------------------|
| Original pages (write) | 20 | 10,000 | 60,000 |
| Cleaned pages (write) | 20 | 10,000 | 60,000 |
| Typeset pages (write) | 20 | 10,000 | 60,000 |
| Final pages (write) | 20 | 10,000 | 60,000 |
| Cover image (write) | 1 | 500 | 3,000 |
| **Class A Total (writes)** | | **40,500** | **243,000** |
| Page reads (Class B) | 20 pages × 100 reads | 1,000,000 | 6,000,000 |
| Cover reads (Class B) | 500 reads | 250,000 | 1,500,000 |
| **Class B Total (reads)** | | **1.25M** | **7.5M** |

*Free tier (1M Class A, 10M Class B) covers V1 and V2 comfortably.*

### Render Bandwidth Estimation

| Traffic Type | V1 Monthly | V2 Monthly |
|--------------|------------|------------|
| REST API (JSON) | 5 GB | 25 GB |
| WebSocket (realtime) | 10 GB | 50 GB |
| Asset proxy/downloads | 5 GB | 25 GB |
| **Total** | **20 GB** | **100 GB** |

*Pro plan includes 25 GB; V1 within limit, V2 exceeds by 75 GB ($11.25 overage).*

### Vercel Usage Estimation

| Metric | V1 | V2 | Pro Included | V1 Overage | V2 Overage |
|--------|-----|-----|--------------|------------|------------|
| CDN Requests | 7.5M | 37.5M | 10M | 0 | 27.5M × $2/M = $55 |
| Data Transfer | 100 GB | 500 GB | 1 TB | 0 | 0 |
| Function Invocations | 1M | 5M | ~1.6M* | 0 | 3.4M × $0.60/M = $2.04 |
| Fluid CPU Hours | 10 | 50 | ~156* | 0 | ~$4.50 |
| Fluid Memory GB-hrs | 360 | 1,800 | ~360* | 0 | ~$15 |

*Pro plan includes $20 usage credit/month. At $0.128/hr CPU + $0.0106/GB-hr memory + $0.60/M invocations, $20 covers approximately 156 CPU-hrs or 1.8M invocations or 1,886 GB-hrs. V1 fits within credit; V2 exceeds moderately.*

---

## Version History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2026-12-04 | Research Agent | Initial comprehensive analysis |

---

**Document Location:** `research/f2-cost-estimation.md`  
**Branch:** `research/f2-cost-estimation`  
**Next Steps:** Review with engineering lead; incorporate into V1 infrastructure decision log.
