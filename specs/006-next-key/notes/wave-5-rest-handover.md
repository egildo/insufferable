# Wave 5: paper and long code, card and chips, no buttons in a toast

## 5.2 Paper, and long code

**Received.** `shared-paper.patch` without `manual.md`. The screen rule was in no patch.

**Done.** `pre` folds everywhere, in a rule of its own in `base.css`; `mark` keeps its ground on paper. The comments say so. `dev/page.css` still needs `white-space: pre;` in its `pre` rule.

**Checked.**
- `element-shared-lead.mjs paper --built`, Chromium PDF: holds. On 54e20be three lines fail: the command and the address are cut at 14 pt, the mark has no coloured pixels.
- `element-base.mjs`: no dev page moves. Three lines under "mark on paper" now fail ("the ground survives only with a rule"): the scout's control describes the kit before this.
- A script of the builder's, at 320 px in three engines, `pre` in a block, card, cell, flex row, grid, dialog, popover, pane, details, with `samp`, with `overflow: auto`, right to left: a command folds in all of them. On 54e20be it stays one line and widens the card, cell, flex, grid and pane to 1142 px or more.
- An app's `white-space: pre` still wins and scrolls.

**Left.** A word with nowhere to break (an address of 100 letters) still gives a card, cell, flex row, grid or pane its own width in Chromium and WebKit (about 1133 px, one line), and in Firefox 941 px: `break-word` does not lower the least width. As before the change, not worse. In a dialog with the `open` attribute the page is 521 px wide at 320, before and after. Safari, Firefox and a printer: not printed.

## 5.3 Card and chips

**Received.** `records-card.patch` and `records-chips.patch`, without the integrator's files.

**Done.** The patches, and in `card.md`: "**The title is a heading,** of whatever level the page needs.", in the manner of `dialog.md` ("The title is a heading, `h1` to `h4`, of whatever level the page needs").

**Checked.**
- `element-records-pages.mjs card chips`, three engines: all hold but the two `demo page` lines, which wait for the join. In a clone with the join hunks of `records-chips.patch` those two hold. On 54e20be it stops at the card's title link.
- `element-records-chips.mjs chips`: holds. On 54e20be "the kit as built" fails in three engines.
- The script of `chips.md`, as printed, in an empty page inside a form: Enter, Space, held Enter, pointer, refusal, late answer, list drawn again, last chip, two lists, buttons with no type. The next place is right in each, and no held Enter sends. Without the repeat guard, three forms are sent.
- `element-chips.mjs` and `element-card.mjs` now fail: they describe the pages before.

**Left.**
- `dev/card.html`, and `dev/demo.html` and the example app after the join, have no repeat guard: a held Enter still empties their lists. On the card page six repeats remove all three.
- The printed script stops with an error if a `--remove` comes from outside a `.chips` list. The kit sends it from chips only.
- "leaves the focus alone if the person has gone elsewhere" is words: the two changes shown by the text (`async`, `await`) do not do it, and the focus is taken back.
- In WebKit a click does not focus a button, so after a refused click the focus is on the page, where it already was.

## 5.4 No buttons in a toast

**Received.** `news-toast.patch` without `dev/index.html`, `manual.md`, `specs.md`.

**Done.** As patched. No rule, token or drawing removed.

**Checked.**
- `element-news-lead.mjs --built`: 123 lines hold. It holds on 54e20be too; with the print rule taken out of `toast.css`, "on paper" fails in three engines.
- A script of the builder's on `dev/toast.html`, three engines: two presses leave one message with no button, an earlier timer does not take the later one, it goes. On 54e20be two messages stay, with buttons.
- `dev/toast.html` and the examples of `toast.md` have no Undo, `danger` or plain button. `toast.md` names Undo and `danger` in its prose.
- `test/standard.test.ts` passes; with `dev/toast.html` moved away, check 1 fails.
- `element-toast.mjs` stops at its Undo control, and `tried-news.mjs` cannot lay the patches on the built tree: both describe the kit before.

**Guessed.** Nothing.

**Left.** The join hunks. The drawing still has a close button, and the token's description still speaks of buttons. No screen reader.

`pnpm build`, `pnpm typecheck` and `pnpm test` (117 of 117) pass.

## Repaired, after the join

- **Paper.** `dev/page.css` keeps its columns on the screen only. A link in a mark takes the mark's colour, in `link.css`. The manual gives a `pre` that scrolls a role, a name and a tab stop.
- **Chips.** A part breaks only when it is the chip's one `code` or `span`. The card, the empty state and the dialog let their list of chips be narrower than its content. The held Enter is refused on the card's page, the demo and the example app; the printed script passes over a `--remove` from outside a list, and the document says how to wait for an answer and when to leave the focus alone.
- **Toast.** The datasheet and the two token descriptions speak of one message, with nothing to press. The drawing is as it was.
