# Put me back where I was

“Delete this one. No, not that. Yes, that one. Now the next.” The person looks at the list, never at the focus. Yet each act takes away the thing that held it: first the question, then the row. If nobody names the next place, the focus falls to the page itself, and Enter does nothing.

**Two facts decide.**

- **Was the person in it?** Ask just before the thing goes. If they were elsewhere, leave them alone.
- **What would the next press do there?** Enter may already be on its way. A good place is close by, and a second press does no harm in it.

Before the server answers, the person may press again and the list may be redrawn. So remember the *record*, not the button, and look for the button when it is needed.

The platform names a place in one case only. When a dialog or a popover closes, [the focus returns](https://html.spec.whatwg.org/multipage/interactive-elements.html#close-the-dialog) to whatever had it at the opening, provided that can still take it (read). A popover closed by a click elsewhere leaves the person where they clicked. For everything else the page must name one.

**The near miss: put me back, or take me there.** Someone adds a batch in a dialog. With five to enter, they want the Add button again. With one, which they mean to open, they want the new row. What separates them is where the next act is, and only the app may know that. So return by default. Send people on when the result is plainly their next subject, as [the Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/#keyboardinteraction) also advise (read). A wrong guess is expensive: with thirty rows, someone sent to the new one was 61 presses of Shift+Tab from the button (observed).

## Which place

| What went | The place | Why |
| --- | --- | --- |
| A question, answered No | The button that asked | They are still at it |
| A thing they removed, which leaves a line in its place | [That line](./let-me-have-it-back.md#which-place-has-the-focus) | It says what happened, and a second press there does nothing |
| A row or a chip they removed, which leaves nothing | The same control of the next one that can take the focus, else of the nearest before | They may be working down the list. The next press asks again, or can be taken back |
| The only one left | The field that adds to the list, if it stands beside it. Otherwise the list's heading | Something that stays, and says where they are |
| A row somebody else removed, or a list drawn again without it | The name of the row now in its place | They did not ask for it, so the next key must not act on another record |
| A message | The control that caused it. If that went too, the row beside it | The message was a visit |
| Nothing: a button became unavailable | The same button | `aria-disabled` keeps the focus, `disabled` drops it |

The Authoring Practices also name [the following item](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#discernibleandpredictablekeyboardfocus) after a deletion. [Adrian Roselli](https://adrianroselli.com/2023/08/where-to-put-focus-when-deleting-a-thing.html) prefers the previous one, which has already been met (both read). We found no study that compares them.

The hazard of “the next one” is a key held down: each repeat removes another row, until none is left (observed). Landing on the next row's name avoids it, and costs a Tab before each further removal. I prefer to ignore the repeats. A second press after the answer still removes a second thing. So **an act that asks no question needs [a way back](./let-me-have-it-back.md)**, and an act without a way back needs the question. A question that opens on Cancel absorbs the second Enter.

## The document

```html
<h1>Autumn stores</h1>
<p id="said" role="status"></p>

<h2 id="batches" tabindex="-1">Batches</h2>
<form id="list" action="/batches" method="post">
  <table aria-labelledby="batches">
    <thead><tr><th scope="col">Batch</th><th scope="col">Weight</th><th scope="col">Actions</th></tr></thead>
    <tbody>
      <tr id="quince">
        <th scope="row"><a href="/batches/quince">Quince</a></th><td>2 kg</td>
        <td><button name="remove" value="quince" aria-label="Delete Quince">Delete</button></td>
      </tr>
      <tr id="medlar">
        <th scope="row"><a href="/batches/medlar">Medlar</a></th><td>1 kg</td>
        <td><button name="remove" value="medlar" aria-label="Delete Medlar">Delete</button></td>
      </tr>
      <tr id="sloe">
        <th scope="row"><a href="/batches/sloe">Sloe</a></th><td>500 g</td>
        <td><button name="remove" value="sloe" aria-label="Delete Sloe">Delete</button></td>
      </tr>
    </tbody>
  </table>
</form>

<h2>Labels</h2>
<form action="/labels" method="post">
  <label>New label <input id="label" name="add" required></label> <button>Add</button>
</form>
<form id="labels" action="/labels" method="post">
  <ul aria-label="Labels">
    <li>for jelly <button name="remove" value="for jelly" aria-label="Remove for jelly">×</button></li>
    <li>windfall <button name="remove" value="windfall" aria-label="Remove windfall">×</button></li>
    <li>ripe <button name="remove" value="ripe" aria-label="Remove ripe">×</button></li>
  </ul>
</form>

<dialog id="ask" role="alertdialog" aria-labelledby="ask-title">
  <h2 id="ask-title">Delete this batch?</h2>
  <form method="dialog">
    <button value="cancel" autofocus>Cancel</button>
    <button value="delete">Delete</button>
  </form>
</dialog>

<script type="module">
  const [said, heading, list, label, labels, ask, title] =
    ['said', 'batches', 'list', 'label', 'labels', 'ask', 'ask-title'].map((id) => document.getElementById(id))

  // Tries the places in turn. One that is hidden, disabled or gone refuses the focus.
  const land = (...places) => places.some((place) => {
    place?.focus({ preventScroll: true })
    return place && place === document.activeElement
  })

  // Takes an item out. Whoever stands in it goes to the same control further on, else further back, else to `last`.
  function take(item, last, from = document.activeElement) {
    if (!item.contains(from)) return item.remove() // asked before the item goes
    const same = [...item.closest('table, ul, ol').querySelectorAll(from.name ? `[name="${from.name}"]` : from.localName)]
    const at = same.indexOf(from)
    item.remove()
    land(...same.slice(at + 1), ...same.slice(0, at).reverse(), last)
  }

  // Sends the removal, and takes the item out when the server agrees. The list may have been drawn again by then.
  const find = (form, value) => [...form.elements].find((button) => button.name === 'remove' && button.value === value)
  const going = new Set() // sent, and not yet answered
  const refused = new Map() // still listed, and nobody has tried again since
  const say = (words, role = 'status') => {
    said.role = role
    said.textContent = [words, ...refused.values()].filter(Boolean).join(' ')
  }
  async function remove(form, value, last) {
    const name = find(form, value)?.closest('tr, li')?.querySelector('a')?.textContent ?? value
    going.add(form.id + value)
    refused.delete(form.id + value)
    say(`Removing ${name}…`)
    const done = await fetch(form.action, { method: 'POST', body: new URLSearchParams({ remove: value }), signal: AbortSignal.timeout(10_000) })
      .then((answer) => answer.ok, () => false)
    going.delete(form.id + value)
    if (done) {
      const item = find(form, value)?.closest('tr, li')
      if (item) take(item, last)
    }
    if (done) return say(`Removed ${name}.`)
    refused.set(form.id + value, `${name} is still listed. The server did not confirm.`)
    say('', 'alert') // refused, or not known: this one interrupts
  }

  // A batch: ask first.
  let asked
  list.addEventListener('submit', (event) => {
    const button = event.submitter
    if (button?.name !== 'remove') return // another button of the form: the browser sends it
    event.preventDefault()
    if (going.has(list.id + button.value)) return // pressed again while waiting
    asked = button.value
    title.textContent = `${button.getAttribute('aria-label')}?`
    ask.showModal()
  })
  ask.addEventListener('submit', (event) => {
    if (event.submitter.value === 'delete') remove(list, asked, heading)
  })
  ask.addEventListener('close', () => land(find(list, asked), heading)) // Safari did not focus the button when it was clicked

  // A label: no question, since typing it again brings it back.
  labels.addEventListener('submit', (event) => {
    const button = event.submitter
    if (button?.name !== 'remove') return
    event.preventDefault()
    button.focus() // Safari again
    if (!going.has(labels.id + button.value)) remove(labels, button.value, label)
  })

  // A held Enter goes on pressing, and by now it is over the next button. One press, one removal.
  document.addEventListener('keydown', (event) => {
    if (event.repeat && event.key === 'Enter' && event.target.matches('button, input')) event.preventDefault()
  })
</script>
```

- **It works before the script.** Each button sends its form, with `remove` and the batch. The server asks or removes, and answers with the list at `#sloe`, the next row. Tab then goes on from that row. In Safari's engine, Tab passes over links and buttons unless Option is held (observed).
- **`name="remove"` marks the button that deletes.** The server reads it, the script leaves every other button of the form to the browser, and `take` finds “the same control” by it. Give a row's other buttons a `name` too, such as `more`. With `type="button"` it is never sent.
- **`value` is the record,** and no two items of a list may share one. Each list has a form of its own, and its items are `tr` or `li`.
- **A box or a field in the row** changes one thing: Enter in it presses [the first button of its form](./README.md#enter-in-a-form), here “Delete Quince” (observed). So leave the list's form empty, after the table, and tie each Delete to it with `form="list"`.
- **If the page is already a form,** HTML [drops a form inside it](./README.md#a-form-inside-a-form). Put these forms and the dialog outside, and tie their buttons and fields in the same way.
- **The heading has `tabindex="-1"`** so that script can put the focus on it. Tab passes it by.
- **It asks because this server keeps no copy.** If yours can hold the batch, ask nothing and [offer it back](./let-me-have-it-back.md).
- **Cancel has `autofocus`.** Without it, a link in the question would come first and take the focus.
- **The question repeats the button's name.** After the first deletion the person stands on the next Delete, and the title is what tells the two apart.
- **The answer is heard on the dialog's `submit`,** not read from `returnValue`, where Escape may leave the last “delete”.
- **Two answers may be on their way at once.** Each sets the voice for itself, so a success after a refusal waits its turn. A refusal stays in the line, after the newer words, until the same thing is tried again: otherwise “Removed ripe.” would wipe out that windfall is still there. If something else takes the item away, take its sentence away too.
- **`preventScroll`** keeps the page still for someone who has scrolled away. Its price: a next row just past the edge of the window gets the focus unseen, until a key brings it in.
- **Refused, or unanswered after ten seconds, nothing moves,** whether a batch or a label. Until the server agrees the focus is on the item's button, and pressing it again does nothing. If your server sends a reason with a refusal, say that instead: “did not confirm” is for an answer that never came. [I pressed it. Did it take?](./did-it-take.md) covers that wait.

## What the person meets

All observed on this markup, with the server answering after 400 ms, in the three engines.

| They do | Focus | List |
| --- | --- | --- |
| Delete Medlar, Escape | Delete Medlar | whole |
| Delete Medlar, confirm | Delete Medlar, then Delete Sloe | Medlar goes when the answer comes |
| Confirm, and press Enter again before the answer | the same | one request, and no second question |
| Confirm after the list was drawn again under the question | the same | Medlar goes |
| Remove a label, and the server refuses | the same × | whole |
| Confirm, and type in *New label* | stays there, no letter lost | Medlar goes |
| Confirm, and click on empty page | the page itself, where they put it | Medlar goes |
| Confirm by pointer, and scroll far down | Delete Sloe, and the page stays where they scrolled | Medlar goes |
| Delete the last row; the only row | Delete on the one before; the heading | |
| Remove the last label | the field *New label* | |
| Hold Enter on a label's × | the next × | one label fewer. Without the guard, all go in time |

**Why ask before.** The common test, “move them if the focus is on the page itself”, pulled back the person who had clicked on empty page. It also failed when the row was hidden rather than removed: the browsers admit that loss [only at the next frame](https://html.spec.whatwg.org/multipage/webappapis.html#focus-fixup-rule) (observed). Practical-pig returns to its composer by that test, and tabularius partly so. Tabularius also has the better habit: before Refresh removes a notice, it moves the focus out of it (read, in `src/inspect/app.js`).

**After a click there is mostly no ring** on the new place, because browsers draw it for the keyboard. I would leave it so.

## The button that Safari does not focus

A click on a button in Safari does not focus it, [by design](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button#clicking_and_focus) (read). The dialog then has nothing to return to. There are two cures, and one is enough.

- **`tabindex="0"` on the button that opens.** WebKit's [source](https://github.com/WebKit/WebKit/blob/main/Source/WebCore/html/HTMLFormControlElement.cpp) makes an exception for a button with an explicit `tabindex` (read), and the platform then returned there by itself, with no script (observed). Use it where the page has no script for the dialog. Its price is an attribute that looks useless and rests on one browser's habit.
- **The line on `close`**, as above. It depends on no browser, and survives a redraw under the question.

## From a menu

As the kit's menu ships, it closes after its item has acted. The dialog remembers an item that is about to vanish, and on closing the focus is lost, in every engine and by key too (observed). [`dialog.md`](../../../src/components/dialog.md) promises otherwise. The repair belongs in the menu, which should close first. With that change and `tabindex="0"` on the menu's button, the platform returned by itself in the three engines, by key and by click (observed on an altered copy). Until then, these lines serve every dialog that a button opens with `command`, from a menu or not, and also when all the rows share one menu:

```js
const openers = new WeakMap()
addEventListener('beforetoggle', ({ newState, source, target }) => {
  // An item of a menu is stood for by the button that opened the menu.
  if (newState === 'open' && source) openers.set(target, openers.get(source.closest('[popover]')) ?? source)
}, true)
addEventListener('close', ({ target }) => openers.get(target)?.focus(), true)
```

Neither event bubbles, so both are heard in the capture phase. The second runs before the dialog's own, so an app that then removes the row still finds the person standing in it. If an item removes its row with no question, hand `take` the menu's button as `from`. These lines remember a button, so they end where a list is drawn again under the open dialog: wait with the redraw until it closes (reasoned).

## A list drawn again

If you can, change the words in the rows that are there, and move no one. Moving a row with `insertBefore` drops the focus. `moveBefore` keeps it in Chromium and Firefox, and is missing from the WebKit we ran (observed). If the rows must be written anew, answer by record and not by place:

```js
function redraw(rows) {
  const from = document.activeElement
  const index = [...body.children].findIndex((item) => item.contains(from))
  const id = body.children[index]?.id
  body.innerHTML = rows
  if (index < 0) return // the person was elsewhere, or in a question
  const same = document.getElementById(id)
  const items = [...body.children]
  const near = [...items.slice(index), ...items.slice(0, index).reverse()]
  land(same?.querySelector(from.name ? `[name="${from.name}"]` : 'a'), ...[same, ...near].map((item) => item?.querySelector('a')), heading)
}
```

Use it also when somebody else has removed a row: `take` is for the person's own act. If that happens while the question about the row is open, closing it leads to the heading. Here `body` is the `tbody`, or the `ul` of a plain list, and each item has an `id` and a link. `land` and `heading` are those of the document. The kit's grid lets the app win: it finds a place only if the app has named none.

## In a line each

- **Undo** keeps the focus, and what it puts back takes none. With nothing left to undo: `aria-disabled="true"`, and a handler that returns early. The attribute stops nothing by itself.
- **A message with a button in it** asks before it leaves, as `take` does, and does not leave on a timer while the focus is inside. [Tell me what happened](./tell-me-what-happened.md) says when it should have a button at all.
- **Layers**: one Escape closes one, and the focus goes back into the layer below. That is the platform's. Layers opened by script without a fresh act of the person [may close together](https://html.spec.whatwg.org/multipage/interaction.html#close-requests-and-close-watchers) (read).
- **Panes** belong to [Keep this beside me](./keep-this-beside-me.md), and links and Back to [A place, an answer or a view](./place-answer-or-view.md).

## The proof

[The specimen](./put-me-back.html) adds the menu, Undo and the redraw, with each remedy switched off from the address. The probes: [this page's own markup, `tabindex` and the kit's repairs](../probes/recipe-put-me-back-lead.mjs), [the specimen](../probes/recipe-put-me-back-trial.mjs), [the places compared](../probes/recipe-put-me-back-next-place.mjs), [late answers and messages](../probes/recipe-put-me-back-return-or-send.mjs), [a stranger's attempts to break this page](../probes/recipe-put-me-back-break.mjs). All ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

- **What should break it:** two items with one value. The second “ripe” is pressed and the first goes (observed).
- **What should not:** another column; another button in the row, whether it sends or not; a box or a field there, once Delete has a form of its own; rows in no form; a page that is already a form; a next row that is hidden by a filter or whose button is `disabled`; a group's heading row; a second `tbody` (observed).

**Doing nothing is better than it sounds.** After a removal, Tab went on from the gap to the next row in the three engines, when worked by key. It fails for Enter and the arrows, for a redrawn list, and in WebKit after a click, where Tab started past the list (observed).

**Unknown:** what a screen reader says when the focus falls to the page, and which place it makes clearest. The shortest session: NVDA with Firefox, then VoiceOver with Safari. Delete a row with nothing written, and read on; again, and press Tab; again with `take`, and listen. Also unknown are Safari as installed, a finger, and how often people lean on a key.

## The view

Ask whether they are inside, take the thing away, and put them on the same control of the next one. The app pays: some fifty lines, once, for all its lists. The person pays when they press Enter once too often on a list that asks nothing, and must take one back.

I would land on the next row's name instead if people were seen to press twice without meaning to, or if a removal had neither a question nor a way back. I would prefer the row before if the session with screen readers showed that people lose their place going forward. And if Safari as installed behaves like the WebKit we ran, the repaired menu and `tabindex="0"` replace every line above that returns someone after a dialog.
