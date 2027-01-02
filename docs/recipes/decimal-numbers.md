# Decimal numbers

*One and a half kilos. Also searched as: number input, decimal comma, `type="number"` with decimals, numeric keypad.*

**If a comma or a point can turn up in the figure, use a text field.** A number field may change what was typed and say nothing: in two engines of three, `1,5` arrived as 15.

## Which field

| The figure | The field |
| --- | --- |
| A measure: 1.5 kg | Text, with `inputmode="decimal"` and a `pattern` |
| A whole number that may pass a thousand: 2000 mm | Text, with `inputmode="numeric"` and digits only |
| A small count: ten jars | `type="number"`, with a `max` below a thousand |
| A count in every row of a table | Text, with `inputmode="numeric"`: in a number field Down changes the figure, where the person meant the next row |
| A rough position, where one step more or less does not matter | `type="range"`, with its figure written beside it |

## The HTML

```html
<form method="post" action="/batches">
  <p>
    <label for="kg">Fruit, kg</label>
    <input id="kg" name="kg" inputmode="decimal" required
           pattern="[0-9]+([.,][0-9]{1,2})?" title="Digits, and at most two decimals"
           aria-describedby="kg-hint">
    <small id="kg-hint">From 0.1 to 20, with at most two decimals: 1.5 or 1,5.</small>
  </p>
  <p><label>Jars <input name="jars" type="number" min="1" max="99" required></label></p>
  <button>Add</button>
</form>
```

It works with no script and no stylesheet. The browser refuses anything that is not a figure, and sends the weight exactly as it was typed.

- **The unit is in the label,** so it is part of the field's name.
- **The hint says the whole rule before anyone breaks it.** The words of `title` appear only in the browser's own bubble.
- **Two decimals at most.** `1.234` is a thousand to one reader and a little over one to another, so the pattern refuses it. It also refuses `.5`, a space and a unit.

## What a script adds

HTML applies `min` and `max` to number fields and not to text. Without this script 25 kg is sent, and the server refuses it.

```html
<script>
{
  const kg = document.getElementById('kg')
  const judge = () => {
    const n = kg.value && !kg.validity.patternMismatch ? Number(kg.value.replace(',', '.')) : NaN // NaN is neither above nor below
    kg.setCustomValidity(n > 20 ? 'At most 20 kg.' : n < 0.1 ? 'At least 0.1 kg.' : '')
  }
  kg.addEventListener('input', judge)
  kg.form.addEventListener('reset', () => setTimeout(judge)) // the values change after this event
  addEventListener('pageshow', judge) // after Back, the browser may have put an answer in again
}
</script>
```

## What the server does

It repeats every check, on the text as it was sent, and answers with the figure it understood: “Added: 1.5 kg”.

```js
const read = (text) => /^[0-9]+([.,][0-9]{1,2})?$/.test(text) ? Number(text.replace(',', '.')) : NaN
```

## The mistake

```html wrong
<label>Fruit, kg <input name="kg" type="number" step="any"></label>
```

What was sent, for what was typed:

| Typed | Chromium | WebKit | Firefox |
| --- | --- | --- | --- |
| `1,5`, page and browser in English | **15** | **15** | refused |
| `1,5`, page and browser in Italian | **15** | 1.5 | 1.5 |
| `1.234,5` | **1.2345** | **1.2345** | refused |
| `2.000` | **2** | **2** | **2** |

An installed Chrome 159 in Italian read `1,5` rightly, and failed on the other two. The server cannot tell a 15 that was typed from one that was not.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with no stylesheet |
| Tried, December 2026 | The number field, in an installed Chrome 159 in Italian |
| Not tried | An installed Safari or Firefox, a phone's keypad, a screen reader |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/decimal-numbers.mjs), and [how](./how-it-was-tried.md) |

HTML's own advice would allow a number field for a weight: it asks [whether up and down arrows make sense](https://html.spec.whatwg.org/multipage/input.html#when-number-is-not-appropriate). This page departs from it because of the table above.

## With insufferable

The same markup, drawn by the [field](../../src/components/field.md). Nothing else changes.
