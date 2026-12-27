# What else can I do with this?

“This is Ada's order. Can I copy it? Can I delete it?” The button shows one word, Actions, and hides the rest. **What it hides decides the keyboard**, and the person learns which one by pressing a key.

| Behind the button | Write | What the keyboard is promised |
| --- | --- | --- |
| Places to go | A list of links in a `popover` or a `details` | Tab, from link to link. Nothing takes the focus |
| Something to read | `details` | The same. It is part of the page |
| Things to do to this one | A menu | One Tab stop. The arrows walk, and a choice ends it |

First ask whether anything should be hidden. Two commands fit in the row as two buttons, and need no promise.

**The near misses.**

- **Links in a menu's clothes.** A site's list of pages is often called a menu. The Authoring Practices show links [as menu items](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/examples/menu-button-links/), and also show site navigation [without the menu role](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/#aboutthisexample), because it does not offer what the role leads people to expect (read). No rule forbids the first. In the kit's menu, though, the arrows do nothing on links, and Chromium's tree no longer gives their addresses ([observed](../probes/recipe-what-else-what-the-button-promises.mjs)).
- **A menu only at the pointer.** It looks like the menu of the button. Nobody can see that it is there, and Safari on the iPhone [never sends the event](https://developer.mozilla.org/en-US/docs/Web/API/Element/contextmenu_event#browser_compatibility) it depends on (read).

## The document

Links and passages need no kit. The script closes the popover when the person has gone elsewhere, and gives Escape a place to return to in Safari's engine.

```html
<p><button type="button" commandfor="pages" command="toggle-popover">Kitchen pages</button></p>
<div id="pages" popover>
  <nav aria-label="Kitchen pages">
    <ul>
      <li><a href="/batches">Cook a batch</a></li>
      <li><a href="/visits">Choose a day</a></li>
      <li><a href="#storing">How to store them</a></li>
    </ul>
  </nav>
</div>

<details>
  <summary>Why are they so hard?</summary>
  <p>A quince is picked firm, and cooked slowly until it turns soft and pink.</p>
</details>

<script type="module">
  const pages = document.getElementById('pages')
  pages.addEventListener('beforetoggle', (event) => { if (event.newState === 'open') event.source?.focus() }) // Safari's engine does not focus a pressed button
  pages.addEventListener('click', (event) => { if (event.target.closest('a')) pages.hidePopover() })
  document.addEventListener('focusin', (event) => { if (!event.target.closest('#pages, [commandfor="pages"]')) pages.hidePopover() })
</script>
```

Use `details` where the list may push the page down, and a `popover` where it must lie over it.

The commands need the kit's stylesheet and its [menu](../../../src/components/menu.md). Each row has a menu of its own, beside its button. The second button under Printing makes a split button: two buttons, each with a name. Keep three things when you copy this.

- **`type="button"`.** Rows with fields usually stand in a form. There, a button without a `type` sends the form, and one that also has `commandfor` [does nothing](./README.md#a-button-says-what-it-is) (observed). The dialogs stand outside, since each holds a form of its own.
- **An `id` made from the record's key**, not from a name two people may share. A button opens the first menu with its `id`, so a row copied whole acts on the original.
- **`data-order` on the row.** The scripts look for that and not for a table, so a list will do.

```html
<link rel="stylesheet" href="/node_modules/insufferable/dist/insufferable.css">
<script type="module" src="/node_modules/insufferable/dist/components/menu.js"></script>

<h2 id="orders">This week's orders</h2>
<p id="said" role="status"></p>
<table aria-labelledby="orders">
  <thead><tr><th scope="col">Name</th><th scope="col">Fruit</th><th scope="col">Actions</th></tr></thead>
  <tbody>
    <tr data-order="Ada">
      <th scope="row">Ada</th><td>2 kg</td>
      <td>
        <button type="button" commandfor="m-ada" command="toggle-popover" aria-label="Actions for Ada's order">Actions</button>
        <insufferable-menu id="m-ada" popover>
          <button type="button" data-does="Duplicate">Duplicate</button>
          <button type="button" data-does="Mark as paid">Mark as paid <kbd>P</kbd></button>
          <button type="button" data-does="Send a reminder" aria-disabled="true">Send a reminder <small>(no address)</small></button>
          <hr>
          <button type="button" data-does="Delete" commandfor="ask" command="show-modal">Delete</button>
        </insufferable-menu>
      </td>
    </tr>
    <tr data-order="Bruno">
      <th scope="row">Bruno</th><td>5 kg</td>
      <td>
        <button type="button" commandfor="m-bruno" command="toggle-popover" aria-label="Actions for Bruno's order">Actions</button>
        <insufferable-menu id="m-bruno" popover>
          <button type="button" data-does="Duplicate">Duplicate</button>
          <button type="button" data-does="Mark as paid">Mark as paid <kbd>P</kbd></button>
          <button type="button" data-does="Send a reminder">Send a reminder</button>
          <hr>
          <button type="button" data-does="Delete" commandfor="ask" command="show-modal">Delete</button>
        </insufferable-menu>
      </td>
    </tr>
  </tbody>
</table>

<dialog id="ask" class="small" role="alertdialog" aria-labelledby="ask-title" aria-describedby="ask-what">
  <h2 id="ask-title">Delete this order?</h2>
  <p id="ask-what">It goes from this list for everybody. No copy is kept.</p>
  <form method="dialog">
    <footer>
      <button value="cancel" class="plain" autofocus>Keep it</button>
      <button value="delete" class="solid">Delete</button>
    </footer>
  </form>
</dialog>

<h2>Printing</h2>
<p>
  <button type="button" data-does="Print">Print</button>
  <button type="button" commandfor="ways" command="toggle-popover" aria-label="More ways to print">▾</button>
</p>
<insufferable-menu id="ways" popover>
  <button type="button" data-does="Print to PDF">Print to PDF</button>
  <button type="button" data-does="Print packing slips">Print packing slips</button>
</insufferable-menu>

<h2 id="storing">Storing</h2>
<p>Keep them apart, on a shelf in a cool room.</p>

<script type="module">
  let asked
  const ask = document.getElementById('ask')
  const say = (text) => { document.getElementById('said').textContent = text }

  // Put the app's own work where this one only says what it would do.
  document.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-does]')
    if (!button) return
    const order = button.closest('[data-order]')?.dataset.order
    if (button.dataset.does === 'Delete') {
      asked = order
      document.getElementById('ask-title').textContent = `Delete ${order}'s order?`
    } else say(`${button.dataset.does}: ${order ? `${order}'s order` : 'the whole list'}.`)
  })
  ask.addEventListener('close', () => {
    if (ask.returnValue === 'delete') say(`Delete: ${asked}'s order.`)
    ask.returnValue = ''
  })

  // P is heard only from a button that opens a menu, and from inside that menu.
  document.addEventListener('keydown', (event) => {
    if (!/^p$/i.test(event.key) || event.ctrlKey || event.metaKey || event.altKey || event.repeat) return
    const menu = event.target.closest('insufferable-menu') ?? document.getElementById(event.target.getAttribute('commandfor'))
    const item = menu?.querySelector('[data-does="Mark as paid"]')
    if (!item) return
    event.preventDefault()
    item.click()
  })

  // Until the menu does these itself.
  addEventListener('beforetoggle', (event) => {
    if (event.newState !== 'open' || !event.target.matches('insufferable-menu, dialog')) return
    if (event.target.matches('insufferable-menu')) event.target.removeAttribute('style') // where the pointer put it last time
    event.source?.focus() // WebKit does not focus a pressed button, and would have nowhere to return to
  }, true)
  addEventListener('click', (event) => {
    const item = event.target.closest('insufferable-menu > button')
    if (item?.ariaDisabled === 'true') {
      event.preventDefault()
      event.stopPropagation()
    } else item?.parentElement.hidePopover() // before the item acts: a dialog then remembers the menu's button
  }, true)
</script>
```

**Delete asks** because here nobody keeps the order, and the question says so. If the server can hold it, ask nothing: delete at once, and offer it back, as in [Take it away, and let me have it back](./let-me-have-it-back.md). When the row goes, its button goes too: see [Put me back where I was](./put-me-back.md).

**An item that is not available** has two honest forms. If the person would look for it, write `aria-disabled="true"` and the reason beside its words. If not, leave it out. Keep the reason to two or three words. The kit's items do not wrap, and a sentence ran out of a window of 390 px, until the page added `insufferable-menu > button { white-space: normal }` (observed). The kit draws the reason as faintly as the item, about 2.6 to 1 in light, which is too little for words somebody needs. I would not write `disabled` in a menu. A press on such an item dropped the focus to the page while the menu stayed open, and the arrows were dead (observed).

**One menu for all the rows** is shorter to write, and today it is wrong. Opened from Bruno's row, it takes the name of the first row's button, and Chromium's tree reports every row's button as expanded ([observed](../probes/recipe-what-else-button-in-a-row.mjs)). A menu in each row needs no memory: the record is the row the item stands in. For 200 rows of four items it costs 1,800 elements instead of 805, and a few milliseconds.

## What the script changes

The menu's module writes `role="menu"`, `role="menuitem"` and `tabindex="-1"` on the items, and names the menu after its button. The browser itself says whether the button is expanded. The visible word comes first in the button's name, so that [a person can say it](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html).

Before the script arrives, everything opens and closes, and Tab walks the items as plain buttons. The app's commands do nothing yet. Delete is the awkward one: it asks its question, and the answer does nothing.

A `popover` of ordinary buttons, with no menu role, is also the lesser answer for a page without the kit. It fails at two things only. Each item is a Tab stop, and it stays open after a choice.

## The interaction

| Key or press | Menu | Popover of links | `details` |
| --- | --- | --- | --- |
| Enter, Space, click on the button | Opens, focus on the first item | Opens, focus stays | Opens, focus stays |
| Down, Up on the button | Opens on the first, on the last | Nothing | Nothing |
| Down, Up, Home, End inside | Move; Down and Up wrap | The focus stays | The focus stays |
| Tab inside | Closes, goes on from the button | Next link; on to the next control, closes | Next link; stays open |
| Enter on an item | Closes, then acts | Follows the link | Follows the link |
| Enter on an unavailable item | Nothing; the focus stays | | |
| Escape | Closes, back to the button | Closes, back to the button | Nothing |
| Click outside | Closes | Closes | Nothing |

Observed in three engines. Playwright's WebKit reaches links and buttons with Option and Tab. If the last link is the last stop on the page, Tab leaves the popover open, until Escape or a click.

One line of this is not yet true for the keyboard. The kit's arrows still pass over an `aria-disabled` item, so today only a pointer reaches it. The Authoring Practices make such items [focusable, not activated](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/#keyboardinteraction), since a person who listens [finds things by moving the focus](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#focusabilityofdisabledcontrols) (read; guidance, not a requirement).

In a table with the `grid` attribute, Down belongs to the table. Today it moves to the next row and also opens the menu of the row it left; a vertical toolbar does the same. One early return in the menu, when the key is already taken, cured both (observed in an altered copy). Enter still opens.

## The faster roads

Each needs the button to exist first.

**A key.** The `kbd` only shows it: the app must listen, and the letter becomes part of the item's name. A single letter, digit or sign must be possible to turn off, or to change, or [work only on the focused component](https://www.w3.org/WAI/WCAG22/Understanding/character-key-shortcuts.html) (read, level A). Speech software can type letters nobody meant. P above takes the last way: it is heard on the button and in its menu, which I count as one component (reasoned), and nowhere else in the row. A letter heard by the whole page needs a switch, in the place where the keys are listed.

**The pointer.** Open the same menu, with the same button as its source. The name, the record and the return of the focus are then already right. This is a second script, after the first.

```html
<script type="module">
  // The row's menu and its button. On a link or in a field there is none, and the browser's own menu stays.
  const own = (target) => {
    const row = target.closest('a[href], input, textarea, select, [contenteditable]') ? null : target.closest('[data-order]')
    const menu = row?.querySelector('insufferable-menu')
    return menu && { menu, button: document.querySelector(`[commandfor="${menu.id}"]`) }
  }

  let held = false, selected = false, pending = null
  addEventListener('pointerdown', (event) => {
    const selection = getSelection()
    held = true
    selected = !selection.isCollapsed && selection.containsNode(event.target, true)
  }, true)
  addEventListener('keydown', () => { held = selected = false }, true)
  for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => {
    held = false
    if (pending) setTimeout(pending)
    pending = null
  }, true)

  document.addEventListener('contextmenu', (event) => {
    if (event.target.closest('insufferable-menu')) return event.preventDefault()
    const found = own(event.target)
    if (selected || !found) return // selected words keep the browser's menu too
    event.preventDefault()
    const { menu, button } = found
    const open = () => {
      menu.showPopover({ source: button })
      const left = Math.max(8, Math.min(event.clientX, innerWidth - menu.offsetWidth - 8))
      const top = Math.max(8, Math.min(event.clientY, innerHeight - menu.offsetHeight - 8))
      menu.style.cssText = `position-area: none; position-try-fallbacks: none; margin: 0; left: ${left}px; top: ${top}px`
    }
    if (held) pending = open
    else open()
  })
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'ContextMenu' && !(event.key === 'F10' && event.shiftKey)) return
    const found = event.target.closest('insufferable-menu') ? null : own(event.target)
    if (!found) return
    event.preventDefault()
    found.button.click()
  })
