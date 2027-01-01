# Errors under the field

*The little bubble went away, and why did it say no? Also searched as: form validation messages, custom error message, `aria-invalid`.*

**Write each field's whole rule in a hint and let the browser refuse. If that is not enough, one script writes each reason under its field until the answer is good.**

## Which is enough

| Your form | What to write |
| --- | --- |
| Two or three fields, each with its whole rule in a hint | [The HTML](#the-html), and you can stop here |
| Several answers can be wrong at once | Add [the script](#what-a-script-adds) |
| Two answers must agree | Add [the rule for both](#two-answers-that-must-agree) and the script |
| Only the server knows that it is wrong | [Send the page back](./refused-by-the-server.md), and [add both scripts](#with-the-servers-reasons) |

## The HTML

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>New batch</title>
<h1>New batch</h1>
<form method="post" action="/batches">
  <p>
    <label for="crates">Crates</label>
    <input id="crates" name="crates" type="number" min="1" max="8" required aria-describedby="crates-hint"
      data-value-missing="Say how many crates." data-range-overflow="Choose at most 8 crates."
      data-step-mismatch="Count whole crates.">
    <small id="crates-hint">Whole crates, from 1 to 8.</small>
  </p>
  <p><label for="picked">Picked on</label> <input id="picked" name="picked" type="date" required></p>
  <p><label for="cook">Cook by</label> <input id="cook" name="cook" type="date" required></p>
  <fieldset role="radiogroup">
    <legend>Jar</legend>
    <label><input type="radio" name="jar" value="small" required> Small</label>
    <label><input type="radio" name="jar" value="large"> Large</label>
  </fieldset>
  <button>Add</button>
</form>
```

With no script, the browser stops a wrong form, moves to the first wrong field and keeps every answer. It [says why in a bubble](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation) of its own, one field at a time. A hint such as “Whole crates, from 1 to 8” stands there before, during and after.

Radio buttons are one question, so they share a `fieldset`. Its `role="radiogroup"` lets it be marked as wrong: ARIA 1.2 [has deprecated that mark](https://www.w3.org/TR/wai-aria-1.2/#radio) on a single radio button. The `data-` attributes are your own words for the script below.

## What a script adds

One copy at the end of the page serves every form in it. Give each field a `<p>` of its own, and radio buttons their `fieldset`, with a hint as `<small>` and no `<strong>` of yours as a direct child.

```html
<script>
{
  const refused = new Set() // the questions the browser has refused
  const faults = ['valueMissing', 'badInput', 'typeMismatch', 'patternMismatch', 'tooShort', 'rangeUnderflow', 'rangeOverflow', 'stepMismatch']
  let count = 0
  const tell = (box) => {
    const field = box.querySelector('input:not([type=hidden]), select, textarea')
    const marked = box.matches('fieldset') ? box : field
    let why = box.querySelector(':scope > .why')
    if (!why) {
      why = Object.assign(document.createElement('strong'), { className: 'why', id: `why-${++count}` })
      why.style.display = 'block'
      box.append(why)
      marked.setAttribute('aria-describedby', `${marked.getAttribute('aria-describedby') ?? ''} ${why.id}`.trim())
    }
    const own = field.dataset[faults.find((fault) => field.validity[fault])]
    why.textContent = refused.has(box) && field.willValidate ? own ?? field.validationMessage : ''
    // a server's reason is a <strong> here too, and keeps the mark while it has words
    if (box.querySelector(':scope > strong:not(:empty)')) marked.setAttribute('aria-invalid', 'true')
    else marked.removeAttribute('aria-invalid')
  }
  const again = () => refused.forEach((box) => box.isConnected && tell(box))
  document.addEventListener('invalid', ({ target }) => {
    const box = target.closest('[role=radiogroup]') ?? target.closest('p, fieldset')
    if (box) { refused.add(box); tell(box) }
  }, true)
  document.addEventListener('input', again)
  document.addEventListener('reset', ({ target }) => setTimeout(() => { // the old answers are back only after the event
    for (const box of refused) if (target.contains(box)) { refused.delete(box); tell(box) }
  }))
  addEventListener('pageshow', () => setTimeout(again)) // after Back, the browser may put answers in late
}
</script>
```

Nothing is written until the browser refuses, at Add or Enter. From then on the reason follows each letter, goes when the answer is good and returns if it turns wrong. A fault with no `data-` words gets the browser's sentence. Write your own wherever there is a `pattern`, since that sentence does not say what the pattern wants.

The reason stands under the field, so the field stays put when it goes. Words that came as you left a field could [move the button](./focus-and-keys.md#words-that-arrive-must-not-move-the-button). The reason does not replace the hint, which states the whole rule. The browser still shows its bubble, and will if the script fails.

A value your script writes is [not noticed](./what-a-form-does.md#what-a-script-changes-in-silence) until you send `input`. To enable a button, ask `form.matches(':valid')`: a call to `checkValidity()` writes every reason.

### Two answers that must agree

HTML has no rule for this, so give one to the second field. It runs again at the click that sends, which Enter makes too. `requestSubmit()` and a button outside the form send without that click: run the rule first.

```html
<script>
{
  const { picked, cook } = document.querySelector('form').elements // your form
  const agree = () => cook.setCustomValidity(cook.value && cook.value < picked.value ? 'Choose the day of picking, or a later one.' : '')
  for (const type of ['input', 'click']) cook.form.addEventListener(type, agree)
}
</script>
```

### With the server's reasons

Use [the server's page](./refused-by-the-server.md#the-html) and [its script](./refused-by-the-server.md#what-a-script-adds), and add the script above. The two can stand in either order. That script takes the server's words away while the answer differs from the refused one. This one writes the browser's words beside them, and leaves the mark while either has something to say.

## What the server does

It [checks everything again](./what-a-form-does.md#the-server-checks-everything-again), the two dates too, and [sends back](./refused-by-the-server.md#what-the-server-does) what it refuses. Leave its reason as words on the page. Given to `setCustomValidity`, it stays until something clears it, and the corrected answer is never sent.

## The mistake

A message that waits, hidden, for its turn:

```html wrong
<label>Crates <input name="crates" type="number" max="8" aria-describedby="too-many"></label>
<small id="too-many" hidden>Choose at most 8 crates.</small>
```

Hidden words still describe the field. In Chromium's tree this field is described as “Choose at most 8 crates.” before anybody has typed. Leave the element empty, or add it with its words.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, with the server's page and script, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS. Descriptions in Chromium only |
| Not tried | A screen reader, the bubble itself, an installed browser, a phone, whose keyboard [may cover the reason](https://adrianroselli.com/2017/01/avoid-messages-under-fields.html) |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/errors-under-the-field.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup: the [field](../../src/components/field.md) turns the edge red for `aria-invalid="true"`. The reasons and the script are yours.
