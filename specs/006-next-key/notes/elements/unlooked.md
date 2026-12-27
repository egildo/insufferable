# The four matters nobody had examined

Probe: [element-unlooked.mjs](../../probes/element-unlooked.mjs), Playwright's Chromium 153, Firefox 155, WebKit 26.6. Each matter has a wrong case that it catches. `ax()` is Playwright's reckoning, not the engine's tree; "Chromium's tree" is the engine's.

## Landmarks of an ordinary page

**Something is missing: the demo, the app example and the starter have no `main`.**

| Page | Landmarks | Outside them |
| --- | --- | --- |
| `examples/app`, `dev/demo.html` | banner, navigation "Notebook"; no `main` | the whole document |
| page written by `init` | none | everything |
| `dev/shell.html` | banner, one main, two complementary, one **nameless** | dock buttons |
| `dev/studio.html` | one main, two complementary, one region, all named | dock buttons |

- observed: in `dev/shell.html` the Styles pane and its splitter point at `styles-title`, which does not exist. Both go unnamed.
- observed: `header` and `footer` inside `article` or a named `section` are not landmarks. Inside `dialog`, `role="dialog"` or `div.card` they are banner and contentinfo. read: [HTML-AAM](https://www.w3.org/TR/html-aam-1.0/#el-header) exempts only `main` and the sectioning elements ([`dialog.md`](../../../../src/components/dialog.md)'s markup does this).
- read: one `main`, and all content inside landmarks, is the [practice's guidance](https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/), not a requirement.
- reasoned: a one-screen tool gains from `main` too, for one line. Owners: `examples/app`, `dev/demo.html`, `scripts/init.mjs`, and the missing heading in `dev/shell.html`.
- reasoned: the example's `nav` holds three commands and no link. The [role](https://www.w3.org/TR/wai-aria-1.2/#navigation) is for getting about documents, so a `div` would be truer.

Listen to: whether a dialog's "banner" misleads. Until then, leave the dialog alone.

## The counts of a table that shows a part

**The kit says nothing false until the app numbers its rows. Then the element's sort breaks the numbers, unless the app cancels it.**

- read: [`aria-rowcount`](https://www.w3.org/TR/wai-aria-1.2/#aria-rowcount) is needed when only part of the rows is in the document. Each [`aria-rowindex`](https://www.w3.org/TR/wai-aria-1.2/#aria-rowindex) *must* be greater than the one before. The header row counts, so rows 26 to 50 are numbered 27 to 51.
- observed, three engines, plain and `grid`: after one sort, indices 27, 28, 29 stand as 28, 29, 27. A command cancelled by the app keeps them in order.
- observed: a `caption` saying "rows 26 to 28 of 1000" becomes the table's name. A `hidden` row leaves Chromium's tree.
- **unknown:** what the tree reports with the two attributes. Neither Chromium's protocol nor Playwright shows row counts.
- reasoned: the caption is the least that works. [`table.md`](../../../../src/components/table.md) already tells an app that holds rows elsewhere to cancel `--sort`. It should say that a page holding a part is such an app, because sorting 25 of 1000 also makes `aria-sort` untrue.

Listen to: moving down a column of a numbered part. Is it "row 27 of 1001"?

## Words in place of a bare number

**Nothing false as built. Words the app adds stay true only if the app rewrites them, and the splitter sets a trap.**

- observed: `aria-valuetext` survives the element's writes and is never updated by them. "300 pixels" stayed after one key and after a drag.
- observed: the splitter sends `input` **before** it resizes the pane. Words measured from the pane are one step behind. Words worked out from `.value` and the pane's limits are true. Nothing is sent at the start, or when the app sets the value.
- reasoned: sizing the pane before sending `input`, in [`splitter.ts`](../../../../src/components/splitter.ts), would remove the trap.
- reasoned: the splitter's bare number is a true place from 0 to 100. The kit should add no words.
- observed: for a slider or meter, a unit in the label ("Sugar, in grams", as `dev/slider.html` has) is in the name. [The slider's note](./slider.md) found that an `output` is not.
- observed: [`meter.md`](../../../../src/components/meter.md)'s example writes no number, though its text says one is written beside it. `dev/meter.html` puts it in the label. Copy that.
- **unknown:** whether `aria-valuetext` is spoken. Chromium's protocol showed it empty or as the bare number, even on a `div` slider.

Listen to: the splitter after an arrow, and a meter. Is "Structure, 30" or "Disk used, 72" enough?

## Roles that hide what is inside them

**Nothing needed. Every name on the kit's pages keeps the words inside it.**

- read: WAI-ARIA's [roles that flatten](https://www.w3.org/TR/wai-aria-1.2/#childrenArePresentational) are button, checkbox, img, meter, menuitemcheckbox, menuitemradio, option, progressbar, radio, scrollbar, separator, slider, switch and tab. `menuitem`, `treeitem` and `summary` are not on it, unlike the brief's list. Hiding is *should not*, not *must not*.
- observed: across the development pages and the app example, the things inside are counts, status words, tags and keys. Names are "Recipes 1", "Print log new", "By mail M", "Paragraph Paola Esempio .name".
- observed: no control sits inside a button, tab or option, and no heading inside a `summary`. The wrong case, a link in a button, was caught.
- observed: a named icon in a tab joins its name.
- observed: a tree row's name starts with its tag, in capitals in Chromium's tree. [The tree's plan](./tree.md) owns how rows are named.

Listen to: "Recipes 1". Does the bare count need a word? That word would be the app's.
