# Working cells and columns

## The answer

The grid earns its keyboard when the work is moving among many one-press controls. For typing into fields, or cells with several buttons, a plain table does about as well or better, since the arrows never reach inside those cells. Sight, hiding and moving need no grid.

## What I saw

Observed is [the probe](../../probes/working-cells-and-columns.mjs), in Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6, all three unless named. WebKit's plain Tab skips links and buttons.

**Fields and buttons**

- Observed, three weights from before the table: 8 Tab presses plain, 6 keys in the grid (Tab, Down, Right, Tab, Tab, Tab). WebKit: 3 against 6.
- Observed: 120 Tab stops plain (40 in WebKit), 41 in the grid; all forty fields remain stops.
- Observed: on a weight's cell, Enter, F2 and typing do nothing; Tab enters the field and only Shift+Tab returns. Escape, Enter and Left stay in the field. Up and Down change the weight.
- Read: the [Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/grid/#gridNav_inside) offer Enter and Escape as conventions, not requirements. [WAI-ARIA 1.2](https://www.w3.org/TR/wai-aria-1.2/#grid) is stronger: authors *should* provide a way into a cell holding a field or several controls. The kit has none.
- Observed: with two buttons in a cell, Tab runs through every such button from the top, whatever row you leave. In WebKit only Option+Tab reaches them. Down on one scrolls the page (Chromium, Firefox).

**Move up**, observed

| The page's script | Plain table | Grid |
|---|---|---|
| `before()` on the row | focus falls to the page; the second and third press do nothing | focus stays; the same row keeps moving |
| `moveBefore()` (none in this WebKit) | focus stays | focus stays |
| moves the row above instead, `after()` | focus stays | focus stays |

- Read: [`moveBefore()`](https://developer.mozilla.org/en-US/docs/Web/API/Element/moveBefore) is not Baseline.
- Read: [dragging movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) asks for a single-pointer way without dragging: a button, not a key alone. The [rearrangeable listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/examples/listbox-rearrangeable/) offers both.

**What stays in sight**

- Observed, at 1000 and 390 px: the header leaves with the window in every arrangement. With a height it stays while the box scrolls.
- Observed: `position: sticky` on the first column, from the page, holds. The selected row's tint and bar survive. But held cells are transparent, so other text runs through them, and the next headers paint over the corner. Reasoned: it needs a background and a `z-index`.
- Observed: in a cascade layer declared before the kit's, the rule loses to the bar's `position: relative`, and the selected name scrolls away.
- Observed: arrowing left leaves some focused cells under the held column; without it, some start outside the box. Reasoned: `scroll-padding` is the thing to try.
- Observed: a box with a height and nothing focusable is a Tab stop that scrolls in Chromium and Firefox, not in WebKit. With `grid` and a height, Firefox adds that stop before the grid.

**A column put away**

- Observed: the fourth column sorts correctly every time.

| How the third column is hidden | Arrows | The grid's tab stop, if it was in that column |
|---|---|---|
| `hidden` on its cells | skip it | moves on |
| `:nth-child` and `display: none` | skip it | stays on the hidden cell: **Tab passes the grid by** |
| `col` and `visibility: collapse` | land on the invisible cell | stays there |
| `col` and `display: none` | the column is not hidden at all | |

- Reasoned: the page or app must offer the way back, outside the table, since the hidden header is gone. The Authoring Practices' [data grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/data-grids/) uses a button above it.

## Treegrid

Read: a [treegrid](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/) adds rows that open and close their children, a level per row, and keys for both. A `tbody` per group, with a heading row, gives one level in an ordinary table; a tree beside a table keeps the columns flat. Its pattern and example warn that support is uneven. Both at once: a bill of materials comparing weights across nested parts. **Hypothetical**; I found no observed use.

## What surprised me

- The grid's fewer presses come only from leaving one field per row as a stop (reasoned).
- Down in a number field, the natural move to the next order, changes this order's weight.

## What I could not settle

- What a screen reader says, and installed Safari.
- Whether people expect Enter to move down the column. Watching the task would settle it.
