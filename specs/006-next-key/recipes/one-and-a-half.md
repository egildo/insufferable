# One and a half, the way I write it

“One and a half kilos of quinces.” An Italian types `1,5`, someone else `1.5`. The page should take either.

**The fact that decides** is whether a comma or a point can turn up in the figure. If it can, use a text field: a number field may silently change it. The near miss is a count. Nobody means ten and a half jars, so “ten jars” takes a number field, but only while the count stays below a thousand: `2.000` jars is valid there, and reads as 2.

| The figure | The field |
| --- | --- |
| A measure: 1,5 kg | Text, `inputmode="decimal"`, a `pattern` |
| Whole, may reach thousands: 2000 mm | Text, `inputmode="numeric"`, digits only |
| A small count: ten jars | `type="number"`, with a `max` |
| About there: rather sweet. A step more or less would not matter | `type="range"`, its figure in an `output` |
| From one figure to another | Two fields, of whichever kind above |

A `meter` or a `progress` reports a figure. It never asks for one.

## The document

```html
<form id="quinces" method="post" action="/batches">
  <p>
    <label for="kg">Fruit, kg</label>
    <input id="kg" name="kg" inputmode="decimal" required
           pattern="[0-9]+([.,][0-9]{1,2})?" title="Digits, and at most two decimals"
           aria-describedby="kg-hint">
    <small id="kg-hint">From 0.1 to 20, with at most two decimals: 1.5 or 1,5.</small>
  </p>

  <p><label>Jars <input name="jars" type="number" min="1" max="99" required></label></p>

  <p>
    <label for="sweet">Sweetness, %</label>
    <input id="sweet" name="sweet" type="range" min="0" max="100" step="5" value="50">
    <output id="sweetval" for="sweet"></output>
  </p>

  <fieldset>
    <legend>Shelf width (optional)</legend>
    <label>From, mm <input name="from" inputmode="numeric" pattern="[0-9]+" title="Digits only" aria-describedby="mm-hint"></label>
    <label>To, mm <input name="to" inputmode="numeric" pattern="[0-9]+" title="Digits only" aria-describedby="mm-hint"></label>
    <small id="mm-hint">Digits only, such as 1200.</small>
  </fieldset>

  <button>Add</button>
</form>

<script>
{
  const form = document.getElementById('quinces'), { kg, sweet, sweetval } = form.elements
  const bound = () => {
    const n = kg.value && !kg.validity.patternMismatch ? Number(kg.value.replace(',', '.')) : NaN // NaN is neither above nor below
    kg.setCustomValidity(n > 20 ? 'At most 20 kg.' : n < 0.1 ? 'At least 0.1 kg.' : '')
  }
  const show = () => { sweetval.value = sweet.value }
  kg.addEventListener('input', bound)
  sweet.addEventListener('input', show)
  form.addEventListener('reset', () => setTimeout(() => { bound(); show() })) // reset sends no input event
  addEventListener('pageshow', () => { bound(); show() }) // the browser may have restored a value
}
</script>
```

- **The unit is in the label**, so it is in the field's name.
- **Two decimals at most.** `1.234` is a thousand to one reader and one and a bit to another, so the pattern refuses it. It also refuses `.5`, a space or a unit.
- **The slider always sends a figure**, touched or not.
- **There is no reset button**, since [undo does not bring the answers back](./let-me-have-it-back.md#undo-belongs-to-whoever-wrote-last). If your form has one, it changes the values without an `input`, so the script also listens for `reset`. [The specimen](./one-and-a-half.html) keeps a **Clear** to show it.
- **The words of `title`** appear only in the browser's bubble. With the script of [It said no](./refused-and-corrected.md#the-change), write them in `data-pattern-mismatch` instead.
- **From and To are two plain fields.** Number fields tied by `min` and `max` [refuse good figures](../map/answers.md#must-the-figure-be-exact). This form accepts From 2000, To 1000. The rule that compares two answers is in [It said no](./refused-and-corrected.md#the-document); compare them as `Number`, because as text “900” comes after “1200”.

The script sets the bounds, which HTML does not apply to text, and writes the slider's figure. Its braces keep its names from meeting another script's. Without the script, 25 kg is sent and the slider shows no figure.

The server repeats every check, on the text as it was sent. This reads the weight:

```js
const read = (text) => /^[0-9]+([.,][0-9]{1,2})?$/.test(text) ? Number(text.replace(',', '.')) : NaN
```

For the jars it takes digits only, which stops `2.000`. Its answer shows the figure it understood, “Added: 1.5 kg”, in the place [Did it take?](./did-it-take.md) gives it.

## The proof

[Specimen](./one-and-a-half.html); probes of [the page](../probes/recipe-one-and-a-half-trial.mjs), [installed Chrome](../probes/recipe-one-and-a-half-chrome.mjs) and [number fields](../probes/answers-how-much-followup.mjs). Typed in a number field (observed):

| Typed | Installed Chrome 159, in Italian | Chromium 153 | WebKit 26.6 | Firefox 155 |
| --- | --- | --- | --- | --- |
| `1,5` | 1.5 | **15** | 1.5 in Italian, **15** in English | refused, or 1.5 on an Italian page |
| `1.234,5` | **1.2345** | **1.2345** | **1.2345** | refused |
| `2.000` | **2** | **2** | **2** | **2** |

So `1,5` jars can be sent as 15, and the server cannot tell. Where a wrong count is costly, use the digits-only text field: it refuses both slips, and the person loses the arrows.

The text fields kept every figure as typed and refused the last two, in three engines. After Back the weight returns and is judged again; with `autocomplete="off"` it came back empty (observed). HTML's own rule of thumb would allow a number field here: it asks whether [up and down arrows make sense](https://html.spec.whatwg.org/multipage/input.html#when-number-is-not-appropriate), and for a weight they do. The advice here departs from it, because of the table above. HTML keeps the range for figures whose [precise value](https://html.spec.whatwg.org/multipage/input.html#range-state-(type=range)) does not matter (read).

**Unknown:** installed Safari, a phone's decimal keypad, and whether a screen reader says the slider's figure twice.

## The view

Use text for every measure. The writer pays a few lines of script, the server reads a comma, the person loses the arrows. Whoever needs grams gets a field in grams. If you must take three decimals, show the figure as understood in the smaller unit, “1234 g”, since “1.234 kg” repeats the doubt.

Safari cannot change this: Chrome fails. Browsers that refused `1.234,5` and `2.000`, or read them rightly, would.
