# Sidebar, drawer or dialog

*Beside the page, or over it? Also searched as: side panel, slide-over, off-canvas, detail panel, non-modal dialog.*

**Does the person need the page while they use the panel? If so, put it in an `aside`, beside the page or below it. If not, use a modal `dialog`, which may be drawn at an edge.**

## Which panel

A drawer is a dialog drawn at an edge. Modal means that the page behind is out of reach until the dialog closes.

| They say | They need the page | Write |
| --- | --- | --- |
| “Show me this batch while I go down the list” | all the while | [an `aside`](#beside-the-page) |
| “Let me set this, then show me” | no | [a modal dialog at an edge](#over-the-page) |
| “Delete it. Sure?” | no | [the same dialog](#over-the-page), left in the middle: no `class` |
| “I will send this one to a colleague” | it is a page of its own | [a link](./link-tab-or-radio.md) |

Filters that stand beside a list and fold away on a phone are [another page](./filters-beside-a-list.md).

## The HTML

### Beside the page

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quince batches</title>
<style>
  .desk { display: grid; gap: 1rem; align-items: start }
  @media (width >= 48rem) {
    .desk { grid-template-columns: 1fr auto }
    #panel { inline-size: 20rem; position: sticky; top: 1rem; max-block-size: calc(100vh - 2rem); overflow: auto }
  }
</style>
<h1>Quince batches</h1>
<div class="desk">
  <ul>
    <li data-weight="8 kg"><a href="/batches/1">Batch 1, Vranja</a> <button type="button" aria-label="Show batch 1" aria-controls="panel" aria-expanded="false" hidden>Show</button></li>
    <li data-weight="15 kg"><a href="/batches/2">Batch 2, Champion</a> <button type="button" aria-label="Show batch 2" aria-controls="panel" aria-expanded="false" hidden>Show</button></li>
  </ul>
  <aside id="panel" aria-labelledby="panel-title" hidden>
    <h2 id="panel-title" tabindex="-1">Batch</h2>
    <button type="button" id="close">Close</button>
    <p>Weight: <span id="weight"></span></p>
    <p><label>Note <textarea id="note" rows="3"></textarea></label></p>
  </aside>
</div>
```

With no script, each row is a link to the batch's own page. The buttons and the panel stay hidden. The panel comes after the list, so CSS alone sets it beside or below. An `aside` with a name is a landmark, which a screen reader can jump to.

### Over the page

This is a piece of a page.

```html
<style>
  dialog.edge { box-sizing: border-box; margin: 0; inset-block: 0; inset-inline: auto 0; block-size: 100%; max-block-size: 100%; inline-size: 20rem; max-inline-size: 100% }
  :root:has(#ripe:checked) #batches li:not([data-ripe]) { display: none }
</style>
<button type="button" commandfor="filters" command="show-modal">Filters</button>
<ul id="batches">
  <li data-ripe>Batch 1, Vranja</li>
  <li>Batch 2, Champion</li>
</ul>
<dialog id="filters" class="edge" aria-labelledby="filters-title">
  <h2 id="filters-title">Filters</h2>
  <button type="button" commandfor="filters" command="close">Close</button>
  <p><label><input type="checkbox" id="ripe"> Only ripe batches</label></p>
</dialog>
```

It opens and closes with no script in a browser that knows `commandfor` ([which do](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API#browser_compatibility)). In an older one, we expect the button to do nothing. The first rule pins the dialog to the end of the line, the right in English. The second hides the rows as the box is ticked, and Close or Escape keeps the choice.

### Where the focus goes

| | The `aside` | The modal dialog |
| --- | --- | --- |
| It opens | Stays on the row's button, or goes to the panel's heading if that is out of sight | Goes into the dialog: its first control, or the one with `autofocus` |
| Tab | Goes on through the page | Does not reach the page behind |
| Escape | Does nothing | Closes it |
| It closes | Your script puts it back on the row's button | The browser puts it back on the button that opened it. [Safari, after a click, needs a line](#what-a-script-adds) |

## What a script adds

The dialog needs a line for Safari, which [does not focus a clicked button](./focus-and-keys.md#safari-does-not-focus-a-clicked-button). Without it, focus falls to the page when the dialog closes.

```html
<script>
for (const button of document.querySelectorAll('[command=show-modal]')) button.addEventListener('click', () => button.focus())
</script>
```

The `aside` needs a script to open.

```html
<script type="module">
  const [panel, title, note] = ['panel', 'panel-title', 'note'].map((id) => document.getElementById(id))
  const notes = new Map() // by the batch's address
  let opener, batch

  function show(button) {
    opener?.setAttribute('aria-expanded', 'false')
    opener = button
    const row = button.closest('li'), link = row.querySelector('a')
    batch = link.href
    title.textContent = link.textContent
    document.getElementById('weight').textContent = row.dataset.weight
    note.value = notes.get(batch) ?? ''
    panel.hidden = false
    button.setAttribute('aria-expanded', 'true')
    const { top, bottom } = title.getBoundingClientRect()
    const place = top >= 0 && bottom <= innerHeight ? button : title // Safari does not focus a clicked button
    place.focus()
  }

  function putAway() {
    panel.hidden = true
    opener.setAttribute('aria-expanded', 'false')
    opener.focus()
  }

  for (const button of document.querySelectorAll('[aria-controls=panel]')) {
    button.hidden = false
    button.addEventListener('click', () => button.getAttribute('aria-expanded') === 'true' ? putAway() : show(button))
  }
  document.getElementById('close').addEventListener('click', putAway)
  note.addEventListener('input', () => notes.set(batch, note.value))
</script>
```

- **Out of sight.** On a narrow screen the panel is below the list, and a press could seem to do nothing. Taking the focus to the heading brings it into view.
- **Put away, not thrown away.** Hiding the panel keeps what is in it. Filling it with the next batch would not, so each note is kept by its batch's address. A reload still forgets the notes.

## What the server does

| Asked for | Answer |
| --- | --- |
| `/batches` | The page with the list |
| `/batches/1` | A whole page for the batch, with the same facts as the panel |

The note is not sent anywhere. To save it, put it in a form of its own, and see [sent twice](./sent-twice.md).

## The mistake

A dialog opened with `show()`, which is not modal, used as a side panel.

```html wrong
<ul>
  <li>Batch 1 <button type="button" aria-label="Show batch 1">Show</button></li>
  <li>Batch 2 <button type="button" aria-label="Show batch 2">Show</button></li>
</ul>
<dialog aria-label="Batch">
  <p></p>
  <button type="button">Close</button>
</dialog>
<script>
  const panel = document.querySelector('dialog')
  for (const button of document.querySelectorAll('li button')) button.addEventListener('click', () => {
    button.focus()
    panel.querySelector('p').textContent = button.ariaLabel
    panel.show()
  })
  panel.querySelector('button').addEventListener('click', () => panel.close())
</script>
```

It takes the focus from the list, at every width. Escape does not close it. After the second row, Close goes back to the first: the browser [remembers only the opening](https://html.spec.whatwg.org/multipage/interactive-elements.html#dom-dialog-show).

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, at widths of 1200 and 390 px |
| Not tried | A screen reader, an installed browser, a phone and its keyboard |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/sidebar-drawer-or-dialog.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [drawer](../../src/components/drawer.md) draws the second sample with `class="drawer"` in place of the first style. The [dialog](../../src/components/dialog.md) draws the one in the middle.
