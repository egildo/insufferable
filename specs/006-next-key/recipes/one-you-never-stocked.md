# I may type one you have never stocked

“Medlar.” The list has Champion, Vranja and twenty more, and no medlar. The crate in front of her is full of medlars. One fact decides: **is a word the list has never heard an answer?**

Fields with suggestions look alike. Settle first what each key commits the person to.

| | A word of their own | Only one of ours | Several words | A journey |
| --- | --- | --- | --- | --- |
| Write | `input` with a `datalist` | A `select` | A `textarea`, or chips | A search whose results are links |
| Enter on what is typed | Sends the form, with the word | Cannot be typed in a `select`; elsewhere refused, and the word stays | A new line, or a chip. Sends nothing | Shows the results |
| Enter on a suggestion | In the kit, puts it in the field and sends nothing. In the browser's own list, not tried | The same | Makes a chip. Sends nothing | Follows the link |
| Escape | Closes the list. The word stays | The same | The same | The browser's own |
| Leaving | Keeps the word. Sends nothing | The same | The same | Goes nowhere |

The last two rows hardly vary. **Enter commits, Escape closes what was opened, and leaving commits nobody to anything.**

## The document

This page needs no kit and no script.

```html
<form method="post" action="/batches">
  <label>Variety <input name="variety" list="stock" required></label>
  <datalist id="stock">
    <option value="Champion"><option value="Vranja"><option value="Pèsca"><option value="Mela cotogna">
  </datalist>
  <button>Add the batch</button>
</form>
```

Enter presses the form's [first submit button](./README.md#enter-in-a-form), so a button that does something else says `type="button"`. The browser may match suggestions with or without accents. In WebKit “pe” does not find “Pèsca” ([observed](../notes/map/answers-suggestions-in-time.md)).

A free field lets “champion” in beside “Champion”. Only the server can see that they are one variety. Let it compare without case, accents or stray spaces, and ask, rather than correct in silence.

The kit's [combobox](../../../src/components/combobox.md) goes round the same field. It finds “Pèsca” from “pesca”, and says how many suggestions there are.

```html
<link rel="stylesheet" href="/node_modules/insufferable/dist/insufferable.css">
<script type="module" src="/node_modules/insufferable/dist/components/combobox.js"></script>

<form method="post" action="/batches">
  <insufferable-combobox results="Results: {n}">
    <label>Variety <input name="variety" list="stock" aria-describedby="free" required></label>
    <datalist id="stock">
      <option value="Champion"><option value="Vranja"><option value="Pèsca"><option value="Mela cotogna">
    </datalist>
  </insufferable-combobox>
  <small id="free">A name we have never stocked is welcome.</small>
  <button>Add the batch</button>
</form>
<script>
  // Until the element leaves these keys alone: those of an input method, and Escape once the list is closed.
  document.addEventListener('keydown', (event) => {
    if (!event.target.closest('insufferable-combobox')) return
    const composing = event.isComposing || event.keyCode === 229
    const shut = event.key === 'Escape' && event.target.getAttribute('aria-expanded') === 'false'
    if (composing || shut) event.stopPropagation()
  }, true)
</script>
```

The hint takes the place of the element's `empty` line, the words drawn in the list when nothing matches. That line lies over whatever comes next. If it is the button, she writes her own word, clicks, and sends nothing ([observed](../probes/recipe-one-you-never-stocked-printed.mjs)). A hint covers nothing.

The listener repairs two faults of the element. Write it once, for the whole page.

