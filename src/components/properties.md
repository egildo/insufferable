# Property rows

An inspector, the panel where the settings of one thing are read and changed: `<fieldset class="properties">` holding a `<legend>` and `div.property` rows. A row is its mark, its name as a `<label>`, the value's control, a unit's `<select>` if it has one, a reset button, and the words that say where the value comes from. Only the name and the value are needed.

**When not.** For a form that asks for something new, use plain [fields](./field.md). For a list of values that nobody changes, write a `<dl>`, HTML's list of names and values. Records with the same columns make a [table](./table.md).

In plain HTML, with what was tried: [inherited values](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/inherited-values.md), [read-only or disabled](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/read-only-or-disabled.md) and [changed by somebody else](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/changed-by-somebody-else.md).

```html
<fieldset class="properties">
  <legend>Type</legend>
  <div class="property">
    <input type="checkbox" aria-label="Declare font-size" checked>
    <label for="size">font-size</label>
    <input id="size" inputmode="decimal" value="11" aria-describedby="size-source">
    <select aria-label="Unit of font-size"><option>pt</option></select>
    <button type="button" class="plain" aria-label="Reset font-size"><insufferable-icon name="restore"></insufferable-icon></button>
    <p id="size-source"><small>unticked: 9 pt from <code>body</code></small></p>
  </div>
</fieldset>
```

- **The mark is a checkbox,** drawn as a dot: a ring when clear, filled in the accent when checked. A checked row is one the app will write as a declaration, so the mark is a choice the user makes and undoes, with its own name. The ring is 3.5:1 against the page. In forced colours, which paint no dot, it is the platform's own checkbox.
- **A row with no mark** keeps its name under the other names and its value under the other values. A value that is only read is an `<output>`; a unit that cannot be changed is a `<small>` after the value.
- **Where the value comes from** is a `<p>` after the reset, on a line of its own under the value, tied to the control by `aria-describedby`. It is a paragraph and not a bare `<small>`, which stays beside the value as a unit does. Say what holds when the box is clear, and the words stay true in either state.
- **The rows share one grid** through `subgrid`, so the names, values and units line up; the reset keeps the last column. A row with no unit does not leave the unit's cell empty: its value spans it, so a long value (a currency amount with its words) has the width the rows with a unit give theirs, and every reset stays at one place. The value is what follows the name: a field, a `<textarea>`, an `<output>`, a meter, a progress bar or a combobox, which is named by the row's label and holds none of its own; a unit, which also comes before the reset, keeps its own column.
- **The name is in the code style,** the monospace at the small size, as a property is written. It takes the room it asks for, before the value does. Beside a unit and a reset, a name of twenty letters leaves its value little room in a pane of `size.measure.2`, and a longer word with no hyphen pushes the row past the pane. An app with such names puts each on a line of its own, and the value under it: `fieldset.properties > div.property > label { grid-column: 2 / -1; overflow-wrap: anywhere; }`, and for what follows the name, `fieldset.properties > div.property > label + * { grid-column-start: 3; }`.
- **The reset is an icon button,** Tabler's `restore`, disabled while the value is the one it would return to. The app enables it. A button that is disabled while it has the focus drops the focus to nothing, so the app puts the focus on the value first: `value.focus(); reset.disabled = true`.
- **The value's controls are the fields,** at their own size until the density is set.
- **A notice in a row** is a callout, the last child of `div.property`, across every column, with its words in a `<p>` and its buttons in a `<div>` at the end. A conflict, another writer's value, is `<div role="alert" class="warn">`: "Changed elsewhere to" and the other value in `<data value>`, then **Take theirs**, which sends `--accept`, and **Keep mine**, which sends `--dismiss`. The buttons name the value's control in `commandfor`; the app owns the value, takes or keeps it, removes the notice and takes its `id` out of the control's `aria-describedby`, which may name other words too. The row is in conflict because it holds the notice: nothing else marks it. The notice stays against its field, directly under the control it speaks of, and shows the incoming value with its unit, as the other writer sent it (`131,04 €`, `12 pt`). Its two buttons wrap under the words when the pane is narrow, side by side while there is room, and the group keeps its own gap so that neither crowds the other.

Not built: a notice for a value that changes while it is being edited, which is the app's to time.
