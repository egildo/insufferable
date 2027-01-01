# Table or grid

*Who has the arrow keys? Also searched as: role grid, table with inputs, sortable table.*

**Leave the arrows to the page, in a plain table. A field keeps them for its caret. Give them to the table, as a grid, only when each row has several things to press and people go down many rows.**

## Which one

A grid is a table that the arrow keys walk, cell by cell. A script makes it one.

| In a row, the person | Write | The arrows belong to |
| --- | --- | --- |
| Reads | [a table](#a-table-that-is-read) | the page, and a screen reader's own keys |
| Presses one thing, or several in a short table | [a table of controls](#a-table-of-things-to-press) | the page |
| Presses several things, and goes down many rows | the same table, [as a grid](#what-a-script-adds) | the table |
| Types | [a table of fields](#a-table-of-fields) | the field |

One field in a row makes it a table of fields, even beside tick boxes: a grid cannot carry Down from one field to the next.

## The HTML

None of these needs a script.

### A table that is read

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quinces in store</title>
<table>
  <caption>Quinces in store</caption>
  <thead><tr><th scope="col">Variety</th><th scope="col">Kilograms</th></tr></thead>
  <tbody>
    <tr><th scope="row">Vranja</th><td>9</td></tr>
    <tr><th scope="row">Champion</th><td>12</td></tr>
  </tbody>
  <tfoot><tr><th scope="row">Total</th><td>21</td></tr></tfoot>
</table>
```

`scope="row"` says that the name heads its row. Write it: without it, one `td` anywhere in that column is enough for HTML [not to count the name](https://html.spec.whatwg.org/multipage/tables.html#row-header) as the row's heading.

### A table of things to press

This is a piece of a page. The button above the table comes first, so that Enter on a tick box [presses it](./what-a-form-does.md#enter-presses-the-first-button), and not a Finish. `autocomplete="off"` stops the browser putting old ticks back by their place, on another order.

```html
<form action="/orders" method="post" autocomplete="off">
  <button name="do" value="print">Print the ticked</button>
  <table>
    <caption>Orders</caption>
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
</form>
```

### A table of fields

```html
<form action="/weights" method="post">
  <table>
    <caption>Weights to correct</caption>
    <thead><tr><th scope="col">Variety</th><th scope="col" id="kg">Kilograms</th></tr></thead>
    <tbody>
      <tr>
        <th scope="row" id="vranja">Vranja</th>
        <td><input name="vranja" value="9" inputmode="decimal" aria-labelledby="vranja kg"></td>
      </tr>
      <tr>
        <th scope="row" id="champion">Champion</th>
        <td><input name="champion" value="12" inputmode="decimal" aria-labelledby="champion kg"></td>
      </tr>
    </tbody>
  </table>
  <button>Save weights</button>
</form>
```

Each field is named by its row and column, “Vranja Kilograms”, so a second table needs its own `id`s. Use a text field: in a number field, Down [changes the figure](./decimal-numbers.md). Enter in any field saves the whole table. If a row gets a button of its own, put a Save above the table, or Enter presses the row's button.

## What a script adds

A grid. Have the script write `role="grid"`, so the table never promises keys it lacks. The Authoring Practices have [working examples](https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/data-grids/) to start from.

### The keys of a grid

Check any grid against this, after the [grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/):

- Tab enters the grid once, where you last were. The next Tab leaves it.
- Right and Left go one cell along, Down and Up one row. At an edge the focus stays.
- Home and End go to the ends of the row. With Ctrl, to the first and last cell of the grid.
- Page Down and Page Up go several rows, as many as the grid chooses.
- In a cell with one link, button or tick box, the focus is on it. Enter and Space do what they always do.
- In a cell with a field or several controls, Enter or F2 goes in, and Escape or F2 comes out.
- Every cell can take the focus. A heading that does nothing need not.
- The grid has a name, from its `caption` or an `aria-label`.

### What it pays, and what it costs

Tick orders 2, 5 and 9 of twelve, then leave the table. The grid here is entered on its first heading:

| In each row | Keys in a plain table | Keys in a grid |
| --- | --- | --- |
| A tick box | 16 | 14 |
| A tick box, a link and a button | 40 | 14 |

With a tick box alone and the last tick on row 12, the grid costs one key more.

Somebody who did not expect a grid presses Tab for the next link and leaves the table. Down moves the focus where it used to scroll. A screen reader usually changes to a mode in which, the [pattern warns](https://www.w3.org/WAI/ARIA/apg/patterns/grid/), only what takes the focus, and its labels, are heard.

## What the server does

For a table in another order, make each heading a link and send the rows sorted. It needs no script, and the order has an address.

A row here is `['Vranja', 9]`, and `query` is the address's `URLSearchParams`. The links keep only `by` and `order`, so add your filters to them.

```js
const columns = ['variety', 'kg']
const sorted = (rows, query) => {
  const at = columns.indexOf(query.get('by')), way = query.get('order') === 'down' ? -1 : 1
  const compare = (a, b) => typeof a === 'number' ? a - b : a.localeCompare(b, 'en')
  return at < 0 ? rows : rows.toSorted((a, b) => way * compare(a[at], b[at]))
}
const heading = (label, name, query) => {
  const is = query.get('by') === name, down = query.get('order') === 'down'
  const mark = is ? ` aria-sort="${down ? 'descending' : 'ascending'}"` : ''
  return `<th scope="col"${mark}><a href="?by=${name}&amp;order=${is && !down ? 'down' : 'up'}">${label}</a></th>`
}
```

Only the column sorted has [`aria-sort`](https://www.w3.org/TR/wai-aria-1.2/#aria-sort). The total stays in the `tfoot`, out of the sort. The mark is not drawn by itself, so add an arrow:

```css
th[aria-sort=ascending] a::after { content: " ↑" / "" }
th[aria-sort=descending] a::after { content: " ↓" / "" }
```

## The mistake

```html wrong
<table role="grid" aria-label="Orders">
  <tr><td><a href="/orders/41">Order 41</a></td><td><a href="/orders/42">Order 42</a></td></tr>
</table>
```

A screen reader is told of a grid, and no script answers the keys. Right does nothing, and Tab still stops at each link.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, and a small grid written in the check for the counts, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, where Option with Tab stood for Tab |
| Not tried | A screen reader; an installed browser; the keys of the list against the Authoring Practices' own examples; a table too wide for its window |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/table-or-grid.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup inside the [table](../../src/components/table.md) element, and `grid` for the arrows. Its grid has no Enter or F2 into a cell.
