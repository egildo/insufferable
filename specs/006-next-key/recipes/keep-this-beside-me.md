# Keep this beside me, then put it away

“Let me see this batch while I go on looking through the list. I'll jot something down as I go. Then put it away.”

**The fact that decides: does the person need the page while they read or write in the panel?** If they do, nothing may lie over the page unasked. If they do not, let the panel cover it, and hold them there until they have finished.

| They say | They need the page | So |
| --- | --- | --- |
| “Show me this one while I filter the list” | all the while | an `aside` beside the list, and below it when the room runs out |
| “Keep my tools at hand all day” | all the while, with the width in their own hands | a pane of the [shell](../../../src/components/shell.md) |
| “Only the ripe ones. Done.” | no: they set it, leave, and then look | a modal `dialog`, which the kit draws as a [drawer](../../../src/components/drawer.md) |

**The near miss: put away, or thrown away.** Both may sit behind a button called Close. Hiding a panel keeps everything in it, so it owes no question. Closing a document, or filling the panel with the next record, may lose what was typed. Ask: does anything still hold the words, where the person can get back to them?

## The document

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quince batches</title>
<style>
  body { margin: 1rem; }
  .desk { display: grid; gap: 1rem; align-items: start; overflow-wrap: anywhere; }
  #panel { box-sizing: border-box; padding: 1rem; }
  #panel textarea { box-sizing: border-box; inline-size: 100%; }
  @media (width >= 48rem) {
    .desk { grid-template-columns: 1fr auto; }
    #panel { inline-size: 20rem; position: sticky; top: 1rem; max-block-size: calc(100vh - 2rem); overflow: auto; }
  }
</style>

<h1>Quince batches</h1>
<p data-js hidden><label>Find a batch <input id="find" type="search"></label></p>

<div class="desk">
  <ul id="list">
    <li data-weight="8 kg" data-store="Cellar, shelf 1"><a href="/batches/1">Batch 1, Vranja</a>, 3 October <button type="button" aria-label="Show batch 1" aria-controls="panel" aria-expanded="false" data-js hidden>Show</button></li>
    <li data-weight="15 kg" data-store="Cold store"><a href="/batches/2">Batch 2, Champion</a>, 4 October <button type="button" aria-label="Show batch 2" aria-controls="panel" aria-expanded="false" data-js hidden>Show</button></li>
    <li data-weight="22 kg" data-store="Cellar, shelf 2"><a href="/batches/3">Batch 3, Meech</a>, 5 October <button type="button" aria-label="Show batch 3" aria-controls="panel" aria-expanded="false" data-js hidden>Show</button></li>
  </ul>

  <aside id="panel" aria-labelledby="panel-title" hidden>
    <h2 id="panel-title" tabindex="-1">Batch</h2>
    <p><button type="button" id="close">Close</button></p>
    <dl>
      <dt>Weight</dt><dd id="weight"></dd>
      <dt>Kept in</dt><dd id="store"></dd>
    </dl>
    <p><label>Note <textarea id="note" rows="3"></textarea></label></p>
  </aside>
</div>

<script type="module">
  const [list, find, panel, title, note] =
    ['list', 'find', 'panel', 'panel-title', 'note'].map((id) => document.getElementById(id))
  const notes = new Map() // by the batch's address, so a row drawn again, or a second one, finds its note
  let opener, batch // the button last pressed, and the address of the batch on show

  // Can the person see that the panel is there? Ask what is drawn where its heading should be.
  const seen = () => {
    const { left, top, height } = title.getBoundingClientRect()
    return title.contains(document.elementFromPoint(left + 1, top + height / 2))
  }

  function show(button) {
    opener?.setAttribute('aria-expanded', 'false')
    opener = button
    const row = button.closest('li, tr'), link = row.querySelector('a')
    batch = link.href
    title.textContent = link.textContent
    document.getElementById('weight').textContent = row.dataset.weight
    document.getElementById('store').textContent = row.dataset.store
    note.value = notes.get(batch) ?? ''
    panel.hidden = false
    button.setAttribute('aria-expanded', 'true')
    // Beside the list, the person stays where they are. Out of sight below it, they are taken there.
    const place = seen() ? button : title // Safari does not focus a button that is clicked
    place.focus()
  }

  function putAway() {
    panel.hidden = true
    opener?.setAttribute('aria-expanded', 'false')
    const place = opener?.checkVisibility() ? opener : find // the row may be filtered away, or drawn again
    place.focus()
    place.scrollIntoView({ block: 'nearest' })
  }

  list.addEventListener('click', ({ target }) => {
    const button = target.closest('button[aria-controls="panel"]')
    if (button) button === opener && seen() ? putAway() : show(button)
  })
  document.getElementById('close').addEventListener('click', putAway)
  note.addEventListener('input', () => { notes.set(batch, note.value) })

  // The window crossed the break with the person inside: bring their field back into view.
  matchMedia('(width >= 48rem)').addEventListener('change', () => {
    if (panel.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: 'nearest' })
  })

  function filter() {
    for (const row of list.children) row.hidden = !row.querySelector('a').textContent.toLowerCase().includes(find.value.toLowerCase())
  }
  find.addEventListener('input', filter)

  for (const part of document.querySelectorAll('[data-js]')) part.hidden = false