</script>
```

A link, a field, selected words and a row with no commands keep the browser's own menu, where Paste is. Elsewhere the script waits for the release because a menu opened during the press is closed by it. Whether `contextmenu` comes before or after the release [varies between browsers](https://www.w3.org/TR/pointerevents3/#compatibility-mapping-with-mouse-events) (read), so the listener asks whether a pointer is still down. Practical-pig waits for `pointerup` and the right button instead. On a simulated long press that road opened nothing and still took away the browser's menu.

Where the row itself takes the focus, as in practical-pig's tree, the source is the row and the focus returns there. The menu then has no button to be named from, so the app writes its `aria-label`.

**A search over the commands.** The choice presses the button of that name, so the command is written once. List only commands that need no record. “Delete” would have to guess whose order, so the script never looks inside a row. A search leaves out whoever cannot name the command, and suits a tool with dozens.

```html
<script type="module" src="/node_modules/insufferable/dist/components/combobox.js"></script>
<p><button type="button" commandfor="find" command="show-modal">Find a command</button></p>
<dialog id="find" aria-label="Find a command">
  <insufferable-combobox results="Results: {n}" empty="No commands">
    <label>Command <input id="wanted" list="commands" autofocus></label>
    <datalist id="commands">
      <option value="Print"><option value="Print to PDF"><option value="Print packing slips">
    </datalist>
  </insufferable-combobox>
  <form method="dialog"><footer><button class="plain">Close</button></footer></form>
