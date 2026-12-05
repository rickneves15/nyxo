# J3 — AssetGrid Prototype

- **Status:** Rick selected the contact sheet as the default prototype view, with the stage matrix available as an alternate view. The production screens will be designed and specified separately.
- **Related work:** [C1 — Solo pilot journeys](https://github.com/rickneves15/nyxo/issues/15), J3 / slice S4. The [J6 reader](reader-j6-validation.md) was approved before starting J3.

## Design question

During chapter production, should the workspace lead with visual inspection, stage coverage, or batch intake? All three versions use the same eight-page demo chapter, destination picker, and upload queue so the comparison is about the layout.

The selected prototype keeps the upload, preview, and queue panels in place while switching the chapter inventory between thumbnails and the page-by-stage table.

| URL variant | Layout | Trade-off |
| --- | --- | --- |
| `sheet` | **Contact sheet.** Large thumbnails grouped by asset type, with upload and inspection beside the artwork. | Makes visual differences easy to spot; comparing stages requires switching tabs. |
| `pipeline` | **Stage matrix.** A page-by-type table shows available and missing slots together. | Reveals missing work across stages; visual inspection is secondary. |
| `intake` | **Intake desk.** Upload controls and the queue come first; a compact inventory and preview sit alongside. | Makes repeated batches easier; the chapter is less visible at a glance. |

## Try it

From the checkout root:

```sh
cd prototypes/asset-grid-j3
pnpm install --ignore-workspace --frozen-lockfile
pnpm dev --hostname 127.0.0.1 --port 4311
```

The prototype uses its own lockfile and runs outside the production workspace.

Open `http://127.0.0.1:4311/prototype/asset-grid`. Choose **Stage matrix** to show the table or **Contact sheet** to return to thumbnails. The original intake-first comparison is still accessible at `?variant=intake`.

1. Leave the destination on page 06 and type Cleaned, then select **Load demo files** or drop two images.
2. Review the queued destinations and open a preview before sending.
3. Select **Fail next confirmation** and send the batch. The second file should be confirmed and the first should offer **Retry** without asking for the file again.
4. Retry, then open the newly filled slot from the inventory. Switch variants during the flow to compare the same state.

## Scope and evidence

The prototype checks JPG, PNG, and WebP, a 50 MB maximum, the 800 px minimum short side, and whether the image decodes. Batch placement is sequential from the chosen page, in selection order. Files past the last page or targeting an already queued slot are rejected. Sending and confirmation are simulated, and all files and queue state stay in the current tab. Reloading keeps the URL variant and resets the demo data.

Browser checks in Chromium covered the three variant URLs, switching with a live queue, drag and drop, accepted and rejected files, simulated progress, confirmation failure and retry, preview and keyboard focus, and the page boundary. The matrix remained usable at a 375 px emulated viewport. Type checking and the Next.js build passed.

The prototype exercises the four image types prioritized in the S4 journey: Raw, Cleaned, Typeset, and Final. Non-image translation assets, asset versioning, real storage, and the published-release correction flow are outside this experiment. Sequential page assignment is a prototype choice; confirm it before making it an S4 requirement.
