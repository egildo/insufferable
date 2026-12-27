# Keep this beside me: the room runs out

## The answer

Showing the focused pane over the document at once (B) keeps the word, caret, selection and scroll in all three engines. Its prices: at 900 px it covers 322 of the main pane's 714, and Escape then leaves the focus on `body`. D, the pane kept in the row until the person leaves it, covers nothing but leaves the main pane 79 px wide at 600, loses the first click in the main pane, and turns a press on the pane's own dock button into "open as overlay".

## The candidates

[Before and after](../../probes/recipe-keep-this-beside-me-narrowing-variants.mjs), on three shipped lines of `shell.js`. A is as shipped. B (6 lines) shows the focused pane as `popover="auto"`, C (6) as `manual`, and D (17) waits for `focusout`.

## What I saw

**Observed** in Chromium 153.0.8010.12, Firefox 155.0 and Playwright WebKit 26.6 unless said. [Main probe](../../probes/recipe-keep-this-beside-me-narrowing.mjs), [follow-up](../../probes/recipe-keep-this-beside-me-narrowing-followup.mjs).

| | A | B | C | D |
| --- | --- | --- | --- | --- |
| Focus, next letters | lost | kept | kept | kept |
| Main pane seen at 900, of 714 | 714 | 392 | 392 | 379 wide |
| At 600, of 414 | 414 | a bottom sheet over it | same | 79 wide |
| Escape | on `body` | closes, focus `body` | nothing | nothing |
| Click in main pane | works | closes and works | pane stays | first click lost |
| Its dock button | opens | closes | closes | reopens as overlay |
| Widen with the focus in the field | lost | stays | stays | stays |

- **A** keeps word and selection in the hidden field, but WebKit's hidden `contenteditable` still took the next letter.
- **A** fires `change` on the half word of an input or textarea. B fires nothing.
- **Other side** closes in all four, and no pane toggled twice.
- **Widening.** The platform remembers what had focus at [`showPopover()`](https://html.spec.whatwg.org/multipage/popover.html#show-popover), not the source, and [returns it on hiding](https://html.spec.whatwg.org/multipage/popover.html#hide-popover-algorithm), attribute removal included (**read**, HTML standard). Under B that is the field, so widening keeps it and Escape has nowhere to go. An overlay opened by its button still jumps there on widening (Chromium, Firefox) under all four.
- **Escape repair tried (R):** focus the button, show, refocus the field. Escape reaches the button, but `change` fires on the half word, the toolbar's page error returns, and WebKit moves a `contenteditable` caret to the start.
- **A head button, no dock** (practical-pig's shape): B works, though the pane stops 80 px short of the edge. Where that is its toolbar's only disclosure, B must use `setAttribute`: with the kit's `set()` the button still says expanded after Escape.
- **C** stays `manual` when closed and reopened by its button, so Escape and outside clicks never work until the next widening. **Reasoned** from the code: the other side's button would then open a second overlay.
- **D's lost click:** the pane closes on button-down, the main pane slides 335 px, and the release lands elsewhere. A full-width button hides this.
- **Focus in the main pane**, even just after typing in the side one: all four behave as shipped.
- **Quick and stepped resizes,** and text enlarged alone (root at 200%, tried as shipped), behave like a plain narrowing, apart from the WebKit fault below.

## WebKit

**Observed**: it is the engine, and the kit is exposed to it. A custom state added once, on a page with no kit, was gone 200 ms later in 5 of 30 loads in one run and 28 of 30 in another; Chromium and Firefox lost none. The shell keeps its memory of "narrow" in that state set. When it vanishes, the next fit closes the overlay just opened (1 to 5 of 30 clicks); with the memory in a plain field, 0 of 60 failed. **Reasoned**: the same loss is why the shell sometimes stayed narrow at 1400. `ResizeObserver` itself was sound. ([Counts](../../probes/recipe-keep-this-beside-me-narrowing-webkit.mjs), [cause](../../probes/recipe-keep-this-beside-me-narrowing-webkit-click.mjs).)

## What surprised me

D is neither simpler nor kinder once the person reaches for the document. WebKit kept the caret. A start-side pane under B covers the start of every line.

## What I could not settle

- Whether installed Safari drops custom states. A real Safari running the no-kit case would say.
- Touch keyboards, IME composition and screen readers: not tried.
- The styling that reads `:state(narrow)` after WebKit drops it: a plain field does not restore that.
- The real `pick.html` head is crowded; its button may lie under the overlay (**reasoned**, not run).