</dialog>
<script type="module">
  // Runs `done` when the person takes a suggestion or presses Enter, and never when they only leave the field.
  function onCommit(field, done) {
    field.addEventListener('change', (event) => { if (!event.isTrusted) done() })
    field.closest('form, dialog').addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.target !== field || event.defaultPrevented) return
      if (event.isComposing || event.keyCode === 229) return
      event.preventDefault()
      done()
    })
  }

  const field = document.getElementById('wanted')
  onCommit(field, () => {
    const button = [...document.querySelectorAll('button[data-does]:not([data-order] *)')].find((b) => b.dataset.does === field.value)
    if (!button) return
    field.value = '' // empty for the next time
    document.getElementById('find').close()
    button.click()
  })
</script>
```

The focus returns to **Find a command**. A field sends `change` also when the person only leaves it. Listening to that alone, a command typed in full ran at **Close** (observed). `onCommit` comes from [I may type one you have never stocked](./one-you-never-stocked.md), which says what each key means in such a field. Its [listener for Escape and composition](./one-you-never-stocked.md#the-document) belongs on this page as well (reasoned).

## The consequences

The platform sends `beforetoggle`, which the app may cancel to refuse an opening, then `toggle`; both carry the button as `source`. The item sends its own `command` or `click`. The result must be told [somewhere that stays](./tell-me-what-happened.md), because the menu has gone. A page can style `:popover-open`.

The recipe holds when rows are added, removed or sorted, stand in several tables, or hold links, fields and other popovers. Two changes break it: an `id` used twice, and a `div` around the items, since the menu looks only at buttons that are its direct children.

## The proof

[The specimen](./what-else.html) holds all of this on one page, with a `disabled` item in Ada's menu for comparison. [The lead's probe](../probes/recipe-what-else-lead.mjs) runs it, then the markup copied from this file, then that markup changed: inside a form, in two tables, with a link, a field and a note in the row. [The trial](../probes/recipe-what-else-trial.mjs) and [its follow-up](../probes/recipe-what-else-after.mjs) show the kit as shipped. All ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

| Do this | Expect | With the line taken out |
| --- | --- | --- |
| Delete from the menu, then Escape | The focus on that row's button | On the body |
| The same by pointer, in WebKit | The same | On the body, without the line that focuses the source |
| Press “Send a reminder (no address)” | Nothing runs, the menu stays | It runs |
| Hold the right button, then let go | Opens at the pointer on release, and Escape returns to the row's button | Opened during the press, it closes, unless it lies under the pointer |
| Tab from the last link to the next control | The popover closes | It stays, and at 390 px covers that control |
| In a form, open Actions, and press Enter in a field | The menu opens, and the field sends the form by its own button | Nothing opens, and Enter presses Ada's Duplicate |
| In the search, type “Print” in full, then Close | Nothing runs | It prints, with a bare `change` |

**Unknown**, each needing a person and a device:

- What a long press sends on Android. [The pointer page](../notes/recipes/what-else-at-the-pointer.html) writes down every event.
- Control with a click in installed Firefox on a Mac. Playwright's sent no `contextmenu`.
- Shift and F10 on Windows and Linux, where a second event may follow. The listener ignores one that lands in the menu, which was tried only by simulation.
- What a screen reader says of the unavailable item, of the letter in a name, and of the button. The kit does not tell the browser that the button opens a menu; the Authoring Practices [ask for `aria-haspopup`](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/#wai-ariaroles,states,andproperties).

## The view

Hide commands in a menu, one for each row, behind a button that names the row. Leave links and passages as ordinary content. Add the pointer, a key or a search only as a second road.

The writer pays with a menu and an `id` in every row. The app pays with fifteen lines that belong in the kit: closing before the item acts, focusing the source, refusing what is `aria-disabled`. The reader pays one more press for every hidden command, which is why two commands stay in sight.

Two things would change my mind. If the menu took its name from the button that opened it, and browsers reported only that button as expanded, one shared menu would do. If people who listen were slowed by unavailable items in a long menu, I would pass over them again.
