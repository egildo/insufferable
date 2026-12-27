# Take it away, and let me have it back

“Take the jelly off the list. No, not the jelly.” She sees it a second later, or on Thursday. What the page can do then was settled before she pressed: either somebody still holds the jelly, or nobody does.

So ask who holds the old thing, and for how long.

| When she notices | The page should | For example |
| --- | --- | --- |
| nothing had to go in the first place | **keep it**, say that it is kept, and ask nothing | a note half written in a dialog |
| somebody still holds it | **act**, and leave a way back where the thing was | a batch taken off a list, a figure written over |
| nobody will hold it, or nobody should | **ask first**, naming what goes and for whom | a notebook deleted for three people |

The order matters. Try to keep before you offer a way back, and offer a way back before you ask. The way back must outlast the message that announces it. An Undo that leaves with its message after six seconds is a question asked too late.

**The near miss.** “Discard this draft?” and “Delete the notebook?” look like the same question. But closing a dialog does not empty its fields. The draft goes only if the app clears it, or the page itself goes. So the first question usually asks her to confirm a loss that the page is about to cause and need not. The notebook is different: others write in it, and once its keeper lets go there is no copy.

Two facts turn these around. If the keeper holds deleted notebooks for a month, says so, and lets her restore one, delete it and offer it back. If the old thing is itself the harm, as with a secret or a request to be forgotten, keep nothing and ask.

## The document

The server writes this page and holds the batches. The list and the notebook need no script of yours, only a browser that knows `commandfor`. The script is for the figure and the note.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>The quince ledger</title>
<h1>The quince ledger</h1>

<h2>Batches on the shelf</h2>
<ul>
  <li id="batch-1">Quince paste, 12 jars
    <form action="/batches/1/remove" method="post">
      <button>Take off: Quince paste, 12 jars</button></form></li>
  <li id="batch-2" tabindex="-1" autofocus>Taken off: Quince jelly, 8 jars. Kept until 25 January.
    <form action="/batches/2/restore" method="post">
      <button>Put back: Quince jelly, 8 jars</button></form></li>
</ul>

<h2>The next batch</h2>
<form action="/batches" method="post" id="next">
  <input type="hidden" name="seen" value="650 g">
  <p><label for="sugar">Sugar</label>
    <input id="sugar" name="sugar" value="600 g" aria-describedby="other"></p>
  <div id="other" role="alert" tabindex="-1">
    <p>Changed elsewhere to <data value="650 g">650 g</data>.</p>
    <button type="button" data-swap>Take theirs, 650 g</button>
    <button type="button" data-done>Keep mine</button>
  </div>
  <button>Save the batch</button>
</form>

<h2>Notes</h2>
<button type="button" id="write" commandfor="note" command="show-modal">Write a note</button>
<dialog id="note" aria-labelledby="note-title">
  <h2 id="note-title">Write a note</h2>
  <form action="/notes" method="post">
    <p><label for="words">Note</label> <textarea id="words" name="words" rows="5"></textarea></p>
    <button>Save the note</button>
    <button type="button" commandfor="note" command="close">Close</button>
  </form>
</dialog>

<h2>The Quince notebook</h2>
<button type="button" commandfor="delete" command="show-modal">Delete the notebook</button>
<dialog id="delete" role="alertdialog" aria-labelledby="delete-title" aria-describedby="delete-what">
  <h2 id="delete-title">Delete the Quince notebook?</h2>
  <p id="delete-what">All fourteen pages go, for you, Ada and Bruno. No copy is kept.</p>
  <form action="/notebooks/quince/delete" method="post">
    <button formmethod="dialog" autofocus>Cancel</button>
    <button>Delete the notebook</button>
  </form>
</dialog>

<script type="module">
// A figure written over: the field and the notice exchange their values, so neither is lost until she closes the notice or leaves.
const next = document.getElementById('next'), other = document.getElementById('other')
let held = other?.querySelector('data').value // most days there is no notice
other?.addEventListener('click', ({ target }) => {
  const field = document.getElementById('sugar')
  if (target.matches('[data-swap]')) {
    const fresh = field.cloneNode(true) // a fresh field has no old undo to go wrong
    fresh.value = held
    held = field.value
    field.replaceWith(fresh)
    other.role = 'note'
    other.querySelector('p').textContent = `Replaced: ${held}.`
    target.textContent = `Put ${held} back`
    other.querySelector('[data-done]').textContent = 'Close'
    other.focus()
  } else if (target.matches('[data-done]')) {
    other.remove()
    field.focus()
  }
})
// A key still held down must not send the form it lands in.
next.addEventListener('keydown', (event) => {
  if (event.repeat && event.key === 'Enter') event.preventDefault()
})

