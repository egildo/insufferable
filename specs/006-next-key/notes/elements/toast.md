# toast

## The answer

The rule holds for both tabularius toasts, on two conditions the pages must meet. A refused copy goes in a callout beside its button, scrolled into view; news about the whole page goes in a line at the head that does not scroll. Beyond the example, the kit should hide toasts on paper and say in `toast.md` that the next message replaces the last.

## What I saw

**Observed** unless marked, in Playwright's Chromium 153, Firefox 155, WebKit 26.6 ([probe](../../probes/element-toast.mjs), [paper](../../probes/element-toast-paper.mjs)). Widths 1200 and 390, copy button near the top and bottom.

**The two that hold a control.**

| Message and place | In view | Covers the control in use | Tab presses to its button | Moves the text being read |
| --- | --- | --- | --- | --- |
| Copy refused, toast | always | 63% of the copy button, at 390 | 4 | no |
| Refused, callout beside, as the handler stands | **not at all** near the bottom | nothing | 2 | 184–213 px near the top |
| Refused, the same plus `scrollIntoView({block:'nearest'})` | always | nothing | 2 | 184–213 px |
| Stale, toast | always | about 80% of the field, at 390 near the bottom | 3 or 4 | no |
| Stale, callout at the head of the scrolled page | **no**, once scrolled | nothing | 1 or 2, backwards | no |
| Stale, the same made `sticky` | always | **all** of the field, near the top | 1, backwards | no |
| Stale, callout in a line that does not scroll | always | nothing | 1 or 2, backwards | 100–124 px |

- `text.select()` focuses the textarea but did not scroll to a callout below the window.
- What separates the stale message: nobody pressed, so there is no "beside". It needs a place that stays in view. **Reasoned** from tabularius's markup: its shell scrolls the panes, not the header, so it has one.

**Words only** ([the example](./toast-example.html)).

- Two messages or twelve, 100 ms apart, replaced or piled: typed words, caret and focus unchanged. Control: a message that takes the focus loses the typing.
- The one timer removes the last message.
- Control, `dev/toast.html`: focus on Undo, pointer leaves, the toast goes and the focus falls to the body.

| Piled, the first message is wholly out of reach from | "Quince paste saved." | The stale sentence, two lines |
| --- | --- | --- |
| 1200 × 500 | the 11th | the 8th |
| 390 × 700 | the 15th | the 11th |

The wheel does not bring it back. Thirty replaced messages leave one, in view, so the fault is the page's. Practical-pig replaces; tabularius piles.

**Paper** (Chromium only for the sheets).

- Without a rule the toast prints on all three sheets, and lies over text on the two full ones.
- The page's line removes it, and so does the same line inside `ins.components` on a copy of the sheet. An app undoes the latter with an unlayered `.toasts { display: grid }`.
- So the line belongs in the kit.

**Left over** if no failure goes in a toast. A list only.

`warn` and `danger`:

- `tokens/toast.tokens.json`: 4, 7–13 (the variant), 52–57, 58–63
- `src/components/toast.css`: 8; `toast.md`: 15, 18; `toast.component.kdl`: 2, 7
- `dev/toast.html`: 26–30, 34, 44, 45; `dev/index.html`: 445–453, 463; `dev/callout.html`: 113, 118
- `src/components/callout.md`: 10; `CHANGELOG.md`: 20
- Built or synced: `dist/`, `examples/app/insufferable.css` (932, 3130), `figcraft/insufferable.figcraft`
- `manual.md`, `guide.md`, `specs.md`: none by name
- tabularius `src/inspect/app.js`: 750 and 1545 take `warn` by default; 757 sets it
- practical-pig `app/pick.html`: 515, `danger`, through `msg(…, true)` on some thirty lines

A button in a toast: `toast.css` 8; `toast.md` 11–12; `toast.tokens.json` 4; `toast.component.kdl` 7 and its `Close`; `dev/toast.html` 31; `dev/index.html` 450; `dev/callout.html` 120; tabularius `app.js` 750, 1545, and `page.css` 683.

`--dismiss` elsewhere: `src/commands.ts` 29; `specs.md` 540; `dev/properties.html` 52, 72, 87; `dev/studio.html` 165, 272. So the command stays.

## What surprised me

- **Against the rule:** the toast never moves what she is reading. A callout that comes into view moves it or, if sticky, covers something.
- No toast with a button served better than a well-placed callout. A badly placed callout serves worse than the toast.

## What I could not settle

- What is spoken for two toasts, or an `alert` inside a `status` region.
- Whether she notices a line at the head. Nobody was watched.
- Tabularius itself: my pages are rebuilds.
- Printed sheets from Firefox and Safari.
