# Radio buttons, select, checkbox or switch

*Which control asks this? Also searched as: dropdown or radio, toggle or checkbox.*

**Where the answers must be read to choose, show them all: radio buttons to take one, checkboxes to take several. For a word the person already knows, a `select` saves room.** A switch is only for what acts at once.

## Which control

| The person | The control |
| --- | --- |
| Reads the answers, takes one | [Radio buttons](#the-html) |
| Knows the word, takes one | [A `select`](#the-html) |
| Takes one, with the list in view | [A `select` with `size`](#the-html) |
| Reads the answers, takes several | [A checkbox each](#the-html) |
| Knows the words, takes several of very many | [A `textarea`](#the-html), one to a line |
| Says yes or no, sent on Save | [One checkbox](#the-html) |
| Turns something on or off, now | [A switch](#what-a-script-adds), outside a form |
| Presses a command that stays down, like Bold | [A button with `aria-pressed`](#a-command-that-stays-down) |

A radio group cannot be emptied again. If “neither” is an answer, give it a button. To suggest words and still take a new one, see [suggestions](./suggestions.md). When one answer decides what the next offers, see [one answer changes the next](./one-answer-changes-the-next.md). Tabs and joined buttons that only change the view are [another question](./link-tab-or-radio.md).

## The HTML

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cook a batch</title>
<h1>Cook a batch</h1>
<form method="post" action="/batches">
  <fieldset>
    <legend>How will you cook it?</legend>
    <p><label><input type="radio" name="cook" value="bake" required aria-describedby="bake-why"> Bake</label>
      <small id="bake-why">Two hours, unattended. Holds its shape.</small></p>
    <p><label><input type="radio" name="cook" value="stew" aria-describedby="stew-why"> Stew</label>
      <small id="stew-why">Forty minutes, stirred. Turns soft.</small></p>
  </fieldset>

  <p><label>Variety <select name="variety" required>
    <option value="">Choose a variety</option>
    <option>Champion</option>
    <option>Vranja</option>
    <option>Bramley</option>
  </select></label></p>

  <p><label>Shelf<br>
    <select name="shelf" size="3">
      <option>Top</option>
      <option>Middle</option>
      <option>Cellar</option>
    </select></label></p>

  <fieldset>
    <legend>What goes in?</legend>
    <label><input type="checkbox" name="add" value="sugar" checked> Sugar</label>
    <label><input type="checkbox" name="add" value="lemon"> Lemon</label>
    <label><input type="checkbox" name="add" value="clove"> Clove</label>
  </fieldset>

  <p><label>Trees picked, one to a line<br>
    <textarea name="trees" rows="3"></textarea></label></p>

  <p><label><input type="checkbox" name="remind" value="yes"> Remind me to turn them</label></p>
  <button>Save</button>
</form>
```

It works with no script and no stylesheet. The words that decide stay in sight, beside each radio button. The first option of Variety is empty, so that `required` can refuse it. Without it, a `select` answers for the person: it sends the first option.

## What a script adds

The form needs none. A switch, which is a checkbox with [`role="switch"`](https://www.w3.org/TR/html-aria/#el-input-checkbox), does: it acts at once, is not sent, and has no Save button. Where your page cannot have a script, use a checkbox and a Save button.

```html
<p id="units" hidden><label><input type="checkbox" role="switch" id="pounds" autocomplete="off"> Weigh in pounds</label></p>
<p>Fruit: <span id="weight">5 kg</span></p>
<script>
{
  const pounds = document.getElementById('pounds')
  pounds.addEventListener('change', () => { document.getElementById('weight').textContent = pounds.checked ? '11 lb' : '5 kg' })
  document.getElementById('units').hidden = false
}
</script>
```

The switch starts hidden, because without the script it would do nothing. After Back, a browser may put the tick back and leave the weight as it was; `autocomplete="off"` stops that. If your server must agree to the change, use a checkbox and a Save button too: a refused switch would have to go back by itself, and two quick presses can arrive in the wrong order.

### A switch drawn as one

With no stylesheet a switch looks exactly like a checkbox. Safari's own [`switch` attribute](https://webkit.org/blog/15054/an-html-switch-control/) draws one in WebKit, and not in Chromium or Firefox. These lines draw one in all three:

```css
[role=switch] {
  --thumb: currentcolor;
  appearance: none;
  inline-size: 2.25em;
  block-size: 1.25em;
  margin: 0;
  vertical-align: middle;
  border: 1px solid;
  border-radius: 1em;
  background: radial-gradient(circle closest-side, var(--thumb) 70%, #0000 75%) left / 1.15em 100% no-repeat;
}
[role=switch]:checked { --thumb: Canvas; background-color: CanvasText; background-position: right }
[role=switch]:disabled { opacity: .5 }
[role=switch]:dir(rtl) { scale: -1 1 }
@media (forced-colors: active), print { [role=switch] { all: revert !important } }
```

The thumb moves, so colour is not the only mark. In forced colours, such as a Windows contrast theme, and on paper, where browsers leave backgrounds out, it goes back to a checkbox.

### A command that stays down

```html
<button type="button" id="bold" aria-pressed="false">Bold</button> <span id="jar">Quince, October</span>
<script>
document.getElementById('bold').addEventListener('click', (event) => {
  const on = event.currentTarget.getAttribute('aria-pressed') !== 'true'
  event.currentTarget.setAttribute('aria-pressed', on)
  document.getElementById('jar').style.fontWeight = on ? 'bold' : ''
})
</script>
```

The name stays “Bold” in both states. With no stylesheet a pressed button looks like any other, so draw it: `[aria-pressed=true] { border-style: inset; font-weight: bold }`. The `type="button"` keeps it from [sending a form](./what-a-form-does.md#a-button-says-what-it-is).

## What the server does

Know what you asked, because an empty answer is often not sent at all.

| The control, left empty | What arrives |
| --- | --- |
| Radio buttons, none chosen | Nothing, not even the name |
| `select` on its empty option | `variety=` |
| `select` with `size`, nothing chosen | Nothing |
| Checkboxes, none ticked | Nothing |
| One checkbox, not ticked | Nothing. Ticked, its `value`, or `on` if it has none |
| `textarea` | `trees=` |
| A switch, or a button with no `name` | Nothing, ever |

So read every answer by name, treat a missing one as empty, and take only values you offered. If you save only what arrives, unticking every box changes nothing.

```js
const read = (body) => {
  const sent = new URLSearchParams(body)
  const one = (name, offered) => offered.includes(sent.get(name)) ? sent.get(name) : ''
  return {
    cook: one('cook', ['bake', 'stew']),
    variety: one('variety', ['Champion', 'Vranja', 'Bramley']),
    shelf: one('shelf', ['Top', 'Middle', 'Cellar']),
    add: sent.getAll('add').filter((word) => ['sugar', 'lemon', 'clove'].includes(word)),
    trees: (sent.get('trees') ?? '').split('\n').map((tree) => tree.trim()).filter(Boolean),
    remind: sent.has('remind'),
  }
}
```

The browser refuses an empty `cook` or `variety`, but the server [checks everything again](./what-a-form-does.md#the-server-checks-everything-again).

## The mistake

`select multiple` looks like a column of checkboxes.

```html wrong
<label>What goes in?
  <select name="add" multiple>
    <option selected>sugar</option>
    <option selected>lemon</option>
    <option>clove</option>
  </select>
</label>
```

One press of the down arrow, and the two chosen words are replaced by one. A plain click on Clove leaves Clove alone on the list. Use a checkbox each, in a box that scrolls if they are many.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS. Forced colours imitated in Chromium and Firefox, paper with a PDF from Chromium |
| Not tried | A screen reader, an installed browser, a phone, a real contrast theme, a long list in a `textarea` |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/radio-select-checkbox-or-switch.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup: [checkbox, radio and switch](../../src/components/choice.md) draws them, switch included, and the [listbox](../../src/components/listbox.md) draws a `select` with a `size`.
