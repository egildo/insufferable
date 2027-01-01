# Help beside a field

*What do I write here, and where does the explanation go? Also searched as: help text, field hint, info icon, tooltip or popover.*

**If the person cannot answer without the words, put them in sight beside the field.** If they can, fold them away. A popover suits a short definition, a tooltip nothing they need.

## Which one

| The words are | Write | While you type |
| --- | --- | --- |
| Needed to answer: a unit, a limit, a format | [A hint](#the-html), tied to the field | Always there |
| A longer how-to, followed while typing | [A `details`](#the-html), a line that opens | Open until closed |
| A short definition, read once | [A popover](#the-html), a small panel on top of the page | Gone after a click back in the field |
| What an icon button does | The words on the button. If only the icon fits, [a tooltip](#the-html) | Not on show |
| Why an answer was refused | [An error under the field](./errors-under-the-field.md) | Until the answer is good |

## The HTML

All four, to compare them. Take only what your words need.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>New batch</title>
<style>
  #again-button { anchor-name: --again }
  @supports (position-area: block-end) {
    #batch, #zero { inset: auto; margin: 0; position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline }
    #batch { position-area: block-end span-inline-end }
    #zero { position-anchor: --again; position-area: block-end }
  }
</style>
<form method="post" action="/batches">
  <p>
    <label for="weight">Fruit, in kilos</label>
    <input id="weight" name="weight" inputmode="decimal" aria-describedby="room">
    <small id="room">The pan takes 4 kg at most.</small>
  </p>
  <details>
    <summary>How to weigh the fruit</summary>
    <p>Weigh it whole, before peeling.</p>
  </details>
  <p><button type="button" popovertarget="batch">What is a batch?</button></p>
  <div popover id="batch">A batch is what goes into the pan at one time.</div>
  <p>
    <span id="again">
      <button type="button" id="again-button" aria-label="Weigh again" aria-describedby="zero" interestfor="zero">↻</button>
      <span id="zero" popover="hint" role="tooltip">Reads the scale once more</span>
    </span>
  </p>
  <button>Save</button>
</form>
```

With no script, the hint, the `details` and the popover work. The tooltip shows in Chromium only, which has [`interestfor`](https://developer.mozilla.org/en-US/docs/Web/API/HTMLButtonElement/interestForElement): it names what to show while the pointer or the focus rests on the button.

- **The hint** stays outside the `label`, so it [describes and does not name](./names-and-announcements.md#a-hint-describes-it-does-not-name). It enforces nothing: the server still checks the 4 kg.
- **The `details`** stands after the field's `<p>`, since a paragraph cannot hold it. Keep what the field needs [out of it](./names-and-announcements.md#a-hint-describes-it-does-not-name).
- **The popover's button** says [`type="button"`](./what-a-form-does.md#a-button-says-what-it-is), or it sends the form and opens nothing.
- **The style** puts the panels by their buttons. Without it they open in the middle of the window, perhaps over the field. Low in the window, a long popover opens upwards and can cover the field even so: put long words in the `details`.
- **The tooltip** adds to the button's name and never repeats it. `aria-describedby` hands its words to a screen reader, even while it is shut.

With a popover open, click back in the field and it closes. Go back by keyboard and it stays open until Escape. Come back with Shift+Tab, and the browser selects what you had typed, so the next letter replaces it.

## What a script adds

Only the tooltip wants one, where there is no `interestfor`. It shows it when the pointer or the focus reaches the button, hides it when either leaves, lets the pointer move onto the words, and closes it on Escape, as [WCAG asks](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html).

```html
<script>
if (!('interestForElement' in HTMLButtonElement.prototype)) {
  const box = document.getElementById('again'), tip = document.getElementById('zero')
  const show = () => tip.showPopover(), hide = () => tip.hidePopover()
  box.addEventListener('mouseenter', show)
  box.addEventListener('mouseleave', hide)
  box.addEventListener('focusin', show)
  box.addEventListener('focusout', hide)
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !tip.matches(':popover-open')) return
    event.preventDefault() // or the same Escape closes a dialog around it
    hide()
  })
}
</script>
```

In Firefox and WebKit a click on the button closes it too. For a second tooltip, repeat the markup, the style and the script with ids and an anchor name of its own.

The words lie inside the `span` with the button, and touch it, so the pointer crosses to them without leaving. In Playwright's WebKit, Tab passes over [buttons](./focus-and-keys.md#some-keys-are-the-browsers): Option+Tab reaches this one.

In a `dialog`, Chromium closes its tooltip and the dialog with one Escape. We expect some touch screens to show no tooltip at all, one more reason to put nothing needed in it. Keep it off a `disabled` button, which the keyboard does not reach.

## The mistake

A limit the person needs, behind a question mark:

```html wrong
<form action="/batches">
  <label>Fruit, in kilos <input name="weight"></label>
  <button interestfor="limit">?</button>
  <div id="limit" popover="hint">The pan takes 4 kg at most.</div>
</form>
```

In Firefox 155 and WebKit 26.6 the words never show, and in all three a press of “?” sends the form. Nothing ties the words to the field.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, at 1280 by 720, and one popover at 390 by 700. Descriptions in Chromium only |
| Not tried | A screen reader, a touch screen, an installed browser, a browser that cannot place a panel by its button |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/help-beside-a-field.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup: the [field](../../src/components/field.md), [disclosure](../../src/components/disclosure.md), [popover](../../src/components/popover.md) and [tooltip](../../src/components/tooltip.md), which is its own element with its own script.
