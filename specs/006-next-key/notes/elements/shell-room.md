# Shell: does the document keep room?

## The answer

No. On the kit's own page, with its two default panes and no drag, the main pane is 130 px when the shell is at its narrowest row width (987 px), and stays under 322 px (`size.measure.2`, my measure for a readable line, pane box) until the shell is about 1180 px. A second fault turned up: on a phone, a sheet from the far side is not full width.

## What I saw

All **observed** with [the probe](../../probes/element-shell-room.mjs) in Playwright Chromium 153, Firefox 155 and WebKit 26.6, alike unless said.

Main pane width in px. Text is 28 px less. "Over" is how far the page scrolls sideways.

| Window | No side pane | One, rest / largest | Two, rest / largest | Two, with sides that shrink: rest / largest |
| --- | --- | --- | --- | --- |
| 988, own page, two docks | not measured | not measured | 131 / 28, over 281 | 322 / 322 |
| 988, `dev/shell.html` (shell 962, narrow) | 776 | 776 | 776 | 776 |
| 1013, dev (shell 987) | 801 | 466 / 267 | 130 / 28, over 269 | not measured |
| 1100, dev | 888 | 553 / 354 | 217 / 28, over 182 | 322 / 322 |
| 1200, dev | 988 | 653 / 454 | 317 / 28, over 82 | 322 / 322 |
| 1366, dev | 1154 | 819 / 620 | 483 / 86 | 483 / 322 |
| 1600, dev | 1388 | 1053 / 854 | 717 / 320 | 717 / 322 |
| 611 / 610 / 390 / 320, own page, two docks | 425 / 424 / 204 / 134 | narrow: panes overlay | | |
| the same, one dock | 505 / 504 / 284 / 214 | | | |
| the same, dev | 399 / 398 / 178 / 108 | | | |

- At rest the shell never overflows. With two panes dragged to their largest it does, up to about 1280 px.
- **Height.** Ten dock buttons end at 614 px. At 500 px high, with the body scrolling, wheel and End reach the last. With the app's `overflow: hidden` and `100vh` (practical-pig's rules), the wheel cannot; End can, because focus scrolls a hidden box. The wheel then cannot scroll back up. The same at 320 by 256. Three buttons fit at 320 by 256.
- **Overlay.** At 900 px the opened pane runs from 13 px below the window's top to its bottom, over the page's header (which ends at 175). With no dock on its side it still stands 93 px off the window's edge.
- **Phone sheet.** At 390 px the left sheet spans 0 to 390. The right one spans 44 to 297. The far-side rule in `shell.css` outranks the phone rule. `shell.md` says full width. Tabularius patches exactly this.
- **Paper** (Chromium only). With no height set, the main pane prints on: 60 paragraphs take 8 pages, against 5 without the shell. With `100vh` and `overflow: hidden`, one page, and the rest is lost.

**The three answers**

| Answer | Gains | Breaks or costs |
| --- | --- | --- |
| Sides shrink, main keeps 322 | Two panes fit from 988 px; no sideways scroll | At 1366 with both at 100, each splitter says 100 and draws 59. A press that does not move makes that pane jump 403 to 352 and the other 403 to 454 |
| Docks along the bottom at phone width | At 320 the main pane is 294 (dev page 268) | The attribute stays `vertical`: Down walks the row, Right does nothing. Ten buttons scroll sideways. The docks take height, not measured |
| A paragraph in `shell.md`, no code | Costs the kit nothing | Copied CSS brings both faults above. Curing them takes script, as tabularius found |

In my bottom-dock override a lone dock gets half the row. That is my CSS, not a finding.

**WCAG 2.2, 1.4.10 Reflow** ([text](https://www.w3.org/TR/WCAG22/#reflow), **read**). At 320 CSS px wide, vertically scrolling content must lose no information or function and need no scrolling in two directions. The height of 256 px applies to horizontally scrolling content. It names no least column width. It excepts interfaces that must keep toolbars in view. So (**reasoned**) a 134 px column that wraps and does not scroll sideways is poor, and not by this text a failure. A long word or a table that forces sideways scrolling inside it could change that; I did not test one.

## What surprised me

- `dev/shell.html` is narrow at a 988 px window: its frame takes 26 px, so the row starts at 1013.
- The lead's figures hold: 131 at 988 and 134 at 320, both pane widths, both with two docks.
- The height failure needs the app's own `overflow: hidden`. The kit alone scrolls.
- In WebKit one click on a dock button left the pane closed in three of four overlay cases. The recipe's [WebKit probe](../../probes/recipe-keep-this-beside-me-narrowing-webkit-click.mjs) already studies this; I did not look further.

## What I could not settle

- Why `dev/shell.html` with 60 added paragraphs prints 83 pages.
- A finger on a real phone, installed Safari, and printing outside Chromium.
- Whether splitter keys do anything visible while both sides are squeezed.
