# S9 — Solo pilot validation

Related issues: [pilot exit #56](https://github.com/rickneves15/nyxo/issues/56), [two complete runs #50](https://github.com/rickneves15/nyxo/issues/50), and [pilot metrics #20](https://github.com/rickneves15/nyxo/issues/20).

## Repeat the technical verification

Run the [Playwright browser check](../../../scripts/pilot-validation.py) from the repository root with Docker Compose 2.24.4+ and Python 3.10+ with `venv` support. It uses the first two seeded development Chapters and generates distinct PNGs in memory for each release, asset type, page, and correction. It uses no source artwork, and its result does not count toward operator acceptance.

Use a fresh Compose project and unused loopback ports so the check can create both releases without affecting an existing NYXO installation. The Compose override keeps the disposable PostgreSQL instance off the host port. The subshell keeps the port overrides out of subsequent development commands:

```sh
(
  set -e
  pilot_project="nyxo-pilot-check-$$"
  pilot_compose() {
    docker compose -p "$pilot_project" -f compose.yaml -f scripts/pilot-validation.compose.yaml "$@"
  }
  export NYXO_WEB_PORT=13050 NYXO_API_PORT=18850 NYXO_S3_PORT=14550
  pilot_python="$(mktemp -d)"
  trap 'pilot_compose down --volumes; rm -r -- "$pilot_python"' EXIT

  python3 -m venv "$pilot_python"
  "$pilot_python/bin/python" -m pip install playwright==1.61.0
  "$pilot_python/bin/python" -m playwright install chromium --only-shell
  pilot_compose up --build --wait
  "$pilot_python/bin/python" scripts/pilot-validation.py --project "$pilot_project" ||
    { pilot_compose logs api web localstack; exit 1; }
)
```

The script derives the Web and API ports from the named disposable Compose project. For both Chapters it checks the seven stages, uploads all catalogued pages for four image asset types, previews intermediate assets, and records annotated QA. It verifies private publication, three reader layouts, and unchanged publication metadata and reader URL during and after correction. The first run exercises rejection and rework. The check also verifies unauthenticated API denial and Web sign-in redirection, reader position recovery, keyboard navigation, and a side tap in a mobile viewport.

The script exits nonzero on a failed check and reports the current Chapter and operation. Each completed release prints its ID.

The command prints service logs on browser-check failure and removes the disposable project's containers and volumes when it exits.

## December 14, 2026 technical verification

### Content provenance

| Source | Files used |
| --- | --- |
| [The Tale of Peter Rabbit, Project Gutenberg #14838](https://www.gutenberg.org/ebooks/14838) | `peter11.jpg`, `peter12.jpg` |
| [The Tale of Benjamin Bunny, Project Gutenberg #14407](https://www.gutenberg.org/ebooks/14407) | `11-tb.jpg`, `12-tb.jpg` |

Project Gutenberg identifies both items by Beatrix Potter as public domain in the United States. The selected files are original illustrations from the items' `images/` directories. Two pages from each work were used as sample Chapters in a disposable catalog. Artwork was resized and padded to meet the pilot image limit, with separate processing passes for the `raw`, `cleaned`, `typeset`, and `final` slots. No artwork or signed URLs are committed.

### Results

On December 14, 2026, the technical verification used compiled API and Web apps, PostgreSQL 16, LocalStack S3, and Playwright Chromium. Both runs used the browser workspace to select a Chapter, create a release, work through tasks, upload the four image types, record annotated QA, grant a private publication, read it, and submit a replacement for re-review.

| Sample release | ChapterRelease ID | Publication ID | Draft to Published | Total automation time | Initial image uploads | Correction submissions |
| --- | --- | --- | --- | --- | --- | --- |
| Peter Rabbit | `01a276fc-ad60-75fd-b7e6-aeb92aeff49a` | `01a276fc-bcc9-76b1-a336-44d2596eaf6e` | 4.3 s | 7.0 s | 8/8 | 2 |
| Benjamin Bunny | `01a276fc-c8b9-76a0-be41-afad41a2a41c` | `01a276fc-d6e0-74a6-8b6a-9dbf01365a7a` | 3.9 s | 5.6 s | 8/8 | 1 |

- **Private reading:** both published releases loaded their signed images, and the API denied unauthenticated reader requests. The runs exercised RTL and LTR keyboard navigation, page-position recovery, vertical long strip, and RTL side-tap navigation in a touch-enabled viewport.
- **Correction:** both readers served the original page during review. The first run deliberately rejected an initial replacement, restarted and completed the reopened QA task, and approved a resend. In both runs approval swapped the page on the next read without changing the release ID, publication ID, publication timestamp, or reader URL.
- **Blockers resolved:** earlier passes exposed a stale Web Team UUID and missing browser preflight methods for `PATCH` and `DELETE`. The final pass completed both releases.
- **Supporting checks:** 217 API tests with PostgreSQL and LocalStack, nine compiled HTTP smoke checks, 12 workspace-script checks, workspace typecheck and builds, and Docker builds for both Compose images.

## December 17, 2026 technical verification

The checked-in browser script completed two synthetic Shiranui releases on the merged pilot in a fresh Compose project. Both releases stayed private, served the original page during correction review, and served the replacement at the same reader URL after approval. The first release exercised QA rejection and rework. The run also verified guest denial, sign-in redirection, and mobile page navigation. All 18 tests in the [PostgreSQL and LocalStack pilot integration suite](../../../apps/api/src/infra/database/drizzle/seed.integration.test.ts) passed.

On the first published release, a separate Chromium check verified visible keyboard focus, navigation across all three layouts, and reachable settings controls at native 200% browser zoom. Escape returned focus to **Reader settings**. The browser's accessibility tree exposed the chapter heading, reading progress, page navigation, and settings dialog. The [S7 screen-reader check](../specs/s7-private-reader-web.md#accessibility-verification) still needs confirmation of the spoken announcements.

## Operator acceptance

The [PRD](../product-baseline-before-consolidation.md#success-criteria-and-validation) requires Rick to operate the Web workspace and complete two independent releases with public-domain material and no technical blocker. Use the [local `nyxo` Compose setup](../../../packages/infra/README.md#run-all-services-in-docker). Staging and numerical targets are optional. The technical results above are automated and leave both operator runs pending.

For each run:

1. Confirm the source and public-domain status, prepare the pages, and have the corresponding canonical Chapter available in the pilot catalog. The development seed alone does not establish eligibility.
2. Sign in, open **Production board**, select the Chapter, and create a Draft. Upload `raw`, `cleaned`, `typeset`, and `final` images as you work through Translation, Cleaning, and Typesetting. Finish the QA task, add review notes and a page annotation, approve, and publish privately.
3. Open the reader, check the pages, and save the URL of a page to correct. Submit its replacement from release detail. Reopen that URL during QA and confirm the original is still visible. Re-review and approve the replacement, then verify the corrected page at the same URL.
4. Record the content provenance, release ID, reader URL, QA and correction outcomes, and any blocker. Cycle time and rework effort can inform a later review without serving as acceptance thresholds.
