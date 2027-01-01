# Inherited values

*It is bold, and I never said so. Also searched as: override a default, inherit or custom, use parent setting, reset to default.*

**Store only what was set here. If empty can never be an answer, an empty field can mean “as inherited”. If it can, you need a checkbox that says “this is set here”.**

## Which control

Here a batch of jam takes what it does not set itself from its kind, Jam, or from the notebook.

| The value | Write | The way back |
| --- | --- | --- |
| One of a few, yes or no included | a `select` whose first option is the inherited one | choose it |
| Typed, and empty is never an answer | an empty field, and a hint with the inherited value | empty it |
| Typed, and empty is an answer | a checkbox, the field, and a sentence | clear the box |

A colour or a slider is never empty, so it takes the third way too.

Empty is not absent. An empty note says “print none”. No note set here says “print the notebook's”. One field cannot look like both, so the box tells them apart.

## The HTML

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Label of batch 12</title>
<h1>Label of batch 12</h1>
<form method="post" action="/batches/12/label">
  <fieldset>
    <legend>What the label says</legend>
    <div>
      <label for="months">Keeps, months</label>
      <input id="months" name="months" inputmode="numeric" pattern="[1-9][0-9]?" aria-describedby="months-from">
      <p id="months-from"><small>Empty: 12, as Jam says.</small></p>
    </div>
    <div>
      <label for="wax">Wax seal</label>
      <select id="wax" name="wax">
        <option value="">As Jam says: yes</option>
        <option value="yes">Yes</option>
        <option value="no">No</option>
      </select>
    </div>
    <div>
      <input type="checkbox" name="own" value="note" aria-label="Set the note for this batch" aria-describedby="note-from">
      <label for="note">Note</label>
      <input id="note" name="note" value="Keep in the dark." aria-describedby="note-from">
      <p id="note-from"><small>Ticked: set for this batch, and empty prints none. Unticked: “Keep in the dark.”, as the notebook says.</small></p>
      <input type="hidden" name="note-else" value="Keep in the dark.">
      <input type="hidden" name="note-was" value="Keep in the dark.">
    </div>
  </fieldset>
  <button>Save</button> <button type="reset">Reset</button>
</form>
```

It works with no script and no stylesheet. With no script, the person ticks the box before changing the note.

- **The sentence is true whether the box is ticked or not.** At rest it says where the value comes from, and later what clearing gives back. No script keeps it up to date.
- **The sentence is tied to the controls** with `aria-describedby`.
- **Two hidden copies.** `note-else` is what holds when the box is clear. `note-was` is what the field was sent out with. With a value set here, `note-was` and the field hold it, the box is `checked`, and `note-else` is still the notebook's.
- **Fill the other two the same way:** a value set here goes in the field, or its option is `selected`.
- **Reset goes back to what was saved,** the box included. It is not the way back to the inherited value.

## What a script adds

Typing ticks the box, and clearing the box puts the inherited value back on show:

```html
<script>
for (const box of document.querySelectorAll('input[name=own]')) {
  const field = box.form.elements[box.value], otherwise = box.form.elements[`${box.value}-else`]
  field.addEventListener('input', () => { box.checked ||= field.value !== otherwise.value })
  box.addEventListener('change', () => { if (!box.checked) field.value = otherwise.value })
}
</script>
```

Emptying the note leaves the box ticked, so no note is printed. Only the box takes the note back. What was typed goes when the box is cleared.

## What the server does

| What arrives | What it stores |
| --- | --- |
| `months` or `wax`, empty | Nothing: remove what was set |
| `months` or `wax`, with a value | That value |
| The box, and `note` | The note, even when empty |
| No box, and `note` as it was sent out, or as inherited | Nothing: remove what was set |
| No box, and another `note` | Refuses: the person typed and did not tick |
| No field of that name | Leaves what it holds |

Here `sent` is `URLSearchParams`, and `own` holds what this batch has set:

```js
const save = (sent, own) => {
  const next = { ...own }
  for (const name of ['months', 'wax']) {
    if (sent.get(name) === '') delete next[name]
    else if (sent.has(name)) next[name] = sent.get(name)
  }
  if (sent.has('note')) {
    const note = sent.get('note')
    if (sent.getAll('own').includes('note')) next.note = note
    else if (note === sent.get('note-was') || note === sent.get('note-else')) delete next.note
    else return { status: 422 }
  }
  return { status: 303, own: next }
}
const shown = (own, general) => ({ ...general, ...own })
```

Answer the `422` with [the page filled in](./refused-by-the-server.md): “Tick the box to keep your note.” It [checks each value](./what-a-form-does.md#the-server-checks-everything-again) too, which this leaves out.

In that page the field and the box hold what arrived, and **the two hidden copies stay as they were**. If `note-was` takes the typed note, the next Save throws the note away without a word.

### When the inherited value changes

**Nothing was copied, so a batch with no value of its own follows.** When Jam goes from 12 months to 18, that batch's label says 18. A batch with 12 set here keeps 12, though it equalled the inherited value. Work it out when you read, as `shown` does.

In a database, keep `NULL`, nothing set, apart from an empty string, no note. In JavaScript, `own.note || general.note` mixes them up: write `own.note ?? general.note`. The spread in `shown` is right only when what is not set is absent from `own`, so leave each `NULL` out when you read a row.

A page opened before the change and saved after it follows too. If the person must agree to the new figure, send a hidden `-else` copy of the field, compare it with today's, and show the page again.

## The mistake

```html wrong
<label>Note <input name="note" value="Keep in the dark."></label>
```

Save sends it, and a server that stores what arrives makes it this batch's own. When the notebook's note changes, this batch keeps the old one, and nobody chose that.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, the server's function with made-up requests, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | A screen reader, a phone, an installed browser, your server and database |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/inherited-values.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [property rows](../../src/components/properties.md) draw these: `class="properties"` on the `fieldset` and `class="property"` on each `div`, where the box becomes a dot.
