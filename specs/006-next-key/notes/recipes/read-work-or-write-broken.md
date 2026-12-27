# Read it, work down it, or write in it: the attempt to break it

**The answer.** The rule of thumb survives: a checkbox leaves the arrows to the table, a field needs them. What breaks is the promise that each kind then behaves as its key table says. The weightiest break is a slow script: tick a box before it arrives, and the grid's arrows are dead and the next Tab leaves the whole table.

[The probe](../../probes/recipe-read-work-or-write-break.mjs) copies the recipe's own markup. It exits 1, because each break is written as the thing an author would expect. Unless marked, lines are **observed** with it in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, the same in all three.

## Breaks that worked

| The change | What happened | Smallest repair |
| --- | --- | --- |
| **A late script.** Focus is on order 41's box when `table.js` arrives. | Down scrolls the page and stays on 41. Tab then leaves the table, past every other row. With the script first, Down reaches 42. | In the kit: on connecting, take the cell that already has the focus (**reasoned**, from `connectedCallback` and `#onKeydown` in `table.ts`). |
| **A Remove button in each written row**, no `type`. | Enter in Champion's field presses Vranja's Remove. With `type="button"` it saves. | Say the "harmless button" rule under *Write in it* too. |
| **A notes column** with a `textarea`. | Enter makes a new line and saves nothing. | The key table should say "in a one-line field". |
| **Enter on a radio in the order queue.** | The row moves and the focus falls to the page. A stranger's build [reported this](./read-work-or-write-built.md); the recipe's script is unchanged. | Move the neighbour, not the chosen row (**reasoned**). |
| **A variety with two batches**, its name spanning two rows (`rowspan`), sorted by kilograms. | The second batch, 30, lands alone at the top and loses its name. The heading says `ascending`. | Say that such a table cannot be sorted by the kit: one row, one name. |
| **Enter pressed twice on Finish**, the app removing the row at once. | The grid moves the focus to the next Finish, and order 42 is finished too. In a plain table only 41 is. | Name it as a price of *Work down it*. |

One weaker break: copy the weights table for a second column, "Jars", keeping `id="kg"` and `id="vranja"`, and its fields are not named "Vranja Jars". Duplicate `id`s are the author's error, but the recipe's bare ids invite it. Say they must be unique.

## Breaks that did not work

- **The app redraws every row** of the grid while she is on order 42's box: the focus stays there.
- **Right to left.** Down, then Left, reaches order 42's link. The held names stay at the right edge.
- **A weight not yet taken**, an empty cell or a dash: it sorts first going up and last going down, and nothing is lost.

## Links checked

All **read**, from the pages themselves.

| The recipe says | The source |
| --- | --- |
| Handsontable's Enter goes down | [Holds](https://handsontable.com/docs/javascript-data-grid/keyboard-shortcuts/): while editing, it completes the entry and moves below. |
| AG Grid's Enter stays | [Holds](https://www.ag-grid.com/javascript-data-grid/cell-editing-start-stop/) by default; a setting makes it go down. |
| WCAG asks for a way by simple presses, level AA | [Holds](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html): a single pointer without dragging. |
| One `td` in the column stops a name heading its row, without `scope` | [Holds](https://html.spec.whatwg.org/multipage/tables.html#row-header). |
| The BelType studio's keys (`table-cells.js`) | Holds: Enter down, Tab on, Escape leaves, leaving the box writes. |

## What surprised me

The recipe is right about the time before the script. The fault is in the moment of arrival.

## What I could not settle

- The late script was injected after the focus was placed, not delayed over a slow network. A module in the page's head still arrives after the page can be used (**reasoned**).
- The double Enter was two separate presses with an instant removal. An app that waits for the server would instead send order 41 twice, or not, as it chooses: not run.
- Installed browsers and any screen reader.
