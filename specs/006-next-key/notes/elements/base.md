# The base layer: long lines and the ground of `mark`

## The answer

Neither rule changed a control, and `mark` behaves as phase 1 said. The two long-line rules are not equal. `pre-wrap` mends the command and breaks aligned columns; `overflow-wrap: break-word` mends only an address in an ordinary block, not one in a card, table cell, flex or grid item.

## What I saw

**Observed** with [the probe](../../probes/element-base.mjs): Playwright Chromium 153, Firefox 155, WebKit 26.6; paper is Chromium only, A4, 15 mm, backgrounds off. The rules were appended to the built sheet inside `ins.base`.

**The pages in `dev/`** (45, without `shadow.html`; folds, panels, dialogs and popovers opened)

- No control changed size at 320 or 1280.
- No page's `scrollWidth` changed. Those that scrolled at 320 still do (`count`, `popover`, `type`; `listbox` in Firefox and WebKit).
- Yet 24 pages changed at 320, and 22 at 1280. `pre-wrap` alone does it: the markup under each sample wraps, and the folds and sections around it change size. `overflow-wrap` alone moved none (Chromium).
- The comment in [`dev/page.css`](../../../../dev/page.css), "scrolling rather than wrapping", would become false.

**Long matter at 320** (`scrollWidth` in Chromium, as built to with the rules)

| Where | Width |
| --- | --- |
| address in a paragraph or a tag | 527 to 320 |
| address in a flex item, grid item, card or table cell | stays 527 to 630 |
| address in a button (`nowrap`) | stays 757 |
| command, also in a flex item | 1189 to 320 |

WebKit agrees. Firefox already breaks these addresses, except in a button. **Reasoned:** `break-word` does not lower a box's smallest width, so a box sized by its content stays wide.

**Table columns.** A `pre` cell beside prose, at 1280: the prose column goes from 77 to 234 px, because the table had overflowed (1292 px) and now fits. A short `pre` cell changes nothing at either width.

**Aligned columns**

| | Lines of the three-line block at 320 | Page width | Paper |
| --- | --- | --- | --- |
| as built | 3 | 1189 | command loses its end; text at 67% |
| with the rules | 8 | 320 | all printed, full size |
| `#t { white-space: pre }` | 3 | 776 | all printed, text at 88% |
| the same in `@media screen`, with `overflow-x: auto` | 3 | 320 | as with the rules |

The page's unlayered line wins. Opting out on screen needs the scroll and, by phase 1, `tabindex="0"`. The selected text of a wrapped command has no line break.

**`mark`**

- In a paragraph, a `pre` and a table cell, the ground is absent as built and present with the rule.
- The page's own `@media print { mark { print-color-adjust: exact } }` gives the same pixel count.
- Without either, nothing else tells the words apart: they print black, the text around them `rgb(28, 26, 24)`.

**Shadow root**

- The rules arrive inside.
- A slotted paragraph receives `break-word`. A slotted `pre` is not wrapped, and a slotted `mark` gets no print rule.
- The cut in `dev/shadow.html` does **not** take the wrapping back. Adding `overflow-wrap: inherit` to its `:host` rule does.
- That page's own checks give the same counts both ways in Chromium and Firefox.

**Where the base's prose lives.** **Read:** there is no `type.md`. The head of [`base.css`](../../../../src/base.css) describes the layer, and [`manual.md`, "The page"](../../../../manual.md), "Bare HTML", is where a reader would look. It says nothing about long lines or paper. A new rule would also touch the cut in `dev/shadow.html`.

## What surprised me

- The brief's test "only pages that scrolled sideways change" fails: the pages that changed did not scroll, and those that scrolled did not change.
- Against "a page's own line would do": it does, identically, for both rules. What the kit adds is only that nobody has to write it.
- Against the test for entry: on screen nothing is lost without `break-word` or `pre-wrap`; the reader can scroll the page. The loss is on paper, for the command. For `mark` the words stay and the marking goes.

## What I could not settle

- Paper in Firefox and Safari: needs printing by hand.
- A long address on paper, with and without `break-word`: not tried.
- Whether Firefox breaks a long word with no slashes or hyphens in a paragraph: not tried.
- What the clipboard receives.