// A note half written: this browser holds it until the server shows the same words.
const words = document.getElementById('words'), draft = 'draft:/notes'
if (document.getElementById('saved')?.textContent === localStorage.getItem(draft)) localStorage.removeItem(draft)
words.value ||= localStorage.getItem(draft) ?? ''
const tell = () => {
  document.getElementById('write').textContent = words.value ? 'Write a note (a draft is waiting)' : 'Write a note'
}
const keep = () => localStorage.setItem(draft, words.value)
words.addEventListener('input', () => {
  keep()
  tell()
  addEventListener('pagehide', keep, { once: true }) // another tab may have cleared it since
})
tell()
</script>
</html>
```

**Every address names its act.** A held Enter sent `/batches/1/remove` twenty-six times, and removed one batch. An address that toggles leaves the result to chance: four repeats took the batch off, five put it back.

**The line stays where the batch was,** says until when it is kept, and holds its own way back. So it is there on Thursday. After **Put back**, the same line begins “Back on the shelf:” in the page that answers. If such lines get in the way, move them under a heading of their own with the same forms. Do not count them with the rest.

**`autofocus` belongs only in the page that answers the press,** on the line that changed. After a redirect the server remembers it for one page; an address like `/?removed=2` would repeat it at every reload. Redirect to the page or to the line itself, `/#batch-2`. The address of a section [takes the focus from the line](https://html.spec.whatwg.org/multipage/interaction.html#flush-autofocus-candidates), as does another `autofocus` higher up. Then the next Tab and Enter can take off another batch.

