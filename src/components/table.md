# Table

The native `<table>`, its cells and its caption, drawn by element name, for facts in rows and columns. Wrapped in `<insufferable-table>`, a column sorts, and a row is selected by the checkbox in its first cell; without script it is a table whose sort buttons do nothing and whose boxes check.

**When not.** To place things side by side on a page, use CSS, such as `display: grid`. Give `<insufferable-table>` the `grid` attribute, for arrow keys, only where each row has several things to press and people go down many rows. A table read or sorted now and then does without: a grid takes over a screen reader's table keys.

In plain HTML, with what was tried: [select all](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/select-all.md), [table or grid](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/table-or-grid.md), [delete, with an undo or with a question](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/delete-or-undo.md) and [where the focus goes after something is removed](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/focus-after-removal.md). To take this element without the rest: [one element alone](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/one-element-alone.md).

```html
<table>
  <caption>Quinces in store</caption>
  <thead><tr><th scope="col">Variety</th><th scope="col">Kilograms</th></tr></thead>
  <tbody><tr><td>Champion</td><td>12</td></tr></tbody>
</table>
```

To sort and select:

```html
<insufferable-table>
  <table>
    <thead><tr>
      <th scope="col"><input type="checkbox" aria-label="Select all"></th>
      <th scope="col" aria-sort="none"><button type="button">Variety</button></th>
      <th scope="col" aria-sort="none"><button type="button">Kilograms</button></th>
    </tr></thead>
    <tbody>
      <tr><td><input type="checkbox" aria-label="Select Champion"></td><td>Champion</td><td>12</td></tr>
    </tbody>
  </table>
</insufferable-table>
```

To work down the rows from the keyboard, ticking some and opening others, add `grid`:

```html
<insufferable-table grid>
  <table>
    <caption>Orders to deal with</caption>
    <thead><tr><th scope="col"><input type="checkbox" aria-label="Select all"></th><th scope="col">Order</th></tr></thead>
    <tbody><tr><td><input type="checkbox" aria-label="Select order 41"></td><td><a href="/41">Order 41</a></td></tr></tbody>
  </table>
</insufferable-table>
```

The table is then a [grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) in the Authoring Practices' sense, without editing. A grid needs a name: a `<caption>`, or `aria-label` on the `<table>`.

To write in its cells, put the fields in a plain table inside a form, without `grid` and without sorting:

```html
<form action="/weights" method="post">
  <table>
    <caption>Weights to correct</caption>
    <thead><tr><th scope="col">Variety</th><th scope="col" id="kg">Kilograms</th></tr></thead>
    <tbody>
      <tr><th scope="row" id="vranja">Vranja</th><td><input name="vranja" value="9" inputmode="decimal" autocomplete="off" required pattern="[0-9]+([.,][0-9]{1,2})?" title="Digits, and at most two decimals" aria-labelledby="vranja kg"></td></tr>
      <tr><th scope="row" id="champion">Champion</th><td><input name="champion" value="12" inputmode="decimal" autocomplete="off" required pattern="[0-9]+([.,][0-9]{1,2})?" title="Digits, and at most two decimals" aria-labelledby="champion kg"></td></tr>
    </tbody>
  </table>
  <button>Save weights</button>
</form>
```

A field needs the arrows for its caret, so a grid cannot take them from cell to cell; Tab goes from field to field and Enter saves the whole form. Each field is named by its row and its column, “Vranja Kilograms”, so each `id` is written once in the page.

Its page is [`dev/table.html`](../../dev/table.html), which links back here.

## Writes

The native table: nothing; the stylesheet draws it.

`<insufferable-table>`:

- **On itself:** an `id`, `ins-table-` and a number, when it has none.
- **On the sort button** of each header cell in a `thead` that has `aria-sort`, the first `<button>` in it: `commandfor`, naming the element, unless the button names its own target; `command="--sort"` unless the button names another command; and `type="button"` when it has no `type`, since inside a form a button with a command and no type does nothing. Write the type yourself: until the script arrives, a button without it sends the form. An attribute the app wrote stands, so a button pointed elsewhere sends its command there, and the element's default does not run for it. A `commandfor` a table wrote is its own: a header moved into another table is pointed at that one.
- **On the header cells,** in the command's default: `aria-sort`, `ascending` and then `descending` at each press on the one that sent it, `none` on the other sortable ones.
- **The rows,** in the command's default: the rows of each `<tbody>` of the table, put in the column's order, by moving them.
- **On the header's box,** the checkbox in the first cell of the `thead`: its `checked`, when every row's box is checked, and its `indeterminate`, when some are and some are not. When it is changed, it sets `checked` on every row's box to its own.