- **Escape.** As shipped, a second Escape empties the field, and in a dialog the word is gone while the plain field beside it keeps its own. With the listener, Escape closes the list, then the dialog, and the word is still there when the dialog reopens. Not so with `type="search"`: Chromium and Firefox empty such a field themselves ([observed](../notes/recipes/one-you-never-stocked-broken.md)). The Authoring Practices call the clearing [optional](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/#keyboardinteraction) (read). While the list is closed, the listener hides this Escape from the app's own listeners too, unless they stand on `window` and capture.
- **Composition.** Someone writing Japanese presses Enter to accept the characters, and the element takes the key for a choice. The standard says such a key has [`isComposing`](https://w3c.github.io/uievents/#events-composition-key-events) true (read). Safari does not always say so. WebKit corrected it in April 2026 and [withdrew the correction in June](https://bugs.webkit.org/show_bug.cgi?id=317127). In October one person [saw](https://bugs.webkit.org/show_bug.cgi?id=324380#c2) the old code 229 on that key, with `isComposing` false, and a guard on `keydown` alone was not enough on that page (read). Hence both tests. They keep the element off the key, and do not stop the browser from sending the form with it.

## When the list comes late

Here the suggestions come from a server at every letter. She need not wait for them: Enter sends her own word at any moment. Two things go wrong. An answer to “c” lands on top of the answer to “ch”. And an answer that lands after she has pressed Down makes the element forget the option, so Enter sends “ch” ([observed](../probes/recipe-one-you-never-stocked-late-active.mjs)).

**Empty the list at each letter, and accept only the answer to the last question.** The page also needs the kit's two files and the listener above.

```html
<form method="post" action="/batches">
  <insufferable-combobox filter="none" results="Results: {n}">
    <label>Variety <input id="variety" name="variety" list="found" required></label>
    <datalist id="found"></datalist>
  </insufferable-combobox>
  <p id="said" role="status" style="min-block-size: 1lh"></p>
  <button>Add the batch</button>
</form>
<script type="module">
  const field = document.getElementById('variety')
  const list = document.getElementById('found')
  const said = document.getElementById('said')
  let turn = 0
  async function show(words, found = []) {
    said.textContent = words
    list.replaceChildren(...found.map((value) => new Option(value)))
    if (!found.length || document.activeElement !== field) return
    await null // the element reads the new list first
    field.dispatchEvent(new Event('input', { bubbles: true })) // then this opens it
  }
  field.addEventListener('input', async (event) => {
    if (!event.isTrusted) return // a choice, or the line above
    const mine = ++turn
    const text = field.value.trim()
    show(text && 'Still looking')
    if (!text) return
    try {
      const found = await search(text) // yours: gives an array of names, or fails
      if (mine === turn) show(found.length ? '' : 'Not in our list. Kept as typed.', found)
    } catch {
      if (mine === turn) show('No answer. Your word is kept.')
    }
  })
  const stop = () => { turn++; said.textContent = '' } // she has finished: a late answer opens nothing
  field.form.addEventListener('submit', stop)
  addEventListener('keydown', (event) => { if (event.key === 'Escape' && event.target === field) stop() }, true)
</script>
```

**Enter and Escape end the waiting.** Without the last three lines the list opens after she has sent her word or pressed Escape, and her next click, meant for the button, takes a suggestion instead ([observed](../probes/recipe-one-you-never-stocked-printed.mjs)). The Escape is heard on `window`, because the listener above hides it from the field.

The words have a line of their own, for the hint's reason: in `empty` they would lie over the button. The line keeps its height when blank, so that the button does not move under the pointer. Do not write “Still looking” as a disabled option either. Firefox leaves it out, and the other two count it as a result ([observed](../probes/recipe-one-you-never-stocked-late-waiting.mjs)).

The price is a list that blinks at every letter. While open it lies over what follows, as every such list does, and a click there takes a suggestion. A search that answers twice, from a cache and then the server, brings the fault back.

## Several words

Begin with a `textarea`, one word to a line. Enter makes a line, everything typed is sent, and there is no script to fail. Chips add suggestions and a button to remove each word. If those matter, let a script hide the `textarea` and draw its lines as chips, on a page with the kit's two files and the listener.

```html
<form id="batch" method="post" action="/batches">
  <div id="several">
    <label for="lines">Varieties</label>
    <textarea id="lines" name="variety" rows="4" aria-describedby="lines-hint"></textarea>
    <small id="lines-hint">One to a line.</small>
  </div>
  <template id="as-chips">
    <ul class="chips" aria-label="Varieties in this batch"></ul>
    <insufferable-combobox results="Results: {n}">
      <label>Add a variety <input id="one-more" list="stocked" aria-describedby="chips-hint"></label>
      <datalist id="stocked">
        <option value="Champion"><option value="Vranja"><option value="Pèsca"><option value="Mela cotogna">
      </datalist>
    </insufferable-combobox>
    <small id="chips-hint">Press Enter after each one. A name we have never stocked is welcome.</small>
    <p id="chips-said" role="status"></p>
  </template>
  <button>Add the batch</button>
</form>
<script type="module">
  // Runs `done` when the person takes a suggestion or presses Enter, and never when they only leave the field.
  // The field stands in a form or a dialog, where the element has had the key first.
  function onCommit(field, done) {
    field.addEventListener('change', (event) => { if (!event.isTrusted) done() })
    field.closest('form, dialog').addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.target !== field || event.defaultPrevented) return
      if (event.isComposing || event.keyCode === 229) return
      event.preventDefault()
      done()
    })
  }

  const lines = document.getElementById('lines')
  if (document.activeElement !== lines) swap() // never under someone who is writing in it

  function swap() {
    const several = document.getElementById('several')
    several.hidden = true
    several.after(document.getElementById('as-chips').content)
    const chips = lines.form.querySelector('.chips')
    const field = document.getElementById('one-more')
    const said = document.getElementById('chips-said')
    const words = () => [...new Set(lines.value.split('\n').map((line) => line.trim()).filter(Boolean))]

    function write(next) {
      lines.value = next.join('\n')
      chips.replaceChildren(...next.map((word, place) => {
        const item = document.createElement('li')
        const remove = Object.assign(document.createElement('button'), { type: 'button', textContent: '×' })
        remove.setAttribute('aria-label', `Remove ${word}`)
        remove.addEventListener('click', () => {
          write(words().filter((other) => other !== word))
          said.textContent = `${word} removed.`
          const left = chips.querySelectorAll('button')
          ;(left[place] ?? left[place - 1] ?? field).focus()
        })
        item.append(word, remove)
        return item
      }))
    }

    function take() {
      const word = field.value.trim()
      field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })) // or the open list stays, over the button
      field.value = '' // now, or leaving the field tells the same choice again
      if (!word) return
      const there = words().includes(word)
      said.textContent = there ? `${word} is already there.` : `${word} added.`
      if (!there) write([...words(), word])
    }

    onCommit(field, take)
    lines.form.addEventListener('submit', take, true) // a word still in the field goes too
    write(words())
    addEventListener('pageshow', () => write(words())) // Chromium gives the words back only now
  }
</script>
```

- **The `textarea` is still the answer.** Each chip is one of its lines, and only the `textarea` is sent. So the words outlive a script that comes late, a page the server sends back, and Back. Swap it for chips that hold the words themselves, and all three lose them ([observed](../probes/recipe-one-you-never-stocked-printed.mjs)).
- **The field where she types has no `name`.** A word still in it joins the others when the form is sent. With a name, Back returns nothing in WebKit ([observed](../probes/recipe-one-you-never-stocked-printed.mjs)). The server splits the one `variety` by line and drops the blanks, with chips or without.
- **Leaving makes no chip.** The [manual](../../../manual.md) says so too. With a chip made at each `change`, a click on the submit button, with a half-typed word in the field, makes the chip, which pushes the button away from the pointer, and sends nothing ([observed](../probes/recipe-one-you-never-stocked-specimen.mjs)).
- **Taking a word closes the list.** The element leaves it open after Enter on a word of her own. It would lie over the button, and the click meant to send would add a suggestion ([observed](../probes/recipe-one-you-never-stocked-printed.mjs)).
- **No `required` on the `textarea`.** The browser would judge it while the word is still in the field, send nothing, and say nothing, since the `textarea` is hidden ([observed](../probes/recipe-one-you-never-stocked-printed.mjs)). The server refuses an empty batch.
- **Enter never sends from this field**, even when it is empty. A person entering ten words will press it once too often, and in WebKit the browser's own list sometimes swallows one. Sending costs a Tab.

The element sends the same `change` for a choice as the browser does for leaving. `isTrusted` tells them apart, being false for an event made by a script. It was not meant for this, and tabularius already depends on it.

## Near misses

**“It must be one of yours.”** Use a `select`. It cannot be misspelt, and it holds without script. Change only when people know the middle of a name and not its beginning. Then keep the free field and add these lines, on the bare `datalist` or the kit's.

```html
<form method="post" action="/deliveries">
  <label>Grower <input id="grower" name="grower" list="growers" aria-describedby="exact" required></label>
  <datalist id="growers"><option value="Alberi"><option value="F.lli Neri (Alba)"><option value="Monti"></datalist>
  <small id="exact">Write the name exactly as the list has it.</small>
  <button>Save</button>
</form>
<script type="module">
  const grower = document.getElementById('grower')
  const growers = document.getElementById('growers')
  const judge = () => {
    const listed = [...growers.options].some((option) => !option.disabled && option.value === grower.value)
    grower.setCustomValidity(!grower.value || listed ? '' : 'Choose a grower from the list.')
  }
  grower.addEventListener('input', judge)
  addEventListener('pageshow', judge) // the browser may have restored a word
</script>
```

An unlisted word stays where it is, and only the sending is refused. Without script it is sent, so the server checks again. The lines refuse “monti” too, hence the hint. A reset button changes the word without an `input`, and the refusal outlives it. On such a form add `grower.form.addEventListener('reset', () => setTimeout(judge))`. The chips need the same, with `write(words())`. If the list is too long for the page, the page cannot judge. Let the server refuse, as in [It said no](./refused-and-corrected.md).

**“Take me to the file I half remember.”** The typed words are no answer, and the list holds places. A place has an address, and an option has none.

```html
<form role="search" action="/files">
  <label>Find a file <input type="search" name="q" value="insp"></label>
  <button>Find</button>
</form>
<h2>2 files for “insp”</h2>
<ul>
  <li><a href="/files/src/inspect/app.js">src/inspect/app.js</a></li>
  <li><a href="/files/src/inspect/find.js">src/inspect/find.js</a></li>
</ul>
```

The links give a new tab, an address to copy, Back with the results still there, and a page that works without script. In the combobox, Command with a click opened the file in the same tab, and Back found an empty field ([observed](../probes/recipe-one-you-never-stocked-find.mjs)). The links cost one key more: Tab, Tab, Enter against Down, Enter.

So the combobox serves as a *second* road, in a tool where those places already have links and people jump all day. Tabularius is one: its tree is the first road. With `onCommit`, read the name, empty the field, then follow the link that bears it; if none does, stay. Never go on leaving: a page may not [change under someone who only filled a field](https://www.w3.org/TR/WCAG22/#on-input) without having told them (read, level A).

**“What was that command called?”** A command has no address, so nothing is lost. The markup is in [What else can I do with this?](./what-else.md#the-faster-roads). It listens with `onCommit` too. With a bare `change`, a command typed in full runs when she only tabs away ([observed](../probes/recipe-one-you-never-stocked-printed.mjs)).

## What the script changes

The element takes `list` off the field, so that the browser's own suggestions do not cover its own. It writes `role="combobox"`, `aria-expanded`, `aria-controls` and, while an option is reached, `aria-activedescendant`. The focus never leaves the field. If the script arrives in the middle of a word, the word, the caret and the single value survive; if it never arrives, the browser's list remains ([observed](../notes/map/answers-suggestions-in-time.md)). Remove the element and `list` comes back, but the app must remove `role`, `aria-controls` and `autocomplete="off"`.

Where a chosen word stays in the field, Chromium and Firefox send `change` again on leaving. An app that saves on `change` must bear hearing the same word twice.

Drop the stylesheet or reorder the options, and the recipe holds. Give the `div` round the `textarea` a `display` of its own, and `hidden` no longer hides it. Take the `type` off the remove button, and it becomes the form's first submit button, so Enter in any other field presses the first cross (reasoned, from that same rule).

## The proof

[The specimen](./one-you-never-stocked.html) shows the word, the late list, the dialog, the chips and the strict list, each with what it heard and what it would send. The search with links has [its own probe](../probes/recipe-one-you-never-stocked-find.mjs). [One probe](../probes/recipe-one-you-never-stocked-printed.mjs) runs the code printed here, read from this file, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

| Do this | Expect | With the line taken out |
| --- | --- | --- |
| Type “Medlar”, Tab | Nothing sent, the word kept | |
| Type “Medlar”, click the button | Sent | With an `empty` line and no hint, nothing sent |
| In a dialog, type “ch”, Escape twice | The dialog closes, “ch” is kept | Without the listener, the field is empty and the dialog still open |
| With “Momo” in the list, compose “mo”, Down, Enter, accept “もも” (Chromium only; the others with a made-up key) | “もも” | Without the listener, “Momoもも” |
| Type “ch”, Down; the answer to “c” lands; Enter | Champion, nothing sent | Without the count of turns, “ch” is sent |
| Late: type “Medlar”, wait, click the button | Sent | With the words in `empty`, nothing sent |
| Late: type “ch”, Escape or Enter before the answer, then click the button | No list. “ch” is sent | Without the last three lines, a suggestion in the field, nothing sent |
| Chips: “Medlar”, Enter three times | One chip, nothing sent | |
| Chips: “c”, Enter, click the button | “c” is sent | Without the Escape, “Mela cotogna” is added and nothing sent |
| Chips: two words in the `textarea`, then the script; or Back after sending | Two chips, both sent | With the `textarea` replaced, both lost |
| Chips: “Quin”, click the button | “Quin” is sent with the rest | With every `change` taken, a chip and nothing sent |
| Strict: “Quince”, Save | Refused, “Quince” kept | |

**Unknown.** What installed Safari reports on the Enter that ends a composition, and whether that Enter also sends the form, even the plain one. Someone with a Japanese keyboard, writing down `keyCode` and `isComposing`, would settle it. How the browser's own list behaves in installed Chrome and Firefox, since no test here could drive it. What a screen reader says of “Still looking” at every letter, and of a chip added. Whether an input method or a screen reader minds the `input` that opens the late list.

## The view

Take the word as it is typed, and let the server ask about near duplicates. Use the bare `datalist` for a short list, and the kit's combobox when accents, the count or a list from a server matter. Use a `textarea` for several words until someone asks for chips. Use a `select` for “one of ours”, and links for a journey.

The person pays for a free field with an occasional misspelling. The writer of the page pays, for now, with a few lines that belong in the element. The kit owes five repairs:

- Leave alone the keys of a composition.
- Let Escape close the list and nothing more (ruled on 27 December).
- Let Enter on a word of her own close the list.
- When the *app* rewrites the list, keep the option a key has reached. If it is gone, let the next Enter close the list and do nothing else. When the *person* types on, let the option go, as today: the word is hers again. A [patched copy](../probes/recipe-one-you-never-stocked-repair.mjs) did this in the three engines.
- Forget the old options when the list closes. Today, if the app shortens a closed list, the next key raises an error.

With these the listener goes, and so does the need to empty the list at each letter.

Four things would change my mind. A tool where people clear such a field all day with Escape would argue for keeping that key. A second tool that must tell a choice from a leaving would argue for an event of its own, in place of `isTrusted`. People who press Enter on the empty chips field and wait for the batch to go would argue for letting it. And if a browser lets a suggestion be a link, the combobox could be the first road to a file.
