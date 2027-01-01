# Focus and keys

*Where did my place go? Also searched as: focus lost after delete, disabled button focus, key repeat, keyboard shortcuts.*

**When what has the focus goes away or is switched off, say where the focus goes next.** The focus is the element that the keys act on. Lost, it falls to the page, and the next Enter does nothing.

## Give the focus a next place

**Before you remove, hide or disable what has the focus, move the focus.** For a list, the same control in the next item is a good place, else the one before. With none left, take something that stays, such as the heading. A heading needs `tabindex="-1"` to take the focus.

```html
<h2 id="batches" tabindex="-1">Batches</h2>
<ul>
  <li>Quince <button type="button" aria-label="Remove Quince">Remove</button></li>
  <li>Medlar <button type="button" aria-label="Remove Medlar">Remove</button></li>
</ul>
<script>
document.querySelector('ul').addEventListener('click', (event) => {
  const button = event.target.closest('button')
  if (!button) return
  const item = button.closest('li')
  const next = item.nextElementSibling ?? item.previousElementSibling
  const place = next?.querySelector('button') ?? document.getElementById('batches')
  place.focus()
  item.remove()
})
</script>
```

Without the two lines about `place`, the focus falls to the page.

## Disabled, unavailable or absent

**Ask whether the person would look for it.**

| You write | When | Tab reaches it | A press |
| --- | --- | --- | --- |
| Nothing: leave it out | They would not look for it | no | |
| `aria-disabled="true"`, and the reason in view | They would, and should learn why not | yes | Still arrives. Your script refuses it |
| `disabled` | It can do nothing now, and needs no explaining | no | Does nothing |

```html
<button type="button" id="print" aria-disabled="true" aria-describedby="why">Print labels</button>
<small id="why">No jars yet.</small>
<script>
document.getElementById('print').addEventListener('click', (event) => {
  if (event.currentTarget.getAttribute('aria-disabled') === 'true') return
  window.print()
})
</script>
```

A link is still followed with `aria-disabled`, so take its `href` away. A button may switch off while it has the focus, at a limit say. With `aria-disabled` the focus stays on it. With `disabled` the focus is lost.

## A held key is many presses

**A held Enter presses a button again and again.** The keyboard repeats the key, and `event.repeat` is true on each repeat. Space presses once, when it is let go.

In the list above, where the focus moves to the next button, a held Enter empties the list. One press, one removal:

```html
<script>
addEventListener('keydown', (event) => {
  if (event.repeat && event.key === 'Enter' && event.target.closest('button')) event.preventDefault()
})
</script>
```

## Safari does not focus a clicked button

**After a click, Safari leaves the button without the focus, [by design](https://bugs.webkit.org/show_bug.cgi?id=22261).** So a dialog that the click opens has nowhere to return to. Focus the button yourself, first:

```html
<button type="button" id="edit">Edit Quince</button>
<dialog id="editor"><button type="button" commandfor="editor" command="close" autofocus>Close</button></dialog>
<script>
const edit = document.getElementById('edit')
edit.addEventListener('click', () => {
  edit.focus()
  document.getElementById('editor').showModal()
})
</script>
```

## Some keys are the browser's

**Leave alone every key held with Ctrl, ⌘ or Alt.** The browser and assistive technology [have their own](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#keyboardshortcuts). A single letter of yours should work [only while its part of the page has the focus](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html), or be possible to turn off or change.

```html
<ul id="shelf">
  <li tabindex="0">Quince</li>
</ul>
<p id="said" role="status"></p>
<script>
document.getElementById('shelf').addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
  if (event.key.toLowerCase() !== 'p') return
  event.preventDefault()
  document.getElementById('said').textContent = `Printing the label: ${event.target.textContent}`
})
</script>
```

Tab can be the browser's to decide too: in Playwright's WebKit 26.6 it passes over buttons and links unless Option is held.

## Words that arrive must not move the button

**Words that appear between the press and the release push the button from under the pointer, and the click can be lost.** Here the words come as the person leaves the field, which the press itself does:

```html wrong
<label>Jars <input id="jars" inputmode="numeric"></label>
<div id="why"></div>
<button type="button" id="add">Add</button>
<script>
document.getElementById('jars').addEventListener('change', (event) => {
  document.getElementById('why').textContent = event.target.value > 99 ? 'At most 99 jars.' : ''
})
</script>
```

Keep a line free for them, with `<div id="why" style="min-block-size: 1lh"></div>`, and the button stays. Words that wrap to a second line move it again. Words put after the button move nothing above them.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The samples in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with no stylesheet. A held key was the tool's repeat of it |
| Not tried | An installed Safari, Chrome or Firefox, a real held key, a touch screen, a screen reader |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/focus-and-keys.mjs), and [how](./how-it-was-tried.md) |