With `grid`, also:

- **On the `<table>`:** `role="grid"`. The element writes it and the page does not, since the role promises a keyboard that only the script gives.
- **On what takes the focus in each cell,** the cell or its one control: `tabindex`, `0` on the tab stop and `-1` on the others. Taking `grid` away takes back the role and each `tabindex` it wrote.
- **The focus,** when the row, the cell or the control that had it goes: to the same column of the row that took its place, or of the last row. Someone already in the table when the script or `grid` arrives keeps their place, and the arrows go on from there.

`aria-selected` is not written on a row: it is not allowed on a row of a table, and in a grid, where it is, the checkbox already says it, and a screen reader might say both. It writes the buttons and the header's box at once, and again whenever the app adds or removes rows or headers, or writes a box's `checked` or `disabled` attribute or a row's `hidden`, after each change of a box, after a form's `reset`, and when the page is shown again, as by Back.

## Reads

- **The native table, by element name:** `table`, `th`, `td` and `caption`. A row's own header, `<th scope="row">`, is drawn as the cells beside it. Write the `scope`: a `th` in the body without it is drawn as a column's header. Say the page's `lang`: then a word of twelve letters or more may break at a hyphen there, [as in a heading](../../specs.md#the-house-fonts), and a long word does not push the last columns away. Chromium and Firefox give no hyphen to an English word with a capital, as most names have: where one may be very long, give those cells `overflow-wrap: anywhere` in your own sheet.
- **One class, `numeric`,** on the header cell of a column of figures. `<insufferable-table>` is not a variant but the element that wraps the table.
- **On itself, `grid`:** whether the table is worked with the arrows. It may come and go.
- **In a grid,** which rows and cells show, passing over the others; and the controls in a cell, those that are enabled and not in a menu, a popover or a dialog of the cell.
- **On a header cell in a `thead`:** `aria-sort`, which makes its column sortable and says its order, and the `<button>` inside it, which holds its title, as the [Authoring Practices' sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) has it; whether the button has a `command`. `aria-sort="none"` is what says that a column sorts: an app that writes the order itself writes `none` on the others and never takes the attribute away, as that example does, or the title loses its mark and is drawn as an ordinary button.
- **A cell, when sorting:** the `value` of a `<data>` or the `datetime` of a `<time>` it holds, else its text. Two numbers sort as numbers; any other text in the language of the nearest `lang` around the element, or around the host of its shadow root, or the document's, with digits by value and in any case.
- **The row's box:** the checkbox in the first cell of a row of a `<tbody>`, when it is not `disabled` and neither the row nor its body is `hidden`. Its `checked` and its `change`. Any other checkbox, in a row or in the header, is the app's: “Paid” is a fact about the order and not a choice of it. So:
  - filter with `hidden`; a row hidden by a class still counts;
  - give the first cell one checkbox; of two, both are taken for the row's;
  - keep a table with boxes of its own out of the first cell; the header's box leaves them alone, but the tint cannot tell them from the row's;
  - with no row to choose, the header's box is clear, and a press leaves it clear; an app that wants it `disabled` writes so.
- It watches the rows and the headers coming and going, and the `checked`, `disabled` and `hidden` attributes in it. A box whose `checked` property is set by script writes no attribute and sends no `change`, so the platform tells no one and the header's box shows it at the next change; an app that checks boxes so sends their `change` itself. A `<fieldset disabled>` around the table is not watched: after enabling it, the app sends one `change` from a row's box.
- **A column of figures:** a cell holding one `<data>` as its only element, `:has(> data:only-child)`, needs no class; a header cell, which has nothing of the sort in its markup, takes `class="numeric"`, and so does a cell whose number is bare text. The one class the table reads.
- **The platform's own states:** on a sort button `:hover` and `:focus-visible`; on a row `:has(> :first-child input[type=checkbox]:checked)`: the box in the first cell is the row's; a switch or a radio in another column does not select it.
- **The tokens:** the group `ins.table`, in `tokens/table.tokens.json`, and nothing outside it; each of its tokens is an alias of a role or a scale, but the sort mark's face, `font.family.icon`, and its line, `font.lineHeight.tight`.

## Sends

`--sort`, from a column's sort button, to the element, on a click, Enter or Space. The command is the platform's, sent by the button's `commandfor` and `command`, so an app hears it with one `command` listener at its root and cancels it to own the order. A button with `aria-disabled="true"` still sends it, and the default refuses. The element sends nothing when a box is checked: the checkboxes' own `change` is the platform's, and the app reads which are checked. Moving in a grid sends nothing either: moving is not choosing.

## Default

Unless the app cancels `--sort`, the element sets `aria-sort` on the header that sent it, `ascending` then `descending` at each press, and `none` on the others, and puts the rows of each `<tbody>` in that order. The sort is stable: rows with the same key keep the order they had. An app that holds its rows elsewhere cancels the command, sorts, and writes `aria-sort` itself. So does an app that holds only part of its rows and numbers them with `aria-rowindex`: the element moves a row with its number, and the numbers run out of order. Sorting reads one row of headers with no spanning cell in it, since under a grouped header another column would be sorted. The element does not watch the order: an app that adds a row, moves one or changes a figure in the sorted column writes `aria-sort="none"` on its header, or the mark says what is no longer true.

The first `<data>` or `<time>` in a cell speaks for the whole cell, wherever it stands. Where a date stands under a name, give the name its own: `<data value="Vranja">Vranja</data><br><time datetime="2026-10-12">12 October</time>`. A figure with a separator needs its `<data>` too, since a bare “1,200” sorts before “900”. What is typed in a field is not read, so a column of fields should not sort.

Drawn, the borders collapse and the rows are divided by a line, `color.line` at `border.1` (1 px). A cell is in the body style, `typography.body`, in `color.text.1`, padded `space.2` (8 px) above and below and `space.3` (13 px) along the line; it starts where the text starts, in either direction, and sits at the top of its row. A row's own header, `th scope="row"`, is a cell in all of this; to have it quiet, as in a list of keys, a page writes `th[scope=row] { color: var(--ins-color-text-2); font: var(--ins-typography-label) }`. A column's header, `th`, is quieter, `color.text.2`, in the label style, `typography.label`, over a stronger line, `color.lineStrong`.

**A column of figures ends where its figures end.** A cell holding one `<data>`, and a header cell or a cell marked `numeric`, are aligned to the end, `text-align: end`, in tabular figures, `font-variant-numeric: tabular-nums`, so the digits of an amount line up whatever its value; both follow the direction, so in right to left the figures stand at the left. A text column keeps the start. In a sortable numeric column the mark stands before the title, the button reversed, so that the title ends at the figures' edge and the mark does not push it in. The caption is quieter, `color.text.2`, in the label style, at the start, padded `space.2` (8 px) above and below.

`<insufferable-table>` is a box that scrolls sideways when the table is wider than it, and up when the app gives it a height; the table fills its width, and the header stays at the top of it (`position: sticky`), on the surface, `color.surface`, so the rows do not show through. A sortable column's title is a button as quiet as the header, with corners of `radius.1` (8 px) and a mark after it, `space.1` (5 px) away: a glyph of the icon font, two chevrons while unsorted, an arrow up for ascending, an arrow down for descending. It is not read out: `aria-sort` says the order.

## States

- **Sorted** (`aria-sort="ascending"` or `"descending"`): the column's title is in the text colour, `color.text.1`, the others in the header's quieter one, and the mark is the order's arrow.
- **A title under the pointer** (`:hover`) takes the first text colour, to show it can be pressed.
- **A selected row,** whose box is checked, takes the accent's tint, `color.accentTint`, and a bar of the accent, `color.accent`, `border.2` (2 px) wide at the start of its first cell. It keeps both whether or not the table has focus: the focus is on a checkbox, which draws its own ring, and a row on the full accent would swallow the checkbox, which is the accent too. The tree and the listbox, whose selection has no control of its own, take the full accent while they have focus. In forced colours the tint is dropped and the bar, a border, is kept.
- **A row whose box is `disabled`** keeps its tick and its tint, and is not counted.
- **The header's box** is checked when every row's is, and shows, as a checkbox does, that only some are (`indeterminate`).

## Keyboard

Without `grid`, none of its own. A sort button is a button: Tab reaches it, and Enter or Space presses it. A checkbox is a checkbox: Tab reaches it, and Space checks it. The arrows do not move from cell to cell.

With `grid`, Tab reaches the grid once, at the cell that last had the focus, or the first. Then, with the header as the first row:

| Key | Moves to |
|---|---|
| Down, Up | the same column, a row on or back |
| Right, Left | the next cell, the one before; the other way round in right to left |
| Home, End | the first cell of the row, the last |
| Control with Home, End | the first cell of the grid, the last |
| Page Down, Page Up | the same column, as many rows on or back as show at once |

At an edge the focus stays. Enter and Space are the control's own: they open a link, press a button, tick a box. With Alt, Shift or Command held, a key is the browser's.

Give each control a column of its own. In a cell with two, the arrows stop at the cell and each control is a Tab stop again. A control that is `disabled` is passed over, and its cell takes the focus; one with `aria-disabled="true"` is reached, still sends its press, and the app refuses it and says why. A control that is not to be reached now is marked `hidden`: one hidden from a stylesheet still counts as its cell's control, and the arrows stop before it.

A button that removes its row hands the focus to the next row's button, so a held Enter goes on down the list. The app calls `preventDefault()` on a `keydown` of Enter whose `repeat` is true, and offers a way back. An app that removes a row as its focus moves to another control does so a task later, or the grid takes the focus back.

A column hidden with `hidden` on its cells is always noticed. One hidden from a stylesheet, by a class or a query, is noticed when the element's own size changes with it. In a pane of a set width it may not, and the column can then take the one Tab stop with it: write `hidden` there. In Chromium, whoever stands on a cell as a query hides its column may lose the focus. The next Tab enters the grid again, but if the column was the last it passes the grid by, and Shift+Tab enters.

## Focus

A sort button, reached from the keyboard (`:focus-visible`), draws the ring outside itself, since the cell around it has room: an outline of `ring.width` (2 px) in `ring.color`, the accent, `ring.outset` (2 px) away. The outline is always there and clear at rest. A checkbox draws its own: see [Checkbox, radio, switch](./choice.md).

In a grid the focus lands on the control of a cell that holds just one, a link, a button or a checkbox, so nothing stands between the arrow and the press. A cell with no control, with several, or with one that needs the arrows for itself, a text field, a select, a radio, takes the focus itself; its controls stay in the Tab order and keep their own keys. A focused cell draws the ring inside its edges, `ring.inset` (-2 px), since the cells touch. A row the focus reaches is scrolled clear of the header.

## Right to left

Cells start where the text starts, at the right, and the columns run from the right, as a table's do. The mark follows the title, to its left; in a numeric column it stands before it, to its right, and the figures end at the left. In a grid the left arrow goes to the next cell and the right arrow back. Nothing is mirrored by the element.

## Contrast

The pairs it forms, in light and in dark, as measured on the hex values of the built stylesheet with `contrast` from `src/color.ts`. Those marked as gated are in the contrast gate, `src/color.ts`, which refuses a theme that breaks them.

| Pair | Owes | Light | Dark | |
|---|---|---|---|---|
| `text.1` on `surface`, a cell, and a sorted or pointed title | 4.5 | 16.92 | 14.88 | gated |
| `text.2` on `surface`, a column's header and the caption | 4.5 | 4.96 | 6.73 | gated |
| `lineStrong` on `surface`, the line under the header | 3 | 3.49 | 4.84 | gated |
| `text.1` on `accentTint`, a selected row | 4.5 | 16.35 | 14.20 | gated |
| `accent` on `accentTint`, the bar of a selected row | 3 | 7.44 | 7.99 | gated, at 4.5 |
| `accent` on `surface`, the focus ring | 3 | 7.70 | 8.37 | gated, at 4.5 |

The line between the rows, `line` on `surface`, 1.28:1 in light and 1.68:1 in dark, owes nothing: it parts rows that their text already tells apart.

## Without script

The table is drawn the same. The sort buttons do nothing, the boxes check one by one, and the header's box neither checks the others nor shows that some are checked; a checked row still takes the tint, which is the stylesheet's. With `grid` it is still a table: no role is written, and every link, button and box is a stop for Tab.

## Not built

A row under the pointer; in a grid, cells that are edited, the selecting of cells or columns, Enter to go into a cell of several controls and Escape to come out, and a cell that spans columns, which counts as one and shifts those after it; a column that is resized, moved or hidden; sorting by more than one column; virtual scrolling. Whether any of them is a table or another element is open.
