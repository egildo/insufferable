# Splitter

**The answer.** Not yet. A drag and a plain arrow speak as a range input does, and in the kit's shell value and width agree within a pixel. But a still press sends `change`, modified keys are cancelled, late CSS leaves the value at 0, and Chromium's forced colours erase the grip.

Probe: [element-splitter.mjs](../../probes/element-splitter.mjs). Everything below is **observed** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 unless marked. "Real" means a known tool meets it; "invented" means I made the case.

## What I saw

### Loses or misstates something

- **A press that does not move** sends `change`; a native range sends nothing. Real: tabularius guards against it. A cancelled touch that never moved does the same (Chromium). An app that stores on `change` stores a width nobody chose (**reasoned**).
- **Drag out and back** sends `input`, `change`; the range sends `input` only.
- **Smallest repair** (served copy): send `change` after a drag only if the value differs from the one at `pointerdown`. Both cases then match the range, and tabularius's `keepWidth`, run from its source, still works.
- **Forced colours, Chromium:** the grip is not painted, at rest or focused. With no outline either, focus cannot be told from rest. In ordinary colours it shows, longer when focused. Giving `::before` `CanvasText`, and `Highlight` on `:focus-visible`, brought both back.
- **The stylesheet after the script:** value 0, `inline-size: 0px` written, pane at its smallest, and it stays so. A press would then store 0. Real: `dev/studio.html` loads its scripts late for this.
- **Modified keys:** Alt+Left, Command+Left and Right, Control+Home and Control+Enter move the splitter and are cancelled. The range moves too but cancels none.
- **A pane allowed to shrink** (real: tabularius): value 100, expected 521 px, drawn 233. An arrow sends `input` and `change` for 95 and nothing moves.

### A sentence for splitter.md

- **The pane must be there when the splitter connects.** Added one by one (invented): no value or name, pane not sized, `hidden` never watched; the first arrow jumps to 55. Added in one call: fine.
- **It watches only that pane** (invented). Removed: splitter shown beside nothing. Redrawn under the same id: value 80, expected 463, drawn 322, `hidden` ignored. `aria-controls` changed: the new pane is sized, but hiding it leaves the splitter shown.
- **The largest width must be a length** (invented). At `50%` or `none` the pane sits at 233 px whatever the value, End included. `40rem` holds.
- **Root text size changed after loading** (invented): value 50; drawn 377 against 471 at 20 px, 466 against 754 at 32 px, 377 against 283 at 12 px. The next change of value mends it (**reasoned**).
- **Enter restores only what a key collapsed.** Enter, Enter and Home, Enter return to 70. After a drag to the smallest, or a stored 0, Enter gives 50. After arrows down from 20 it gives 5, the last step.

### Not worth touching

- Value and width, both sides and directions, at 0, 33, 100.
- An arrow at the limit is silent (Firefox's range sends `change`).
- Pane hidden mid-drag: the drag ends, a later hover moves nothing.
- A release outside the window, Chromium and WebKit: one `change`, the drag ends.

## What surprised me

- **WebKit selects text** while the splitter is dragged (41 characters); Chromium and Firefox select none.
- **A common ring rule** for forced colours reaches the splitter only from `ins.components` or outside any layer. From `ins.base` it loses to the element's `outline: none`.
- The repair does not replace tabularius's `pointermove` guard: on a shrunk pane a tiny move still jumps to the drawn width (**reasoned**).

## What I could not settle

- **Firefox, release outside the window:** the emulation delivered a `pointermove` at x 0 and no `pointerup`; value 0, and the drag stayed live on hover. Probably the harness; installed Firefox would settle it.
- **Firefox forced colours:** the emulation forces a test box but still paints the grip, longer when focused. A real contrast theme would settle what shows.
- **Text selection in installed Safari,** and whether Back by key is really lost (the probe sees only the cancelling).
