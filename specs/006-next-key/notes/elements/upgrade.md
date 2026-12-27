# When the elements wake under someone who has started

**The answer.** Something should change: losses remain with markup our own documents print. No one answer covers the eleven, but two causes recur: the module writes a state over what she can see, or misses what she had already done. For the second, one rule would serve (**reasoned**): on waking, read what is already open, focused or ticked before writing.

## What I saw

**Observed** unless marked, with [`element-upgrade.mjs`](../../probes/element-upgrade.mjs), Chromium 153, Firefox 155, WebKit 26.6.

| Element | Before the module | What the module changes | What is lost | One line that would save it |
| --- | --- | --- | --- | --- |
| Tabs | all panels show ([probe](../../probes/recipe-all-or-one-part-late.mjs)) | hides all but one | the passage being read; in a form, a press sends it | `blocking="render"` (not in Firefox); `type="button"` |
| Table | plain table | grid, sort wiring, header box | focus inside a grid is not noticed ([note](./table-grid.md)); a ticked *Select all* is unticked, its rows never ticked | `type="button"`; [the recipe's line](../../probes/recipe-read-work-or-write-repairs.mjs) for the grid; none found for the box |
| Combobox | native field and list | own list | nothing typed ([note](../map/answers-suggestions-in-time.md)) | none needed |
| Menu | opens; Tab walks its items | items leave the Tab order | opened, focus on its button: arrows dead, Tab leaves it open behind. From an item: nothing | none in the markup; Escape, then open again |
| Toolbar | every button a Tab stop | one stop, on the first; applies `aria-expanded` | the focused button gets `tabindex="-1"`; a target not written `hidden` vanishes, with its typing and the focus | `hidden` on the target, which then cannot be reached without script |
| Tree | all open, nothing focusable | closes parents lacking `aria-expanded`; rows grow taller | the line being read | `aria-expanded="true"`, which keeps the line, though it still moves down 150 px |
| Shell | a row of open panes | at 900 px both side panes close | focus and the rest of the sentence ([note](./shell.md)). At 1200 px the toolbar alone does this to a pane marked `aria-expanded="false"` | none at 900 px |
| Splitter | a gap, not focusable | sizes the pane | 1 px of width; a drag already begun does nothing | write no `aria-valuenow` unless it matches the CSS (`80` moved the text 118 px) |
| Tooltip | Chromium shows it; the others do not | listens | in Firefox and WebKit, focus, or (Firefox; not run in WebKit) a resting pointer, gets no hint until it leaves and returns | none needed |
| Icon | drawn | hidden from, or named for, assistive technology | nothing | none needed |
| Calendar | the date field written inside | erases it | the field and the date in it; focus jumps to a day; text below moves about 170 px if the calendar is in view | write the field outside |

**Early presses.** In a form, a tab, a sort button and a toggle without a type all send it. With `type="button"` nothing is sent. A tree row does nothing. No press is replayed.

**The printed markup.** [`shell.md`](../../../../src/components/shell.md) writes `aria-expanded="false"` on a pane's button and no `hidden`, so that pane is visible until the module. [`tree.md`](../../../../src/components/tree.md) writes every state; one section of `dev/shell.html` does not (**read**).

**Control.** Loaded with the page, menu, shell, and calendar end as their markup and the width say.

## Waking twice

Each element was removed and put back, then moved with `moveBefore` (not in this WebKit).

- **Removed:** focus inside falls to the page. The menu, tooltip and suggestion list close. The table's and the shell pane's scroll return to the top. The tree's Tab stop goes back to the selected row. Values, ticks, selected tab and month stay.
- **`moveBefore`:** almost everything stays. The combobox still closes its list, by its own `disconnectedCallback`; an empty `connectedMoveCallback` should cure that (**reasoned**). Chromium resets the shell pane's scroll and Firefox drops focus from its field; a plain box does the same.

## Hiding what cannot act

The tabs, with a rule in the page. "Dead" is a strip that shows and does nothing. All panels were readable in every row, late, on 404 and with script off.

| Rule | Dead when late or 404 | Dead with script off | Text jumps when it comes |
| --- | --- | --- | --- |
| as shipped | yes | yes | 0 |
| `:not([role]) { display: none }` | no | no | 34 px |
| `:not(:defined) { display: none }` | no | no | 34 px |
| `@media (scripting: none)` hides | yes | no | 0 |
| `:not(:defined) { visibility: hidden }` | no | no | 0, but an empty band stays |

On time, all end alike. The last is the best (**view**).

On a sort button, `display: none` or `visibility: hidden` takes the column's title with it. `all: unset` keeps the words, but the button still takes focus, without a ring (**reasoned**), and still sends a form. Leave it visible and write `type="button"`.

## What surprised me

- A tree with complete markup still moves: the row style hangs on the role the script writes.
- At 1200 px it is the toolbar, not the shell, that takes a pane away.
- This WebKit had painted nothing of the small form page before its module. So the gap may not always be seen there, against the brief's premise.

## What I could not settle

- Pointer gestures in WebKit while a module is held: Playwright's mouse calls never returned. Its early presses are `click()`.
- A suggestion list already open when the combobox arrives.
- Installed Safari, a real slow network, a screen reader.
