# Table

The native `<table>`, its cells and its caption, by element name.

```html
<table>
  <caption>Quinces in store</caption>
  <thead><tr><th scope="col">Variety</th><th scope="col">Kilograms</th></tr></thead>
  <tbody><tr><td>Champion</td><td>12</td></tr></tbody>
</table>
```

- **Rows are divided by a line,** and the borders collapse.
- **A header cell, `th`,** is quieter (`text.2`), in the label style, over a stronger line (`lineStrong`). A row's header is one too.
- **Cells start where the text starts,** in either direction, and sit at the top of their row.
- **The caption** is quieter, in the label style, at the start.

Not built: numbers aligned to the end, a row under the pointer. Sorting and selecting a row, and a header that stays at the top, are the table element's, below.

## Sort and select

`<insufferable-table>` wraps a native `<table>`; without script it is a table whose sort buttons do nothing and whose boxes check.

```html
<insufferable-table>
  <table>
    <thead><tr>
      <th scope="col"><input type="checkbox" aria-label="Select all"></th>
      <th scope="col" aria-sort="none"><button>Variety</button></th>
      <th scope="col" aria-sort="none"><button>Kilograms</button></th>
    </tr></thead>
    <tbody>
      <tr><td><input type="checkbox" aria-label="Select Champion"></td><td>Champion</td><td>12</td></tr>
    </tbody>
  </table>
</insufferable-table>
```

- **A column sorts when its header cell has `aria-sort`** and a `<button>` holds its title, as the Authoring Practices' sortable table has it (https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/). The element writes `commandfor` and `command="--sort"` on the button.
- **`--sort` sets `aria-sort`** on the header that sent it, `ascending` then `descending` at each press, and `none` on the others, and puts the rows of each `<tbody>` in that order. A cell is read as the `value` of a `<data>` or the `datetime` of a `<time>` it holds, else as its text; two numbers sort as numbers, and any other text in the page's language, digits by value, in any case. The sort is stable. An app that holds its rows elsewhere cancels the command, sorts, and writes `aria-sort`.
- **The mark** after the title is a glyph of the icon font: two chevrons while unsorted, an arrow up, an arrow down. The sorted column's title is in the text colour, the others' in the header's quieter one.
- **Selecting is the platform's.** A row is selected by a checkbox in it. The checkbox in the header checks and unchecks the others and shows, as a checkbox does, that only some are checked (`indeterminate`). A row with its box checked takes the accent's tint (`ins.tableRow`, by `:has(:checked)`). The element sends nothing: the checkboxes' own `change` is heard, and the app reads which are checked. `aria-selected` is not written on a row, since it is not allowed on a row of a table; the checkbox says it.
- **The element is a box** that scrolls sideways when the table is wider than it is, and up when the app gives it a height; the header stays at the top of it (`position: sticky`).
- **Not built:** a grid in the Authoring Practices' sense, with the arrows moving from cell to cell and cells that are edited; a column that is resized, moved or hidden; sorting by more than one column; virtual scrolling. Whether any of them is a table or another element is open.