**Cancel has `autofocus`.** Coming first among the buttons is not enough: a dialog focuses [the first thing inside it that can have the focus](https://html.spec.whatwg.org/multipage/interaction.html#focus-delegate). A link in the text took it from Cancel, and in Chromium so did a list that scrolls. `formmethod="dialog"` makes it close the question and send nothing. The title names the notebook, the text says what goes and for whom, and the button repeats the verb. The page that answers a deletion puts the focus on a heading that says so.

**The browser holds the draft** until the server shows that it has it. Clearing it when she presses Save would lose it if the answer is a refusal. So the page that answers shows the note in an element with the id `saved`, exactly as she sent it, and the script compares: words that differ stay. Two tabs share one draft, and the tab left last wins. Several notes need a name each in place of `draft:/notes`. On a shared computer a stored copy may itself be the harm: drop what names `localStorage`, and the words last as long as the page.

**The notice is there only when somebody has changed the figure.** The script looks for it once, as the page loads. If [a script adds one later](./tell-me-what-happened.md#someone-elses-change), run that part again. **Take theirs** names its figure. **Keep mine** does not: she may have typed another since, and the field shows it.

**If the page is already a form,** HTML [drops a form inside it](./README.md#a-form-inside-a-form), and the first **Take off** posts to the outer address (observed). Put these forms and the dialogs outside it, and tie each button to its own with `form="…"`.

## Which place has the focus

After an act that can be taken back, focus **the words that say what happened**: not the button that undoes it, and not the next button that removes. A held Enter is a string of presses, and this is what five repeats did when the page redraws in place.

| The focus goes to | Batches removed | Put back | The end turns on how long she leant |
| --- | --- | --- | --- |
| the line | 1 | 0 | no |
| its “Put back” | 3 | 3 | yes |
| the next batch's “Take off” | 5 | 0 | yes: the whole list goes |
| the same button, with new words | 3 | 3 | yes |

From the line, the way back is one Tab away, so a link in the line goes after the button. In Safari, Tab may pass over buttons until [a setting](https://support.apple.com/guide/safari/advanced-ibrw1075/mac) is on; Option and Tab reaches them. The price is one more Tab before the next batch's button, at every removal. If the row goes and leaves no line, its neighbour takes the focus, and the page must ignore a repeated Enter: see [Put me back where I was](./put-me-back.md).

**Take theirs** follows the same rule, and the focus goes to the notice. In the field it would be dangerous: each repeat of Enter in a text field sends the form. **Keep mine** has nowhere else to go than the field, so the form ignores a repeated Enter. If she saves without answering the notice, her figure is sent, as the field shows.

In the question, a held Enter opens and cancels in turn, and never deletes. With `autofocus` on Delete, one repeat deleted the notebook.

## Undo belongs to whoever wrote last

While only she types, Command and Z is better than anything a page would write. Once a script sets a field's `value`, it breaks. In Chromium and WebKit, undo and redo then produced `650 g600 g` and `650 g610 g610 g`, which nobody wrote. In Firefox nothing happened. No way of writing cures this in all three: the old `execCommand('insertText')` lets undo return her words in Chromium and Firefox, but in WebKit it skips them and goes back to the figure before.

So the app copies the old words before it writes, and names the way back on a button. The script above also writes into a fresh copy of the field, which has no old undo. The price is that listeners on the field itself are lost, so listen on the form. A field inside a custom element was not tried. One fault remains: with the focus in the fresh field, Command and Z in Chromium and WebKit can take words out of *another* field.

**One history for the whole document** is right where the app writes most of what she sees, as in a studio. Then it catches the key as well as the `historyUndo` event, because with nothing left to undo the event may not come. Elsewhere a button that says what it puts back is less to build and to explain. The BelType studio refuses an undo sent to a field without the focus. In a small copy, that also refused undos she wanted.

**Reset** is a script's write under another name: undo does not bring the answers back. Leave it out. Copying the answers in its event is not a safe way back: a second press copies the blanks, a chosen file cannot be returned, and a field exchanged since is missed. If a form must be cleared, ask first. Reset also leaves `aria-invalid`, custom messages and mixed boxes behind; [the reason for a refusal](./refused-and-corrected.md) must go with the answer it was about.

## When closing itself must ask

It is rare. A key that is shown once is a true case: nobody may hold it, and closing ends it. The server puts this in one answer only, the one to “Make a key”.

```html
<p id="made" tabindex="-1">Key made on 26 December.</p>
<dialog id="key" open closedby="none" aria-labelledby="key-title">
  <h2 id="key-title">Your key, shown once</h2>
  <p><code>quince-7f3a-91</code></p>
  <button type="button" commandfor="key" command="request-close">Close</button>
</dialog>
<dialog id="leave" role="alertdialog" aria-labelledby="leave-title" aria-describedby="leave-what">
  <h2 id="leave-title">Close without the key?</h2>
  <p id="leave-what">It cannot be shown again. You would have to make another.</p>
  <form method="dialog"><button autofocus>Go back</button> <button value="leave">Close for good</button></form>
</dialog>
<script type="module">
const key = document.getElementById('key'), leave = document.getElementById('leave')
key.open = false // without a script it is simply open; with one, it holds the page
key.showModal()
key.addEventListener('cancel', (event) => {
  event.preventDefault()
  leave.showModal()
})
leave.addEventListener('close', () => {
  if (leave.returnValue !== 'leave') return
  key.remove() // the page keeps no copy either
  document.getElementById('made').focus()
})
</script>
```

| Way out of a dialog | Can the page refuse? |
| --- | --- |
| a button with `request-close`; a click outside, with `closedby="any"` | yes, every time tried |
| Escape | yes, but only a limited number of times |
| Escape, with `closedby="none"` | it does nothing at all |
| a button with `close`; a form with `method="dialog"` | no: nobody is asked |
| Back, a link, reload, closing the tab | no: only the browser's own question, through [`beforeunload`](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event), which phones may not show |

**The third Escape.** The standard's rule is not a number but [an allowance](https://html.spec.whatwg.org/multipage/interaction.html#close-watcher-infrastructure). To refuse, the page needs a key or a click since the last refusal, and something left in the allowance, which grows again only when something new that closes on Escape has opened. So one Escape was held with nothing in between, two with a letter in between, and every one when the refusal opened a question that was answered with Enter. When she answered the question with Escape, only one was held.

That is why the dialog with the key has `closedby="none"`. The price is an Escape that does nothing. Safari has the attribute only from [version 27.3](https://github.com/mdn/browser-compat-data/blob/main/api/HTMLDialogElement.json), of December 2026. Before that, Escape asks, and repeated Escapes close.

**Go back** needs its `autofocus` too: without it, when the question was asked again after an Escape, WebKit focused the question itself, and Enter did nothing.

For a draft none of this matters, as long as the app never empties the fields on `close`.

## What the keeper owes

**A time, and it says so.** WCAG asks that a deletion of someone's data be [reversible, checked or confirmed](https://www.w3.org/TR/WCAG22/#error-prevention-legal-financial-data), and gives no period. [Gmail](https://support.google.com/mail/answer/7401) and [Drive](https://support.google.com/drive/answer/2375102) keep things for 30 days, GitHub [a deleted repository](https://docs.github.com/en/repositories/creating-and-managing-repositories/restoring-a-deleted-repository) for 90. I propose thirty for anything on a server. If the way back ends sooner, say so: practical-pig's ends when its server stops.

**An honest refusal.** A way back can fail. In practical-pig, Undo refuses when another hand has changed the value since. It says so once, and the next Undo goes to the change before. Copy that: compare before writing, and never write over a third version in silence. Here the hidden field `seen` carries the figure the page showed her. If the stored one has changed again, the server sends the form back with her figure, a `title` that begins “Not saved”, and a new notice that has the page's one `autofocus`. The role alone is not enough: at present, screen readers [do not announce an alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) that is there when the page loads (read). A **Put back** that fails returns to the same line, with the focus, and the line says why: “Not put back: Quince jelly, 8 jars. It was deleted on 25 January.”

**One way back for each act.** Three removals by accident need three lines. A single Undo returns the last.

## Two versions, or some of the changes

The notice offers one whole value or the other. For two paragraphs, show both in full, each with its own button, and keep the one she did not choose. “Accept this change, not that one” is another task. It needs a common original and a list of changes against it, and so an editor.

## In the kit

[The specimen](./let-me-have-it-back.html) is the same page on the kit's stylesheet, with the browser's storage in place of the server, so its list is redrawn in place. The question is `<dialog class="small" role="alertdialog">`. The notice is a callout, the last child of its [property row](../../../src/components/properties.md): it starts as `role="alert" class="warn"`, becomes a plain `role="note"` after the exchange, and has `tabindex="-1"`. Nothing new is needed. A [toast](../../../src/components/toast.md) may say “Taken off”, but may not hold the only way back: see [Tell me what happened](./tell-me-what-happened.md).

Three of the kit's pages teach otherwise today. The example of an alert in `dev/dialog.html` asks “Discard the draft?”. The toast's Undo is its only one and does nothing. **Take theirs** drops her words, and leaves the focus in the field in `dev/properties.html` and on the body in `dev/studio.html`.

## The proof

Observed in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, alike unless said.

| Checked | Result | Probe |
| --- | --- | --- |
| All the markup on this page, copied out of it, with a small server; the document also without scripts | as said, also with a key held across the page load. Without scripts the exchange does nothing, the note lasts as long as the page, and the key closes without a question | [lead](../probes/recipe-let-me-have-it-back-lead.mjs) |
| Small changes to that page: no notice, a save refused because the figure changed again, a form around the page, a redirect to the line and to a section, a second `autofocus`, links, a scrolling list, two tabs, an altered note; a copied reset | each fault as said above, beside its repair | [lead](../probes/recipe-let-me-have-it-back-lead.mjs) |
| The specimen: keys, pointer, 320 px, no stylesheet | as said | [page](../probes/recipe-let-me-have-it-back-page.mjs) |
| Four places for the focus, and a fifth | the table above. Going to the next batch while ignoring repeats is as safe, with more script | [held](../probes/recipe-let-me-have-it-back-held.mjs) |
| Writing over a field; reset; one history | as said above | [fields](../probes/recipe-let-me-have-it-back-overwritten-fields.mjs), [one field](../probes/recipe-let-me-have-it-back-overwritten-alone.mjs), [history](../probes/recipe-let-me-have-it-back-overwritten-history.mjs) |
| Refusing Escape, one thing varied at a time | as said above | [escape](../probes/recipe-let-me-have-it-back-escape.mjs), [ways out](../probes/recipe-let-me-have-it-back-closing.mjs) |

Practical-pig was read, not run. Unknown: what a screen reader says at the focused line or notice, how a real keyboard repeats, and undo in installed Safari. The last takes a minute by hand. On `dev/properties.html`, select the figure under *importo*, type 1405,0, press **Take theirs**, then Command and Z twice. Note each value.

## The view

Keep first, then act and offer it back, and ask only when nobody will hold the thing. The app pays most: it stores what was removed, and must delete it on the day it named. The page's writer pays with a line for each removed thing, the reader with that line's height and one more Tab.

The preference for a way back is advice, not a finding. I found no study that compares it with a question. The nearest evidence points the other way: in [a randomised trial with 4,028 clinicians](https://pmc.ncbi.nlm.nih.gov/articles/PMC3638184/), a one-click question cut the odds of ordering for the wrong patient by 16%, and typing the patient's details again by 40%, judged by orders soon retracted and entered for someone else, although an order could already be retracted. An order can do harm before anyone notices. So where the act starts something outside the page at once, ask even if it can be reversed.

Two more things would change my mind: a law or a promise that forbids keeping what was deleted, and people who mistake the removed line for a batch still on the shelf. The second would send the removed ones to a list of their own from the start.
