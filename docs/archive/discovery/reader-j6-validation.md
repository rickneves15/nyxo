# J6 — Private Reader Prototype Validation

- **Date:** 2026-12-04
- **Status:** Approved by Rick after the technical retest on 2026-12-04.
- **Source:** [J6 in C1](https://github.com/rickneves15/nyxo/issues/15) · [Prototype](../../../prototypes/reader-prototype.html) · pilot slice S7

## What was tested

The J6 prototype is intended to test three reading layouts, resuming a reading position, and navigation by keyboard or touch. Chromium 159 was exercised through Playwright at 1280 × 900 and at a touch-enabled 375 × 812 viewport, over local HTTP.

The original inline script failed in both viewports. To isolate the remaining problems, the first follow-up neutralized the six invalid assignments in a browser-only copy and substituted deterministic test images. This was diagnostic evidence. The retest below exercised the corrected prototype itself.

## Initial findings

| Finding | Browser evidence |
| --- | --- |
| **Startup is blocked.** | The page remained on its loading overlay. Both Chromium and `node --check` reported `Invalid left-hand side in assignment` for the optional-chain assignments in `syncModalToState()` (lines 1941–1964). |
| **Layout selection and keyboard direction partly work once startup is bypassed.** | The diagnostic copy rendered one selected layout at a time. Left advanced the page counter in manga mode; Right advanced it in western mode; Down advanced it in long strip. Both paginated modes rendered all 19 images in a vertically stacked document. Changing the counter and scrolling the document did not establish a distinct one-page-at-a-time experience. |
| **Reading position and layout do not reliably resume.** | Normal long-strip scrolling moved the document while the tracked reader element's scroll offset stayed at zero. The page indicator also stayed put when scrolling. `saveSettings()` used an undefined `saved` variable, so the selected layout was not persisted and reload started in the default manga layout. Native browser scroll restoration did not restore the reader's layout and page state together. |
| **Touch behavior breaks across layout changes.** | A synthetic swipe dispatched to the initially active manga layout advanced its counter; the same input path did not change the counter after switching to western or long strip. The gesture listener is bound to the reader active at startup. Emulated vertical swiping could scroll the document natively, but did not advance reader progress. At 375 px, the image covered the western layout control in an exercised scroll state and intercepted the click. |
| **Focus did not move into settings.** | The settings dialog opened and Escape closed it. The close button did not receive keyboard focus after opening. Full keyboard and assistive-technology checks are still outstanding. |
| **Image failure has no usable fallback.** | With the remote image requests deliberately failed, all 19 placeholders remained in the loading state with no error or retry feedback. |

## Retest after corrections

The corrected HTML passed the same browser checks both as a directly opened file and over local HTTP. It uses embedded demo images and styles and made no external requests during the retest.

| Check | Result |
| --- | --- |
| Startup and all three layouts | Passed. The reader opens and displays only the selected page in manga and western modes; long strip shows the continuous sequence. |
| Keyboard and mobile controls | Passed. Direction-aware arrows changed the visible page on desktop. Touch swipes changed it in both paginated modes, a side tap advanced the page, and native vertical swiping scrolled the long strip. The layout controls stayed operable at 375 px. |
| Progress and resumption | Passed. In long strip, scrolling updated the page indicator; reload restored the layout, page, and scroll offset. Switching away and back also recovered the previous position. The prototype stores positions locally per chapter, release, and layout; this is an experiment for S7, not a decision about synchronized history. |
| Settings | Passed. Focus moved to the close button on open and returned to the invoking control on Escape. The theme could be changed from the dialog. |
| Image failure | Passed. With a deliberately invalid image on the first attempt, the page showed an error and a retry recovered the image. |

Rick approved moving on to J3. Manual checks on physical touch devices and with a screen reader remain relevant to the production reader specification.

Authentication, private publication and release authorization are part of the pilot specification, outside this static prototype. The mock chapter and multi-team selector are demonstration data; they do not change the pilot's single-release scope or public-domain content requirement.
