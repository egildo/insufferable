# Read it, work down it, or write in it

“How much Vranja is left?” “Print this one, print that one, open the third.” “Three of these weights are wrong.” The three tables look alike. **What she does inside a row decides** who owns the arrow keys.

| In a row, she | Write | The arrow keys belong to |
| --- | --- | --- |
| Reads | A table | The page, and her screen reader |
| Presses one thing | The same table | The page |
| Presses one of several things | The same table, as a grid | The table: Down is the next row |
| Types | The same table, with fields | The field |

**The near miss** is a column of checkboxes beside a column of fields. A checkbox has no use for the arrows, so a grid may take them. A field needs them for its caret, so a grid cannot help: its Down never reaches the next field. One field in the row is enough to make the table a written one.

A grid that *may* take the arrows does not always pay. It pays by the controls she can pass over. Here she ticks orders 2, 5 and 9 of twelve and leaves ([observed](../probes/recipe-read-work-or-write-lead.mjs)):

| Controls in each row | Keys, plain table | Keys, grid |
| --- | --- | --- |
| A checkbox | 16 | 14 |
| A checkbox, a link, a button | 40 | 14 |

With a checkbox alone and the last tick on row 12, the grid costs one key more. So I leave a single column of checkboxes plain.

## Read it

```html
<table>
  <caption>Quinces in store this morning</caption>
  <thead><tr><th scope="col">Variety</th><th scope="col">Picked</th><th scope="col">Kilograms</th></tr></thead>
  <tbody>
    <tr><th scope="row">Vranja</th><td><time datetime="2026-10-12">12 October</time></td><td><data value="9">9</data></td></tr>
    <tr><th scope="row">Champion</th><td><time datetime="2026-10-03">3 October</time></td><td><data value="12">12</data></td></tr>
  </tbody>
  <tfoot><tr><th scope="row">Total</th><td></td><td><data value="21">21</data></td></tr></tfoot>
</table>
```

