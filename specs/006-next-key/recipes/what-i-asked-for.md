# Is this what I asked for?

She asks for Ada's batches, then for Bruno's. Bruno's list arrives, then Ada's. Now she is reading Ada's under Bruno's name. Or the page is empty: has Bruno picked nothing, or did the list not arrive?

Two facts decide what the page may show.

- **Is this the newest question?** An answer to an older one is dropped. A count tells, as in tabularius's `fill()` (read). Cancelling the request would spare the server; the comparison protects her.
- **Do the rows below answer the same question?** When Ada is asked for again, her rows may stay, and if the reading fails the words say they are from before. When Bruno is asked for, Ada's rows go at once. The price is a blank.

**The near miss** is [I pressed it. Did it take?](./did-it-take.md) There a press changes something, and a second one may change it twice. Here nothing changes, so asking again is always safe, and only the newest answer matters.

## The document

```html
<h2>Who picked what</h2>
<form id="find" action="/picked">
  <label>Picker <select name="picker"><option>Ada</option><option>Bruno</option></select></label>
  <button>Show</button>
</form>
<p id="state" role="status"></p>
<div id="rows"></div>

<script>
{
  const [find, state, rows] = ['find', 'state', 'rows'].map((id) => document.getElementById(id))
  let latest = 0
  let shown // whose batches are below

  find.addEventListener('submit', async (event) => {
    event.preventDefault()
    const mine = ++latest
    const picker = find.elements.picker.value
    if (picker !== shown) [shown, rows.innerHTML] = [null, '']
    state.textContent = `Reading ${picker}'s batches…`
    let list = null
    try {
      const answer = await fetch(`/picked/rows?${new URLSearchParams({ picker })}`, { signal: AbortSignal.timeout(10_000) })
      if (answer.ok && !answer.redirected) list = (await answer.text()).trim()
    } catch {}
    if (mine !== latest) return // a newer question has been asked
    if (list === null) {
      state.textContent = shown ? `We could not read ${picker}'s batches again. These are from before.`
        : `We could not load ${picker}'s batches. There may be some. Press Show to try again.`
      return
    }
    [shown, rows.innerHTML] = [list && picker, list] // an empty list leaves nothing to keep
    state.textContent = list ? `${picker}'s batches, as of now.` : `${picker} has no batches yet.`
  })
}
</script>
```

*Show* also serves as Try again. It never leaves, so the focus is safe.

Without script the form is a plain search: `/picked` answers with a whole page, and the address says who was asked for. The script asks `/picked/rows` for the rows alone, and an empty answer means none. With one address for both, a browser may bring the bare rows back as the page (reasoned).

## What happens

| She asks | The words | The rows |
| --- | --- | --- |
| for Ada | “Reading Ada's batches…”, then “Ada's batches, as of now.” | Ada's |
| for Ada, then Bruno, and Ada's answer comes last | “Bruno's batches, as of now.” | Bruno's |
| for Ada again, and it fails | “We could not read Ada's batches again. These are from before.” | Ada's, the old ones |
| for Bruno, and it fails | “We could not load Bruno's batches. There may be some. Press Show to try again.” | none |
| for Bruno, who has none | “Bruno has no batches yet.” | none |

**“No batches yet” is not “We could not load them”.** Drawn in the same dashed box they differ only in their words, and the wrong one tells her that her work is gone. So a reading that failed must never reach the sentence for an empty list.

**Nor is every 200 a list.** When her session has ended, a redirect may bring a sign-in page. Without `redirected` it stood there as Ada's batches (observed).

Two more kinds of nothing are not late. A search that finds nothing keeps her words in the field. A list she may not see says whom to ask. [The map](../map/reading.md#why-is-there-nothing-here) sets the four side by side.

## With the kit

A [skeleton](../../../src/components/skeleton.md) can hold the space, but says nothing: put the sentence beside it, let the script draw it, and take it away on failure too. [Empty](../../../src/components/empty.md) draws every kind of nothing alike, so the app chooses the sentence.

## The proof

The code above, [as printed](../probes/recipe-did-it-take-lead.mjs), did everything in the table in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The probe is shared with *Did it take?* and this is its fourth block. Without the comparison of questions, Ada's rows stood under Bruno's name; without the question about a redirect, the password field stood in the list. [The specimen](./did-it-take.html) shows it with a slow answer, an empty one and a failure.

**Unknown:** whether a screen reader says a state that is replaced half a second later. One quick pair of questions, heard, would settle it.

## The view

Count the questions, and say which nothing it is. The writer pays some thirty lines, and the reader a blank when the question changes. What would change my mind is people who lose their place at that blank: then keep the old rows, dimmed, under a sentence that names whose they are.
