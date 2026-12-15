# S9 — Solo pilot validation

Related issues: [pilot exit #56](https://github.com/rickneves15/nyxo/issues/56), [two complete runs #50](https://github.com/rickneves15/nyxo/issues/50), and [pilot metrics #20](https://github.com/rickneves15/nyxo/issues/20).

## Content provenance

| Source | Files used |
| --- | --- |
| [The Tale of Peter Rabbit, Project Gutenberg #14838](https://www.gutenberg.org/ebooks/14838) | `peter11.jpg`, `peter12.jpg` |
| [The Tale of Benjamin Bunny, Project Gutenberg #14407](https://www.gutenberg.org/ebooks/14407) | `11-tb.jpg`, `12-tb.jpg` |

Project Gutenberg identifies both items by Beatrix Potter as public domain in the United States. The selected files are original illustrations from the items' `images/` directories. Two pages from each work were used as sample Chapters in a disposable catalog. Artwork was resized and padded to meet the pilot image limit, with separate processing passes for the `raw`, `cleaned`, `typeset`, and `final` slots. No artwork or signed URLs are committed. The default `Shiranui` seed is a separate fictional fixture.

## Technical verification

On December 14, 2026, the technical verification used compiled API and Web apps, PostgreSQL 16, LocalStack S3, and Playwright Chromium. Both runs used the browser workspace to select a Chapter, create a release, work through tasks, upload the four image types, record annotated QA, grant a private publication, read it, and submit a replacement for re-review.

| Sample release | ChapterRelease ID | Publication ID | Draft to Published | Total automation time | Initial image uploads | Correction submissions |
| --- | --- | --- | --- | --- | --- | --- |
| Peter Rabbit | `01a276fc-ad60-75fd-b7e6-aeb92aeff49a` | `01a276fc-bcc9-76b1-a336-44d2596eaf6e` | 4.3 s | 7.0 s | 8/8 | 2 |
| Benjamin Bunny | `01a276fc-c8b9-76a0-be41-afad41a2a41c` | `01a276fc-d6e0-74a6-8b6a-9dbf01365a7a` | 3.9 s | 5.6 s | 8/8 | 1 |

- **Private reading:** both published releases loaded their signed images, and the API denied unauthenticated reader requests. The runs exercised RTL and LTR keyboard navigation, page-position recovery, vertical long strip, and RTL side-tap navigation in a touch-enabled viewport.
- **Correction:** both readers served the original page during review. The first run deliberately rejected an initial replacement, restarted and completed the reopened QA task, and approved a resend. In both runs approval swapped the page on the next read without changing the release ID, publication ID, publication timestamp, or reader URL.
- **Blockers resolved:** earlier passes exposed a stale Web Team UUID and missing browser preflight methods for `PATCH` and `DELETE`. The final pass completed both releases.
- **Supporting checks:** 217 API tests with PostgreSQL and LocalStack, nine compiled HTTP smoke checks, 12 workspace-script checks, workspace typecheck and builds, and Docker builds for both Compose images.

## Operator acceptance

The technical pass verifies the flow. The recorded times are automation timings, and the deliberate correction rejection does not measure operator QA performance. The [PRD](../prd.md#success-criteria-and-validation) requires Rick to complete at least two releases as the operator, using public-domain material. Record the operator's cycle time, QA outcomes, correction effort, and any blocker before deciding the pilot exit.

Use [the `nyxo` Compose setup](../../packages/infra/README.md#run-all-services-in-docker) for a local run. In the production board, create a Draft from a verified Chapter, work through the stages, upload each page's assets, review and publish privately, and exercise the reader and a replacement before recording the result.
