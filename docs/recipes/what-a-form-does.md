# What a form does by itself

*It sent before I was ready. Also searched as: Enter submits, button type, readonly or disabled, reset, back button.*

**A form acts on its own. Enter presses its first submit button, a button with no `type` sends it, and a value your script writes fires no event.**

## Enter presses the first button

**Enter in a one-line field, on a checkbox or on a radio button presses the form's first submit button.** A submit button is one that sends the form. The browser takes the first in the page, wherever the person was looking. If that button is disabled, Enter sends nothing. HTML calls this [implicit submission](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission).

So put the harmless button first:

```html
<form action="/batches/quince" method="post">
  <label>Name <input name="name" value="Quince"></label>
  <label><input type="checkbox" name="ripe"> Ripe</label>
  <button name="act" value="save">Save</button>
  <button name="act" value="delete">Delete</button>
</form>
```

Swap the two and Enter in the name deletes. In a `textarea`, Enter starts a new line. With no submit button, a form with one text field is still sent, and one with two is not.

## A button says what it is

**Write `type="button"` on every button that does not send the form.** With no `type`, a button in a form sends it, or does nothing at all.

| The button has no `type`, and has | What a press does in a form |
| --- | --- |
| Nothing else | Sends the form |
| `popovertarget` | Sends the form, and opens no popover |
| `command` and `commandfor`, which say what it opens or closes | [Neither](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element): nothing is sent, nothing opens |

## A form cannot hold a form

**Put the second form outside, and tie its fields and buttons to it with `form="its-id"`.**

```html
<form id="batch" action="/batches/quince" method="post">
  <label>Name <input name="name" value="Quince"></label>
  <button>Save</button>
</form>
<form id="labels" action="/labels" method="post"></form>
<label>New label <input name="add" form="labels"></label>
<button form="labels">Add</button>
```

Nested, the browser drops the inner `<form>` tag, and its `</form>` closes the outer one:

```html wrong
<form action="/batches/quince" method="post">
  <input name="name" aria-label="Name">
  <form action="/labels"><input name="add" aria-label="New label"><button>Add</button></form>
  <button>Save</button>
</form>
```

Add sends the outer form. Save belongs to no form and sends nothing.

## Hidden, read-only, disabled

**They differ in what is sent.**

| You write | Sent | Tab reaches it | Watch for |
| --- | --- | --- | --- |
| `hidden` | yes | no | Required and empty, it stops the form. We expect no message, as there is no field to point at |
| `readonly` | yes | yes | For typed fields. A `select` and a checkbox ignore it |
| `disabled` | no | no | The arrows pass over a disabled radio button |
| `aria-disabled="true"` | yes | yes | It only tells assistive technology, such as a screen reader. Your script must refuse. The arrows still choose such a radio button, and it is sent |

## What a script changes in silence

**A value written by a script sends no `input` and no `change`.** Whoever counts or saves by those events must be told: send the one it listens for.

```html
<input id="jars" name="jars" maxlength="2" aria-label="Jars">
<button type="button" id="dozen">A dozen</button>
<script>
document.getElementById('dozen').addEventListener('click', () => {
  const jars = document.getElementById('jars')
  jars.value = '12'
  jars.dispatchEvent(new Event('input', { bubbles: true }))
})
</script>
```

The browser also does not hold a script's value to `maxlength`: one that is too long counts as valid.

## Reset comes before the change

**The `reset` event fires while the fields still hold what is about to go.** Count again a moment later, with `setTimeout`. No `input` or `change` follows.

```html
<form>
  <label>Fruit <input name="fruit" value="quince"></label>
  <output></output>
  <button type="reset">Reset</button>
</form>
<script>
{
  const form = document.querySelector('form')
  const count = () => { form.querySelector('output').value = `${form.elements.fruit.value.length} letters` }
  form.addEventListener('input', count)
  form.addEventListener('reset', () => setTimeout(count))
  count()
}
</script>
```

Reset takes an `output`, the element for a result, back to what it held in the HTML. It leaves what your script put on a field: a custom message, `aria-invalid`, and the mixed state of a checkbox (neither ticked nor clear).

## Back puts answers in late

**After Back, draw from the fields again at `pageshow`.** The browser may build the page again and put the answers in after your script has run. `pageshow` fires when the page is shown.

```html
<label>Fruit <input id="fruit" name="fruit"></label>
<output id="letters"></output>
<a href="/shelf">Shelf</a>
<script>
{
  const fruit = document.getElementById('fruit')
  const draw = () => { document.getElementById('letters').value = `${fruit.value.length} letters` }
  fruit.addEventListener('input', draw)
  addEventListener('pageshow', draw)
  draw()
}
</script>
```

In Chromium 153 the field was still empty when the script ran. Firefox 155 and WebKit 26.6 had filled it already. Put `autocomplete="off"` on a field your script fills itself, and the browser leaves it alone. Do not put it on an answer the person typed, or it comes back empty.

## The server checks everything again

**Nothing in the page protects the server.** Attributes and scripts help the person. Anyone can send any request, and your own `form.submit()` skips the browser's checks and the `submit` event. Here `sent` is what arrived, as `URLSearchParams`:

```js
const ripeness = new Set(['firm', 'ripe', 'soft'])
const accepts = (sent) => ripeness.has(sent.get('ripeness')) && /^[1-9][0-9]?$/.test(sent.get('jars') ?? '')
```

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The samples in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with no stylesheet. The server was stood in for by the check |
| Not tried | An installed Chrome, Firefox or Safari, a phone, a page the browser kept alive for Back |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/what-a-form-does.mjs), and [how](./how-it-was-tried.md) |
