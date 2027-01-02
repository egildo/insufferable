# Property rows

An inspector, the panel where the settings of one thing are read and changed: `<fieldset class="properties">` holding a `<legend>`, `div.property` rows, and a `dl.property` for values that are only read. A row is its mark, its name as a `<label>`, the value's control, a unit's `<select>` if it has one, a reset button, and the words that say where the value comes from. Only the name and the value are needed.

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
- **A row with no mark** keeps its name under the other names and its value under the other values. A unit that cannot be changed is a `<small>` after the value.
- **A value that is only read** is text, a name and a value in a list: `<dl class="property"><dt>page</dt> <dd>1 of 3</dd></dl>`, in place of a `div`. Values that follow one another share one `<dl>`. They stand under the other names and the other values. An `<output>` is for a result, such as a total that follows what the person types: a browser hands it to a screen reader as news.
- **Where the value comes from** is a `<p>` after the reset, on a line of its own under the value, tied to the control by `aria-describedby`. It is a paragraph and not a bare `<small>`, which stays beside the value as a unit does. Say what holds when the box is clear, and the words stay true in either state.
- **The rows share one grid** through `subgrid`, so the names, values and units line up; the reset keeps the last column. A row with no unit does not leave the unit's cell empty: its value spans it, so a long value (a currency amount with its words) has the width the rows with a unit give theirs, and every reset stays at one place. The value is what follows the name: a field, a `<textarea>`, an `<output>`, a meter, a progress bar or a combobox, which is named by the row's label and holds none of its own; a unit, which also comes before the reset, keeps its own column.
- **The name is in the code style,** the monospace at the small size, as a property is written. It takes the room it asks for, before the value does. Beside a unit and a reset, a name of twenty letters leaves its value little room in a pane of `size.measure.2`, and a longer word with no hyphen pushes the row past the pane. An app with such names puts each on a line of its own, and the value under it: `fieldset.properties :is(div.property > label, dl.property dt) { grid-column: 2 / -1; overflow-wrap: anywhere; }`, and for what follows the name, `fieldset.properties > div.property > label + * { grid-column-start: 3; }`.
- **The reset is an icon button,** Tabler's `restore`, disabled while the value is the one it would return to. The app enables it. A button that is disabled while it has the focus drops the focus to nothing, so the app puts the focus on the value first: `value.focus(); reset.disabled = true`.
- **In a side pane of the [shell](./shell.md)** the rows keep their room: the pane is never drawn narrower than a name of a dozen letters, a short value, a unit and a reset need.
- **The value's controls are the fields,** at their own size until the density is set.
- **A notice in a row** is a callout, the last child of `div.property`, across every column, directly under the control it speaks of. A conflict is one: [below](#a-value-changed-elsewhere). One whose answers are things to do, and not values, has its words in a `<p>` and its buttons in a `<div>` at the end. The kit has two commands for such buttons, `--accept` and `--dismiss`: each button names the value's control in `commandfor`, and the app does what was asked.

## A value changed elsewhere

Somebody else changed a value that the person has changed here and not saved. Both are in view, and the person chooses:

```html
<fieldset class="properties">
  <legend>Page</legend>
  <div class="property">
    <label for="width">width</label>
    <input id="width" inputmode="decimal" value="120" aria-describedby="width-conflict">
    <small>mm</small>
    <div role="note" class="warn" id="width-conflict">
      <fieldset>
        <legend>width was changed elsewhere</legend>
        <label><input type="radio" name="width-answer" value="120" required> <span>Yours: <bdi>120</bdi> mm</span></label>
        <label><input type="radio" name="width-answer" value="118" required> <span>Theirs: <bdi>118</bdi> mm</span></label>
      </fieldset>
    </div>
  </div>
</fieldset>
<script>
  document.addEventListener('input', ({ target }) => {
    const notice = target.closest('.property')?.querySelector(':scope > [role=note]:has(input)')
    if (!notice) return
    const field = document.querySelector(`[aria-describedby~="${notice.id}"]`)
    const [yours, theirs] = notice.querySelectorAll('input')
    if (notice.contains(target)) field.value = target.value
    if (target !== field) return
    yours.value = yours.parentElement.querySelector('bdi').textContent = field.value
    if (theirs.checked) yours.checked = true
  })
</script>
```

- **Neither is chosen at first,** and the field keeps what the person has. Each answer shows its whole value, with its unit. Write a name for “Theirs” where you know it.
- **An answer fills the field, and both stay.** The arrow keys choose as they move from one radio button to the other, so a notice that left at the first answer would take the second away. And the person can change their mind.
- **Typing is not an answer.** It rewrites “Yours”, also when the news comes in the middle of it, so what was typed last is always there to choose. After “Theirs”, a change to the field makes it “Yours” again.
- **Until there is an answer, the app does not write the value:** nothing in the notice is `:checked`. `required` stops a form that is sent. An app that writes each change as it is made writes it on the `change` of a radio button, since the script fills the field without an event of its own.
- **If the value changes again elsewhere, draw the notice anew,** with what the field holds as “Yours”.
- **The app takes the notice away as it saves.** One that writes each change at once takes it away when it next draws the rows, and not at the answer. With it goes its `id` in the control's `aria-describedby`, which may name other words too. If the focus is in the notice, put it on the field first.
- **It does not interrupt.** A `role="note"` announces nothing. So the app also writes one sentence, “width was changed elsewhere, to 118 mm”, in [a line that is on the page already](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/names-and-announcements.md#the-place-for-news-is-there-first), with `role="status"`. An alert is for bad news about the person's own press.
- **What the script leaves to you.** Each row's radio buttons need a `name` of their own. An app that sets the field itself, as a reset does, tells the script: `field.dispatchEvent(new Event('input', { bubbles: true }))`. Where the value is a `<select>`, “Yours” should show the option's words, and the script writes its `value`. Where the unit is one, an answer sets it, and a change of it is a change of “Yours”. In a form that the browser may fill again after a reload, write `autocomplete="off"`.
- **For a page that a server sends back after Save,** and for a long text, use [the recipe's](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/changed-by-somebody-else.md): there the radio buttons stand in place of the field, and it works with no script.

Not built: the news that a value has changed, and when to show it, which are the app's.