- **`scope="row"`** has work to do. Without it, [HTML's own rule](https://html.spec.whatwg.org/multipage/tables.html#row-header) lets one `td` anywhere in that column stop the name from heading its row (read).
- **The total stands in the `tfoot`**, with one cell for each column. In the `tbody` it is sorted among the varieties. Under a cell with `colspan`, hiding a column puts it beneath the wrong heading (both observed).

### In another order

If the server holds the rows, a heading is a link, `<th scope="col" aria-sort="ascending"><a href="?by=kilograms&amp;order=down">Kilograms</a></th>`. It works without script, and the mark is true because whoever sorted wrote it.

If all the rows are here, the kit sorts them. Load it with the two lines that open [Work down it](#work-down-it), wrap the table in `<insufferable-table>`, and write each heading so:

```html
<th scope="col" aria-sort="none"><button type="button">Kilograms</button></th>
```

Never leave out [`type="button"`](./README.md#a-button-says-what-it-is). Inside a form, a title without it does not sort. In Firefox it also takes the Enter meant for Save, and nothing is saved ([observed](../probes/recipe-read-work-or-write-trap.mjs)). Before the script these buttons do nothing; the links above work.

The kit reads the `value` of a `data` and the `datetime` of a `time`. Bare text misleads it: `1,200` came before `900`. It moves single rows, so every row must carry its own name. A name spanning two rows with `rowspan` loses its second row at the first press (both observed).

**The mark stops being true** when a row is added, when a figure in that column is edited, or when a row is moved by hand. The next press then turns the order over instead of repairing it (observed). Only the app knows what it did, so the app writes `aria-sort="none"` on that heading and leaves the rows where they are. Sorting again would take the row from under her hand.

An app that sorts elsewhere listens for `command` on the document, with `{ capture: true }`, and calls `preventDefault()` when `event.command` is `--sort`. Then neither the rows nor the mark change, and it writes both. On the element, without `capture`, it hears too late (observed).

## Work down it

```html
<link rel="stylesheet" href="/node_modules/insufferable/dist/insufferable.css">
<script type="module" src="/node_modules/insufferable/dist/components/table.js"></script>

<form action="/orders" method="post">
  <p><button name="do" value="print">Print the ticked</button></p>
  <insufferable-table grid>
    <table>
      <caption>Orders to deal with</caption>
      <thead><tr><th scope="col">Print</th><th scope="col">Order</th><th scope="col">Done</th></tr></thead>
      <tbody>
        <tr>
          <td><input type="checkbox" name="order" value="41" aria-label="Print order 41"></td>
          <th scope="row"><a href="/orders/41">Order 41</a></th>
          <td><button name="finish" value="41" aria-label="Finish order 41">Finish</button></td>
        </tr>
        <tr>
          <td><input type="checkbox" name="order" value="42" aria-label="Print order 42"></td>
          <th scope="row"><a href="/orders/42">Order 42</a></th>
          <td><button name="finish" value="42" aria-label="Finish order 42">Finish</button></td>
        </tr>
      </tbody>
    </table>
  </insufferable-table>
</form>
```

Before the script, or without the kit, this is a plain table in a form, and everything works by Tab. The kit adds `role="grid"` and keeps one `tabindex="0"`, so the table is one Tab stop. Take the `grid` attribute away and both go.

**The script may arrive while she is already in the table.** The grid does not notice her: the arrows do nothing, and the next Tab leaves the whole table (observed, with the script two seconds late). The repair belongs in the kit. Until then, one line in the app tells the grid where she is:

```js
customElements.whenDefined('insufferable-table').then(() => document.activeElement.dispatchEvent(new FocusEvent('focusin', { bubbles: true })))
```

**The harmless button comes first**, in every form on this page. Enter on a checkbox [presses the first submit button](./README.md#enter-in-a-form). With no button above this table, Enter on order 43's box finished order 41 (observed in three engines).

**Give each control its own column.** With two in one cell the arrows stop at the cell, and every such button becomes a Tab stop again: 21 for ten orders, against one. A [menu](./what-else.md) in the cell has one stop too, but in a grid Down also opens the menu of the row just left. Until the kit mends that, prefer two columns.

**Finish takes the row away.** Without script the server does it, and the page comes back shorter. A script removes the `tr` when the server has agreed, and the grid puts the focus on the next Finish. So a second Enter finishes the next order, and a held one goes on to the end of the list (observed). [Ignore the repeats](./put-me-back.md) of a held key, and give a finished order [a way back](./let-me-have-it-back.md).

Which boxes “all” means is settled in [All of these, and only these](./all-of-these.md).

## Write in it

```html
<form action="/weights" method="post">
  <table>
    <caption>Weights to correct</caption>
    <thead><tr><th scope="col">Variety</th><th scope="col" id="kg">Kilograms</th></tr></thead>
    <tbody>
      <tr>
        <th scope="row" id="vranja">Vranja</th>
        <td><input name="vranja" value="9" inputmode="decimal" autocomplete="off" required
                   pattern="[0-9]+([.,][0-9]{1,2})?" title="Digits, and at most two decimals" aria-labelledby="vranja kg"></td>
      </tr>
      <tr>
        <th scope="row" id="champion">Champion</th>
        <td><input name="champion" value="12" inputmode="decimal" autocomplete="off" required
                   pattern="[0-9]+([.,][0-9]{1,2})?" title="Digits, and at most two decimals" aria-labelledby="champion kg"></td>
      </tr>
    </tbody>
  </table>
  <button>Save weights</button>
</form>
```

Each field is named by its row and its column: “Vranja Kilograms”. An `id` belongs to one thing in the page, so a second table needs its own, or its fields take the first table's names. A weight is a measure, so it takes [a text field](./one-and-a-half.md). In a number field, Down, the natural key for “the next one”, quietly changes the figure. Do not offer sorting here: the kit finds no text in a field, moves nothing, and still marks the column as sorted.

**Enter saves the whole table.** Whether someone correcting a column expects Enter to go down is unknown. Products disagree: [Handsontable](https://handsontable.com/docs/javascript-data-grid/keyboard-shortcuts/) goes down, [AG Grid](https://www.ag-grid.com/javascript-data-grid/cell-editing-start-stop/) stays (read). I choose by the cost of guessing wrong. If she expected to go down, she has saved early and lost her place. If she expected to save and it only went down, she may leave with nothing saved (reasoned). The app lowers the first cost by [sending the form from a script](./did-it-take.md), which leaves the focus in her field.

Two additions change what Enter does (observed). With a Remove button in each row, Enter in Champion's weight removes Vranja, unless Save stands above the table. In a `textarea`, Enter starts a new line and saves nothing.

## Put this one first

Dragging cannot be the only way: WCAG [asks for a way by simple presses](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (read, level AA). Choose the order, then press a button that stands beside the list.

```html
<form id="queue" action="/queue" method="post">
  <fieldset>
    <legend>Pressing order, first at the top</legend>
    <ol>
      <li><label><input type="radio" name="order" value="41" required> Order 41</label></li>
      <li><label><input type="radio" name="order" value="42"> Order 42</label></li>
      <li><label><input type="radio" name="order" value="43"> Order 43</label></li>
    </ol>
  </fieldset>
  <button name="move" value="up">Move up</button>
  <button name="move" value="down">Move down</button>
  <output></output>
</form>

<script type="module">
  const queue = document.getElementById('queue')
  queue.addEventListener('submit', (event) => {
    event.preventDefault()
    const row = queue.querySelector(':checked').closest('li'), up = event.submitter.value === 'up'
    const other = up ? row.previousElementSibling : row.nextElementSibling
    if (other) row[up ? 'after' : 'before'](other) // the neighbour moves, never the row that may hold the focus
    const rows = [...row.parentElement.children]
    queue.querySelector('output').value = `${row.textContent.trim()} is ${rows.indexOf(row) + 1} of ${rows.length}.`
    // Send the place she now sees, not the step: order=43 and place=2.
  })
</script>
```

Enter on a radio button presses Move up too. If the script moved the chosen row, the focus would fall to the page, so it moves the neighbour (observed). Without script each press sends the step, `move=up`, and the page that answers shows the result.

The script has already shown the result, so it sends that: “place 2” may arrive twice without harm, and “up one” may not. [I pressed it. Did it take?](./did-it-take.md) says what to do when no answer comes. Do not take its `waiting` guard here. It ignores a press that this page has already shown, and the server ends with another order than hers. Send every place, each one after the answer to the last, so that the newest arrives last (observed).

A Move up in every row fails even when the neighbour moves. The row climbs away from the pointer, and a second click in the same place presses the neighbour's button and undoes the first: after three clicks the row was one place up ([observed](../probes/recipe-read-work-or-write-held.mjs)).

A button beside the list never moves. Three presses moved the row three places by keyboard, mouse and emulated tap, even when the page drew the whole list again, as practical-pig does. The price is one choice before the first move.

## When it is too wide

The kit's box scrolls by itself. What the app adds is to hold every row header, the total's included. Give the caption an `id`, and write `<insufferable-table tabindex="0" role="region" aria-labelledby="that-id">`, so that the keyboard can reach the box. Then add to the app's stylesheet:

```css
insufferable-table :is(tbody, tfoot) th { position: sticky; inset-inline-start: 0; background-color: var(--ins-color-surface) }
insufferable-table thead th:first-child { inset-inline-start: 0; z-index: 1 }
```

This is for a table that is read. In a grid some cells land under the held column. The caption still scrolls away. Let the names wrap: at 390 px a long one took 24% of the width, and 74% on one line (observed).

To hide a column, a media query on `:nth-child()` is enough when the total has a cell for every column. Hide what she can find elsewhere, at the width where the table stops fitting. In a grid do not: if the window narrows and the cell that goes held the only Tab stop, Tab passes the table by ([observed](../probes/recipe-read-work-or-write-repairs.mjs)).

## The interaction

| Key | Read | Worked, as a grid | Written |
| --- | --- | --- | --- |
| Tab | Passes; stops at sort buttons | One stop, then out | Next field |
| Down | Scrolls the page | Next row, same column | Stays in the field |
| Space | Scrolls the page | Ticks | Types a space |
| Enter | Sorts, on a heading | Follows the link, presses the button; on a box, Print | In a one-line field: saves all, or goes to the first refused one |

When a row goes from a plain table with the focus in it, the focus falls to the page: [Put me back where I was](./put-me-back.md).

Add or remove a row and all this holds. Put a second button in the Finish cell and the single Tab stop is gone.

## The proof

[The specimen](./read-work-or-write.html) has the five parts on one page. [The trial](../probes/recipe-read-work-or-write-trial.mjs) runs it, with and without script. [The lead's probe](../probes/recipe-read-work-or-write-lead.mjs) counts the keys and runs the markup copied from this file. Two cover [the arrows](../probes/recipe-read-work-or-write-arrows.mjs) and [the mark and the total](../probes/recipe-read-work-or-write-stale.mjs), and one holds [the repairs](../probes/recipe-read-work-or-write-repairs.mjs) beside what they mend. All ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, where Option and Tab stood for Tab.

| Do this | Expect | The control |
| --- | --- | --- |
| Sort by kilograms, twice | The total stays last | In the `tbody` it moves |
| Down, Space, Down, Right, Enter from the grid's first heading | 41 ticked, 42 opened | Without `grid`, Down moves nothing |
| Empty a weight, press Enter in another | Refused, the focus on the empty one | |
| Choose the last order, click Move up three times in one place | Three places up | A button in its row: one place |
| Choose order 43 and press Enter there | One place up, the focus still on it | Moving the chosen row: the focus falls |

**Unknown:** what a screen reader says in a grid, or after a move; whether the arrows scroll the wide box in installed Safari; a real finger on Move up.

ARIA says authors [should mark one heading at a time](https://www.w3.org/TR/wai-aria-1.2/#aria-sort). The kit writes `none` on the others, and nobody official says whether `none` counts. The Authoring Practices' own examples do both (read). I would keep it until a screen reader shows harm.

## The view

Write the plain table first, always. Add `grid` when each row has several things to press and people go down many rows. Put fields in a plain table, inside a form that saves once.

The writer pays for the names and the `scope`. The app pays for keeping the mark honest. Whoever listens pays for the grid: a screen reader there [leaves its reading mode](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) (read), so it must earn its place.

One observed afternoon would change my mind about writing: a person correcting a long column who presses Enter and looks at the row below. The BelType studio already has the keys for her: Enter goes down, Tab goes on, Escape leaves the old value, and each cell is written as it is left (read, `table-cells.js`). That is an editor, and a different table from this one.
