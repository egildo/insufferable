# Read-only or disabled

*This value cannot be changed. How is that said? Also searched as: readonly vs disabled, greyed out field, disabled input not sent.*

**Ask why it cannot be changed. A `readonly` field is sent with the form and a `disabled` one is not. A value that nobody may change is no field at all.**

## Which one

| Why not | Write | The reason, in words | Sent |
| --- | --- | --- | --- |
| Nobody may change it | text: `<dt>Batch</dt> <dd>12</dd>` | Often none | no |
| Not now, but it still counts | `<input name="kg" value="1.5" readonly>` | “Locked while the label prints.” | yes |
| It does not apply | `<input name="set" disabled>`, or [nothing](./focus-and-keys.md#disabled-unavailable-or-absent) | “Only for jelly.” | no |
| You are not allowed | text: `<dd>€4.50</dd>` | “Only the keeper of the notebook changes it.” | no |

More on [what each sends](./what-a-form-does.md#hidden-read-only-disabled).

## The HTML

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Damson jam, 2 September</title>
<h1>Damson jam, 2 September</h1>
<dl>
  <dt>Batch</dt> <dd>12</dd>
  <dt>Price per jar</dt> <dd>€4.50. Only the keeper of the notebook changes it.</dd>
</dl>
<form method="post" action="/batches/12">
  <p><label for="kg">Fruit, kg</label>
    <input id="kg" name="kg" value="1.5" readonly aria-describedby="kg-why">
    <small id="kg-why">Locked while the label prints.</small></p>
  <p><label for="set">Setting point, °C</label>
    <input id="set" name="set" disabled aria-describedby="set-why">
    <small id="set-why">Only for jelly. This batch is jam.</small></p>
  <p><label>Jars <input name="jars" value="3" inputmode="numeric"></label></p>
  <button>Save</button>
</form>
```

It works with no script and no stylesheet, and sends `kg` and `jars`.

- **Tab reaches the read-only field and passes over the disabled one.** So keep the reason beside a disabled field in view.
- **With no stylesheet a read-only field looks like any other.** The words beside it are what say it is locked.
- **A read-only field is not checked.** Empty and `required`, it [does not stop the form](https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute).
- **For a long passage that is copied,** use a `textarea readonly` with no `name`: Select all in it takes its text alone, and nothing is sent.

### Why not `output`

`output` looks like the element for a value that is only read. HTML keeps it for [the result of a calculation or of something the person did](https://html.spec.whatwg.org/multipage/form-elements.html#the-output-element), and browsers hand it to a screen reader as a status, a place whose changes are read out. A batch number is neither. A total that your script works out as the person types is what `output` is for.

### A list, a checkbox, a slider

**`readonly` does nothing on a `select`, a checkbox, a radio button or a slider:** the person changes it all the same. When the choice is locked, have the server write it as text, and send it in a hidden field:

```html
<p>Jar: small. Chosen when the labels were ordered.</p>
<input type="hidden" name="jar" value="small">
```

### A question before it changes

When the server must ask before it takes a figure, it can send the form back with the field held. This piece of a page needs no script:

```html
<form method="post" action="/batches/12/weight">
  <p><label for="weight">Fruit, kg</label>
    <input id="weight" name="kg" value="15" readonly aria-describedby="sure">
    <span id="sure">That is ten times the last batch. Keep 15 kg?</span></p>
  <button name="keep" value="no">No</button>
  <button name="keep" value="yes">Keep it</button>
</form>
```

Nothing is saved yet. On **Keep it** the server checks the figure and saves it. On **No** it sends the first form again, with the old figure. The question names the figure. **No** stands first, because [Enter presses the first button](./what-a-form-does.md#enter-presses-the-first-button).

## What a script adds

Only this: when an answer on the same page decides what applies. Serve the field enabled, beside a checkbox, and let the script switch it off.

```html
<label><input type="checkbox" id="jelly" name="jelly"> It is a jelly</label>
<label>Setting point, °C <input id="set" name="set" inputmode="numeric" aria-describedby="set-why"></label>
<small id="set-why">Only for jelly.</small>
<script>
{
  const jelly = document.getElementById('jelly'), point = document.getElementById('set')
  const draw = () => { point.disabled = !jelly.checked }
  jelly.addEventListener('change', draw)
  jelly.form?.addEventListener('reset', () => setTimeout(draw))
  addEventListener('pageshow', draw)
}
</script>
```

The last two lines are for [reset](./what-a-form-does.md#reset-comes-before-the-change), and for the page opening, [Back](./what-a-form-does.md#back-puts-answers-in-late) included. Leave the first `draw` to `pageshow`: called at once, it can switch the field off before Chromium has put the typed figure back. Without the script the field stays open, and the server drops a figure that does not apply.

## What the server does

The page is not a lock. Anybody can take `readonly` or `disabled` away, or send a request of their own.

| What arrives | The server |
| --- | --- |
| A locked value, as it holds it | Takes the rest |
| A locked value, changed | Refuses, with [`422`](./refused-by-the-server.md) |
| A price from somebody who is not the keeper | Refuses, with [`403`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403) |
| No name at all for a field | Leaves what it holds. Missing is not empty |
| A name the page never offered | Ignores it |
| A setting point for a jam, with no `jelly` box ticked | Drops it |

Here `sent` is what arrived, as `URLSearchParams`, and `batch` is what the server holds:

```js
const save = (sent, batch, role) => {
  if (sent.has('price') && role !== 'keeper') return { status: 403 }
  if (batch.printing && sent.has('kg') && sent.get('kg') !== batch.kg) return { status: 422 }
  const next = { ...batch }
  for (const name of ['kg', 'jars', 'price']) if (sent.has(name)) next[name] = sent.get(name)
  if ((batch.kind === 'jelly' || sent.has('jelly')) && sent.has('set')) next.set = sent.get('set')
  return { status: 303, batch: next }
}
```

It [checks the figures](./what-a-form-does.md#the-server-checks-everything-again) too, which this leaves out.

## The mistake

```html wrong
<label>Jar <select name="jar" readonly><option>Small</option><option>Large</option></select></label>
```

It looks locked in the source. The person picks Large, and Large is sent.

`disabled` would lock the list and send nothing. Use the text and hidden field above.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, the server's function with made-up requests, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS. The role of `output` in Chromium's own tree |
| Not tried | A screen reader, so what is said aloud is what we expect; a phone; an installed browser; your server |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/read-only-or-disabled.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [field](../../src/components/field.md) greys a disabled field and draws a read-only one like any other, so keep the words beside it.