</script>
</html>
```

- **Before the script**, each row is a link to the batch's own page. The buttons and the filter appear only when they work.
- **The rows are `li` here.** In a table, put `id="list"` on the `tbody`: the script takes a `tr` too.
- **The panel comes after the list**, so CSS alone sets it beside or below. The break is in `rem`, so a larger default text size stacks them sooner.
- **`.desk` holds all they need beside the panel.** If that is a whole form, put the form in it. But keep the filter out of any form, or Enter in it sends that form (observed).
- **An `aside` with a name** is a landmark, called after the batch on show. Escape does not close it, since it covers nothing.
- **The note is kept by the batch's address**, so the next batch cannot wipe it. It lives only as long as the page, and has no `name`, so no form sends it. Sending belongs to [I pressed it. Did it take?](./did-it-take.md)
- **A bar that stays at the top or bottom of your page** would hide the panel's heading. Take its height and a little more, 6rem for a bar of 5. Give that to the panel's `top` and to `scroll-padding-block` on `html`, and take it from the panel's `max-block-size`.

**When there is no room.** Below the list, a panel can open out of sight, and the press seems to do nothing. So the script takes the person to the heading if they cannot see it. The heading alone is enough to keep them on the row. Two lesser answers failed (observed). Scrolling to the panel leaves the focus on the row, and the next Tab goes to the next row. A panel above the list works from the third row, but from the twentieth it opens above the window.

**To look, or to write?** Beside the list the focus stays on the row, because they go on with the list. By keyboard, the note of batch 3 of 25 is then 46 presses of Tab away (observed). If people open the panel mostly to write, take them to its heading at every width: in `show`, let `place` always be `title`.

**Why not a dialog opened with `show()`?** It takes the focus from the list at every width. After a second row was pressed, its Close went back to the first, because the platform [remembers only the opening](https://html.spec.whatwg.org/multipage/interactive-elements.html#dom-dialog-show) (observed, read).

**When they do not need the page**, there is nothing to arrange. A row that is ripe says `data-ripe`:

```html
<style>
  :root:has(#ripe:checked) #list li:not([data-ripe]) { display: none; }
</style>
<p data-js hidden><button type="button" commandfor="filters" command="show-modal">Filters</button></p>
<dialog id="filters" class="drawer" aria-labelledby="filters-title">
  <header>
    <h2 id="filters-title">Filters</h2>
    <button type="button" class="plain" commandfor="filters" command="close">Close</button>
  </header>
  <label><input type="checkbox" id="ripe"> Only ripe batches</label>
</dialog>
```

This needs the kit's stylesheet. Escape and Close keep the choice, since it took effect when it was made. [Put me back where I was](./put-me-back.md) covers the return to the button, which Safari may need help with.

## In the shell

A pane of the shell keeps what it holds, and can be sized. The dock's button is the best way to close it: it stays put, and the focus is already on it. A Close inside the pane must send the focus there.

The dock is the kit's toolbar, and the toolbar is what opens and closes the pane. So the page needs the kit's stylesheet and three of its scripts: toolbar, splitter and shell. This is the rest of it, and [here it is](./keep-this-beside-me-shell.html) ready to open.

```html
<style>
  html, body { block-size: 100%; }
  body { margin: 0; max-inline-size: none; }
  .pane[popover] > .width { display: none; }
</style>

<insufferable-shell>
  <insufferable-toolbar class="dock" aria-orientation="vertical" aria-label="Panes">
    <button type="button" aria-expanded="true" aria-controls="batch">Batch</button>
  </insufferable-toolbar>

  <aside class="pane" id="batch" aria-labelledby="batch-title">
    <header>
      <h2 id="batch-title">Batch</h2>
      <button type="button" class="plain" data-closes="batch" aria-label="Close: Batch">Close</button>
    </header>
    <p class="width">
      <button type="button" data-by="-20" aria-label="Narrower: Batch">Narrower</button>
      <button type="button" data-by="20" aria-label="Wider: Batch">Wider</button>
    </p>
    <label>Name <input name="name" form="save" required value="Vranja"></label>
    <label>Note <textarea name="note" form="save"></textarea></label>
  </aside>
  <insufferable-splitter aria-controls="batch"></insufferable-splitter>

  <main class="pane" aria-labelledby="list-title">
    <header><h1 id="list-title">Quince batches</h1></header>
    <label>Find a batch <input type="search"></label>
    <ul>
      <li>Vranja, picked 3 October</li>
      <li>Champion, picked 4 October</li>
      <li>Meech, picked 5 October</li>
    </ul>
    <form id="save" action="/batches/1" method="post"><button>Save</button></form>
  </main>
</insufferable-shell>

<script type="module">
  const opener = (id) => document.querySelector(`button[aria-controls="${id}"][aria-expanded]`)

  document.addEventListener('click', ({ target }) => {
    // Close, inside the pane: press the dock's button, which may still be refused, then stand on it.
    const close = target.closest('[data-closes]')
    if (close) {
      const button = opener(close.dataset.closes)
      button.click()
      if (button.getAttribute('aria-expanded') === 'false') button.focus()
    }

    // Narrower and Wider: move the splitter, and say so as its own keyboard does.
    const step = target.closest('[data-by]')
    if (step) {
      const splitter = document.querySelector(`insufferable-splitter[aria-controls="${step.closest('.pane').id}"]`)
      const before = splitter.value
      splitter.value += Number(step.dataset.by)
      if (splitter.value !== before) for (const type of ['input', 'change']) splitter.dispatchEvent(new Event(type, { bubbles: true }))
    }
  })

  // The first field that stops Save is in a closed pane: open the pane, and the browser can show it.
  document.addEventListener('invalid', ({ target }) => {
    const first = [...target.form?.elements ?? [target]].find((field) => field.matches(':invalid:not(fieldset)'))
    const pane = target.closest('aside.pane')
    if (target === first && pane && !pane.checkVisibility()) opener(pane.id).click()
  }, true)
</script>
```

### Width without a drag

[WCAG](https://www.w3.org/TR/WCAG22/#dragging-movements) requires, at level AA, that what a drag does can also be done by a single pointer without dragging. [The keyboard alone does not count](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) (read). A click on the splitter moves nothing, and the kit draws no buttons for it. Without the page's own, the arrows and the drag are all there is (observed).

So the pane has two buttons. Each press is 58 px, and five go from the narrowest to the widest. I take it that useful steps are enough, since the criterion asks for no particular width (reasoned). Keep the buttons at the edge that stays still, the start in a pane on the left and the end in one on the right, or they slip from under the finger. Do not disable one at its limit: that drops the focus. A slider did worse, since its track grows with the pane (observed).

### From pane to pane

Give each pane a name, with `aria-labelledby` pointing at something that exists. A screen reader then goes from landmark to landmark, and the splitter takes the name too. On the shell's own page the document is six presses of Tab away, seven in Firefox. A skip link makes it three presses: Tab, Enter, Tab (observed). That saves little, so I would not add one there. Count again where the panes hold many controls.

A plain skip link also overwrites the address after the `#`, where tabularius and practical-pig keep their state (observed on copies of that code). This one leaves the address alone, and without the script it is still a link:

```html
<a id="skip" href="#document">Skip to the document</a>
<main class="pane" id="document" tabindex="-1" aria-labelledby="list-title">…</main>
<script type="module">
  document.getElementById('skip').addEventListener('click', (event) => {
    event.preventDefault()
    document.getElementById('document').focus()
  })
</script>
```

### The window narrows while someone types

The kit does this since the third wave of phase 3, as ruled on 27 December. Below 987 px the shell closed every side pane, so that none covered the document unasked. The [ruling](../../../decisions.md#the-narrow-shell) assumed that the person is in the document. If they were typing in the pane, their next letters went nowhere.

| The pane that holds the focus | Next letters | Cost |
| --- | --- | --- |
| closes, as it did | lost | they must notice, reopen it and find the field |
| **opens over the document at once** | kept | at 900 px it covers 322 of the document's 714 px, and shades the rest. One Escape uncovers it |
| the same, but only its button closes it | kept | it stays in the way until they find the button |
| stays in the row until they leave it | kept | at 600 px the document is 79 px wide. It moves when they press in it, so the first click can miss its button |

The second was built, with one addition. The platform sends Escape back to whatever had the focus at the opening. Here that is the field, which has just been hidden, so the shell must send the focus to the dock's button. Widening again leaves the person in the field. A pane opened by its button lost the field then, in Chromium and Firefox. If the focus is in the document, nothing changes. All of it was observed first on [an altered copy of the kit before](../probes/recipe-keep-this-beside-me-lead-shell.mjs), fifteen lines longer than its `shell.js`. One flaw is left: a pane opened by its button sends `change` on the half-written word when the window widens, in all three engines ([observed](../probes/recipe-keep-this-beside-me-specimen.mjs)).

**A separate repair, of one line.** In WebKit the shell sometimes stayed narrow after the window had widened, until the kit kept its states in a field. It remembers “narrow” in its custom states, and the WebKit we ran forgets such a set when nothing keeps it. Kept in a field, it forgot nothing ([observed](../probes/recipe-keep-this-beside-me-lead-states.mjs)). Installed Safari is unknown.

## Put away, or thrown away

| What Close does | The words | What is owed |
| --- | --- | --- |
| Hides the panel | kept, with caret and scroll. Firefox forgets undo | nothing at closing, but see below |
| Removes the panel | lost | write them to the document first, and ask only if some could not be written |
| Fills it with the next record | lost, unless kept for each record | keep them, as the note above. The caret and undo still go |
| Closes the browser tab | lost | [the browser's own question](https://html.spec.whatwg.org/multipage/browsing-the-web.html#steps-to-fire-beforeunload), and only after the person has used the page |

The BelType studio removes its pane exactly so, and practical-pig keeps each keystroke against its record (both read, not run). When to ask at all belongs to [Take it away, and let me have it back](./let-me-have-it-back.md).

**A hidden field is still in its form.** A filled one is sent. An empty required one stops Save, and the only word of it is a line in the console (observed). In the shell, the `invalid` listener above opens the pane of the first such field, and the browser puts the focus there. It must answer for the first only: in a narrow window, a second pane would close the one just opened. The first page has one panel. If a form holds it, and a field in it is `required`, this does the same:

```js
panel.addEventListener('invalid', () => {
  panel.hidden = false
  opener?.setAttribute('aria-expanded', 'true')
}, true)
```

## The proof

Observed in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless said.

| They do | What happens |
| --- | --- |
| Show batch 3 at 1200 px, by key or by click | the panel opens beside the list. The focus is on the button |
| The same at 390 px, with 25 rows | the focus goes to the panel's heading, in view |
| Filter, write a note, filter again | both keep their words |
| Narrow the window and widen it while typing | focus, word and caret stay, and the note is in view |
| Show another batch, then the first again | its note is there |
| Close | the focus is on the row last shown, in view. If the filter has hidden that row, on the filter |
| In the shell: type, narrow, Escape, Enter | the pane lies over the document, closes to its button, and opens with the note in it |
| In the shell: Close inside the pane, wide or narrow | the focus is on the dock's button. If the app refuses, the pane stays and so does the focus |
| In the shell: empty Name, close the pane, Save | the pane opens, with the focus on Name |

The probes: [this page's markup and the specimen](../probes/recipe-keep-this-beside-me-specimen.mjs), [the shell before phase 3 and as proposed](../probes/recipe-keep-this-beside-me-lead-shell.mjs), [three ways to build the panel](../probes/recipe-keep-this-beside-me-ways.mjs), [four ways to narrow](../probes/recipe-keep-this-beside-me-narrowing.mjs) and [the click that misses](../probes/recipe-keep-this-beside-me-narrowing-followup.mjs), both about the kit before, [width](../probes/recipe-keep-this-beside-me-width.mjs), [travel](../probes/recipe-keep-this-beside-me-travel.mjs), [what closing keeps](../probes/recipe-keep-this-beside-me-closing-keeps.mjs), [fields in a closed pane](../probes/recipe-keep-this-beside-me-closing-form.mjs). [The specimen](./keep-this-beside-me.html) is the first page on the kit's stylesheet, with 25 rows and the drawer. The shell's three rows hold on the kit, the refusal too, on a page made of the print above.

- **What should break it:** drawing the list again. The button the panel remembers has gone, so Close goes to the filter instead, and the new button says that the panel is shut. The note is safe. Find the row again by its address, as [Put me back where I was](./put-me-back.md) does.
- **What should not:** more facts in the panel, another button in a row, a batch listed twice, a table in place of the list, a very long name, a row hidden by a rule of CSS. All but the first were tried.

**Unknown.** What a screen reader says on Show, when the focus stays and only `aria-expanded` changes: try NVDA with Firefox, then VoiceOver with Safari. Whether a phone's keyboard covers the note, or the pane drawn as a sheet: that takes a phone. Writing with an input method while the window narrows was not tried.

## The view

Use an `aside` in the flow. Take the person to it only when it would open unseen, and hide it rather than remove it. The writer of the page pays with a short script. The person on a narrow screen pays with a journey down and back.

In the shell, keep open the pane that holds the focus. The kit pays fifteen lines. The person pays with a covered document and one Escape, even if they had only chosen something in the pane and gone on to read the document. If that turned out to be the common case, I would keep it open only for a field. If people on phones closed the sheet to read what they were writing about, I would try half the height.

Wider and Narrower stay in the page's markup until a second app writes them. Then they belong to the splitter.
