# Property rows

An inspector: `<fieldset class="properties">` holding a `<legend>` and `div.property` rows. A row is its mark, its name as a `<label>`, the value's control, a unit's `<select>` if it has one, and a reset button.

```html
<fieldset class="properties">
  <legend>Type</legend>
  <div class="property">
    <input type="checkbox" aria-label="Declare font-size" checked>
    <label for="size">font-size</label>
    <input id="size" inputmode="decimal" value="11">
    <select aria-label="Unit of font-size"><option>pt</option></select>
    <button type="button" class="plain" aria-label="Reset font-size"><insufferable-icon name="restore"></insufferable-icon></button>
  </div>
</fieldset>
```

- **The mark is a checkbox,** drawn as a dot: a ring when clear, filled in the accent when checked. A checked row is one the app will write as a declaration, so the mark is a choice the user makes and undoes, with its own name. The ring is 3.5:1 against the page.
- **The rows share one grid** through `subgrid`, so the names, values and units line up; the reset keeps the last column. A row with no unit does not leave the unit's cell empty: its value spans it, so a long value (a currency amount with its words) has the width the rows with a unit give theirs, and every reset stays at one place. The value is the control that follows the name; a unit, which also comes before the reset, keeps its own column.
- **The name is in the code style,** the monospace at the small size, as a property is written.
- **The reset is an icon button,** Tabler's `restore`, disabled while the value is the one it would return to. The app enables it.
- **The value's controls are the fields,** at their own size until the density is set.
- **A notice in a row** is a callout, the last child of `div.property`, across every column, with its words in a `<p>` and its buttons in a `<div>` at the end. A conflict, another writer's value, is `<div role="alert" class="warn">`: "Changed elsewhere to" and the other value in `<data value>`, then **Take theirs**, which sends `--accept`, and **Keep mine**, which sends `--dismiss`. The buttons name the value's control in `commandfor`; the app owns the value, takes or keeps it, removes the notice and drops the control's `aria-describedby`, which names the notice while it shows. The row is in conflict because it holds the notice: nothing else marks it. The notice stays against its field, directly under the control it speaks of, and shows the incoming value with its unit, as the other writer sent it (`131,04 €`, `12 pt`). Its two buttons wrap under the words when the pane is narrow, side by side while there is room, and the group keeps its own gap so that neither crowds the other.

Not built: a notice for a value that changes while it is being edited, which is the app's to time.
