# Wave 2, the scripts: the handover

2.3 Tree, 2.6 Tooltip and 2.10 The starter page, on `wave-2-scripts` from `5f688c3`. Build, types and 111 tests pass after each task. “Before” is a fresh built copy at `5f688c3`. Engines are Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

## 2.3 Tree

**Received.** The tree's part of `panes-ready.patch`, and two sentences to add to `tree.md`. `notOurs` was in the kit.

**Done.** The patch applied whole. The two sentences are in `tree.md`, one under *Without script* and one after the sentence on a node's own name.

**Checked.**

- `node specs/006-next-key/probes/element-panes-lead.mjs keys rows`: all hold. Before, the faults fail in the three engines.
- `node specs/006-next-key/probes/tried-panes-tree.mjs`: all hold but one line in WebKit, *all rows filtered out: Tab passes the tree*, which fails the same way before. Before, 46 lines fail.
- `node --test test/keys.test.ts` with the new test on the old `keys.ts`: *Enter and Space select* fails.
- The two sentences, on a page of my own. Without the script every row shows, a click sends and writes nothing, and a submitted form carries no field. With a `small.tag` inside a wrapper, `q` does not find *Jar Quince* and `j` does. A tag that is the row's own child is left out.
- And back again: a row hidden and shown is reached; the chosen row hidden and shown gets the Tab stop back; all rows hidden and shown leave one stop; a tree moved in the page still watches `hidden`; after half a second Space chooses again.
- Older probes that describe the old tree and now fail or stop: `element-tree.mjs`, `element-tree-rows.mjs`, `recipe-look-before-choosing-tree.mjs`, `recipe-look-before-choosing-edges.mjs`.

**Guessed.** With its script, too, a tree sends nothing with a form. I wrote the sentence where it was asked, under *Without script*.

**Left.** A click on a `role="button"` or a `contenteditable` name in a row still chooses. The document names four controls and these are not among them.

**Repaired.**

- A name that wraps in the source kept its newline, so *quince pa* stopped at *Quince jelly*. White space is now collapsed in the names given to `typeAhead`. With that line out, the new case in `element-panes-lead.mjs keys` fails in the three engines.
- `#freeId` walks from each row's place, so 1000 rows put before 3000 take about a third of a second. A number that only goes up took 11 to 21 ms and was taken out again: `shared-names.patch` puts the shared `freeId`, which counts that way, in its place. A new case in `rows` asks for 2000 different ids from 1000 rows before 1000.
- In WebKit a click on a box or a button left the focus on the row, and Space chose the row. The control, or a label's control, is now focused, unless its own handler has given the focus to something else, such as the field of a rename. Two cases in `rows` hold it: without the line the first fails in WebKit, and without its condition the second fails in the three engines.
- `keys` also holds that after a letter that matches and one that does not, Space leaves the page where it is. With `if (searching) event.preventDefault()` out it fails in the three engines.

## 2.6 Tooltip

**Received.** `overlays-tooltip.patch`.

**Done.** The patch applied whole. No edit by hand.

**Checked.**

- `node specs/006-next-key/probes/element-overlays-lead.mjs --built tooltip`: all hold. Before, the Escape, the pointer on the hint, the tap in Firefox and the edge in forced colours fail.
- A page of my own, before and after: Escape and then the pointer again shows the hint again; in a dialog a second Escape closes the dialog in Firefox and WebKit; a hint inside a popover leaves it open.
- Older probes that describe the old fallback and now fail or stop: `element-tooltip.mjs`, the *before* cases of `tried-overlays-tooltip.mjs`, the tooltip in a dialog in `map-repairs.mjs`, the tap in `recipe-explain-while-i-type-trial.mjs`.

**Guessed.** Nothing.

**Left.**

- In Firefox and WebKit a click on the control now closes the hint, until the pointer leaves and returns. Before, it stayed. In Chromium it stays, before and after. A hint popover is closed by a press outside it. `tooltip.md` says so.

**Repaired.**

- A bare `popover` or `popover="auto"` closed an open menu as the hint showed. The element now writes `hint` over both, and `tooltip.md` says so. With the old condition back, the new case in `element-overlays-lead.mjs --built tooltip` fails in the three engines.
- In the fallback, a control removed before the delay ended still got its hint. The timer now asks `control.checkVisibility()`, which does not count `visibility: hidden`. With it out, the new case fails in Firefox and WebKit. A removed control was tried, a hidden one not.
- In the fallback, a press before the delay ended did not stop the hint. A `pointerdown` on the control now clears the timer. With the `clearTimeout` out, the new case fails in Firefox and WebKit. It is not asked of Chromium, which has `interestfor`. The pointer moving on to the control's own icon started the delay again; a move inside the control now counts for nothing, and a case of its own holds that.
- `dev/shadow.html?fallback` still expected `popover="manual"`. It expects `hint`, and has no failure in Chromium and Firefox. The old page on the old build failed that one check in both.

## 2.10 The starter page

**Received.** `shared-starter.patch`.

**Done.** The patch applied whole.

**Checked.**

- `node --test test/init.test.ts`: 5 pass. With the new test on the old `init.mjs` one fails, on `<main>`. With one `type` taken out it fails, and with one `id` misspelt it fails.
- `init` and `build` in a new folder, opened in the three engines: a `main`; the button opens the dialog by click, Enter and Space; Close and Escape close it; a click outside closes it; the tabs go and come back; no sideways scroll at 320 px; inside a form the tabs and the button still work; no missing file and no console message. The old page fails on the `main`, the button and the form.

**Guessed.** Nothing.

**Left.** A screen reader.
