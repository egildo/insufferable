# Where the focus goes after something is removed

*I deleted it, and now my keys do nothing. Also searched as: focus lost after delete, focus management, return focus after closing a dialog.*

**Ask, just before the thing goes, whether the person was in it.** If so, move them somewhere close where another Enter does no harm.

Two facts decide: [a focus that loses its place falls to the page](./focus-and-keys.md#give-the-focus-a-next-place), and [a held Enter presses again and again](./focus-and-keys.md#a-held-key-is-many-presses).

## Which place

| What went | The place | The code |
| --- | --- | --- |
| A row or a chip they removed | The same button on the next one, else on the one before | [`take`](#what-a-script-adds) |
| The only one | The field that adds, else the list's heading | [`take`](#what-a-script-adds) |
| A row that leaves a line with its way back | The words of that line | [delete or undo](./delete-or-undo.md#the-html) |
| A question, answered either way | The button that asked. If its row then goes, as for a row | [Ask first](#ask-first) |
| A row somebody else removed, as the list is drawn again | The name of the row now in its place: they did not ask, so the next key must not act | [`redraw`](#a-list-drawn-again) |
| A message | The control it was about | [A message](#a-message) |
| Nothing: a button became unavailable | The same button, [with `aria-disabled`](./focus-and-keys.md#disabled-unavailable-or-absent) | |

A closing dialog [hands the focus back](https://html.spec.whatwg.org/multipage/interactive-elements.html#close-the-dialog) to whatever had it before, if that can still take it. For the rest your page names the place.

## The HTML

A list that asks nothing, since a label removed by mistake can be typed again. Where that is not so, ask first, or [offer it back](./delete-or-undo.md).

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Labels</title>
<h1 id="title" tabindex="-1">Labels</h1>
<form action="/labels" method="post">
  <label>New label <input id="label" name="add" required></label>
  <button>Add</button>
</form>
<form id="labels" action="/labels" method="post">
  <ul aria-labelledby="title">
    <li><span tabindex="-1">for jelly</span> <button name="remove" value="for jelly" aria-label="Remove for jelly">×</button></li>
    <li><span tabindex="-1">windfall</span> <button name="remove" value="windfall" aria-label="Remove windfall">×</button></li>
    <li><span tabindex="-1">ripe</span> <button name="remove" value="ripe" aria-label="Remove ripe">×</button></li>
  </ul>
</form>
<p id="said" role="status"></p>
```

With no script each × sends the form, and the server answers with the list.

## What a script adds

The row goes without loading the page, once the server agrees.

```html
<script>
{
  const [list, field, said, title] = ['labels', 'label', 'said', 'title'].map((id) => document.getElementById(id))

  // Tries the places in turn. One that is hidden, disabled or gone does not take the focus.
  const land = (...places) => places.some((place) => {
    place?.focus()
    return place && place === document.activeElement
  })

  const take = (item, ...last) => {
    const inside = item.contains(document.activeElement) // ask before it goes
    const all = [...item.parentElement.querySelectorAll('[name=remove]')]
    const at = all.indexOf(item.querySelector('[name=remove]'))
    item.remove()
    if (inside) land(...all.slice(at + 1), ...all.slice(0, at).reverse(), ...last)
  }

  const find = (value) => list.querySelector(`[value="${CSS.escape(value)}"]`)
  const going = new Set() // sent, and not yet answered
  async function remove(value) {
    if (going.has(value)) return
    going.add(value)
    const done = await fetch(list.action, { method: 'POST', headers: { accept: 'application/json' }, body: new URLSearchParams({ remove: value }), signal: AbortSignal.timeout(10_000) })
      .then((answer) => answer.status === 204, () => false)
    going.delete(value)
    if (done && find(value)) take(find(value).closest('li'), field, title) // found again: the list may be new
    said.textContent = done ? `Removed ${value}.` : `${value} is still listed. The server did not confirm.`
  }

  list.addEventListener('submit', (event) => {
    event.preventDefault()
    event.submitter.focus() // Safari does not focus a clicked button
    remove(event.submitter.value)
  })

  // A held Enter would go on to the next button, and empty the list.
  addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter' && event.target.matches('button, input')) event.preventDefault()
  })
}
</script>
```

- **A person who has moved on is left alone.** If they are typing a new label when the answer comes, the focus stays in the field.
- **Until the server agrees, nothing moves**, and a second press does nothing.

### Ask first

Put the dialog in the page, and these lines in place of the listener for `submit`. The dialog opens on Cancel, so a second Enter removes nothing.

```html
<dialog id="ask" role="alertdialog" aria-labelledby="ask-title">
  <h2 id="ask-title">Remove?</h2>
  <form method="dialog"><button value="cancel" autofocus>Cancel</button> <button value="remove">Remove</button></form>
</dialog>
```

```js
const ask = document.getElementById('ask')
let asked
list.addEventListener('submit', (event) => {
  event.preventDefault()
  asked = event.submitter.value
  document.getElementById('ask-title').textContent = `Remove ${asked}?`
  event.submitter.focus()
  ask.showModal()
})
ask.addEventListener('submit', (event) => { if (event.submitter.value === 'remove') remove(asked) })
ask.addEventListener('close', () => land(find(asked), title)) // its button may be new, or gone
```

### A list drawn again

When the server sends new `li`s, as after somebody else's change, this goes beside `take`. It finds the person's row by its value, not by its place.

```js
function redraw(items) {
  const ul = list.querySelector('ul'), from = document.activeElement
  const row = ul.contains(from) ? from.closest('li') : null // a row of this list, or none
  const at = [...ul.children].indexOf(row), value = row?.querySelector('[name=remove]').value
  ul.innerHTML = items
  if (at < 0) return // the person was elsewhere
  const names = [...ul.querySelectorAll('span')]
  land(find(value)?.closest('li').querySelector(from.localName), ...names.slice(at), ...names.slice(0, at).reverse(), field, title)
}
```

### A message

```html
<button type="button" id="print">Print</button>
<div id="note">The printer has no paper. <button type="button">Close</button></div>
<script>
document.querySelector('#note button').addEventListener('click', () => {
  const note = document.getElementById('note')
  if (note.contains(document.activeElement)) document.getElementById('print').focus()
  note.remove()
})
// Without this, Enter held on Close goes on to press Print.
addEventListener('keydown', (event) => { if (event.repeat && event.key === 'Enter') event.preventDefault() })
</script>
```

## What the server does

| What arrives | It answers |
| --- | --- |
| The script asks to remove (`accept: application/json`), and it is done, or was already | `204` |
| It is refused, or the person is signed out | Anything else. The row stays |
| A plain form, done or already done | `303` to the list, with `autofocus` on the name now in that place, else on the field |

## The mistake

```html wrong
<ul>
  <li>for jelly <button type="button">×</button></li>
  <li>windfall <button type="button">×</button></li>
  <li>ripe <button type="button">×</button></li>
</ul>
<script>
document.querySelector('ul').addEventListener('click', (event) => {
  const item = event.target.closest('button')?.closest('li')
  if (!item) return
  item.remove()
  document.querySelector('ul button')?.focus()
})
</script>
```

Remove the last label and the focus jumps to the top of the list. Hold Enter and the list empties. Remove the only one and the focus is on the page.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, with a server made for the check, and no stylesheet, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS. A held key was the tool's repeat of it |
| Not tried | A screen reader, an installed browser, a phone, a real held key, a row moved and not rewritten. What your server answers is advice |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/focus-after-removal.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [dialog](../../src/components/dialog.md) draws the question as written. For rows of a table, see the [table](../../src/components/table.md).
