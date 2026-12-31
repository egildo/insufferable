# Which of these?

“Bake it or stew it? Tell me what each does.” The words that decide must stay in sight. “Vranja. I know it is there.” Thirty varieties laid out would only be in the way. One fact decides: **does the person read the answers in order to choose, or arrive with the word?**

| The person | The control |
| --- | --- |
| Compares, takes one | Radio buttons |
| Knows the word, takes one | `select`; with `size`, its list stays in view |
| Compares, takes several | A checkbox each |
| Knows the words, takes several of many | A `textarea`, or chips: see [I may type one you have never stocked](./one-you-never-stocked.md) |
| Says yes or no, sent on Save | One checkbox |
| Turns something on or off, now | A checkbox with `role="switch"`, outside the `form` element |
| Presses a command that stays down, like Bold | A button with `aria-pressed` |

There are two near misses. `select multiple` looks like a column of checkboxes, but one arrow key discards the set. Tabs look like a segmented control, which is radio buttons drawn as one bar, but they [show a passage](./place-answer-or-view.md) and send nothing.

## The document

```html
<form id="cooking" method="post" action="/batches">
  <fieldset role="radiogroup">
    <legend>How will you cook it?</legend>
    <p><label><input type="radio" name="cook" value="bake" required aria-describedby="bake-why"> Bake</label>
      <span id="bake-why">Two hours, unattended. Holds its shape.</span></p>
    <p><label><input type="radio" name="cook" value="stew" aria-describedby="stew-why"> Stew</label>
      <span id="stew-why">Forty minutes, stirred. Turns soft.</span></p>
  </fieldset>

  <p><label>Season <select name="season">
    <option>Autumn</option><option>Spring</option><option>Summer</option><option>Winter</option>
  </select></label></p>
  <p><label>Variety <select name="variety" required aria-describedby="gone">
    <option value="">Choose a variety</option>
    <option data-in="Autumn">Champion</option>
    <option data-in="Autumn Summer Winter">Vranja</option>
    <option data-in="Autumn">Bramley</option>
    <option data-in="Spring">Pink Lady</option>
    <option data-in="Winter">Belle</option>
  </select></label> <span id="gone" role="status"></span></p>

  <fieldset>
    <legend>What goes in?</legend>
    <label><input type="checkbox" name="add" value="sugar" checked> Sugar</label>
    <label><input type="checkbox" name="add" value="lemon"> Lemon</label>
  </fieldset>
  <p><label><input type="checkbox" name="remind"> Remind me to turn them</label></p>
  <button>Save</button>
</form>

<script>
{
  const form = document.getElementById('cooking'), { season, variety } = form.elements
  const gone = document.getElementById('gone'), [none, ...all] = variety.options
  let wanted = '' // what the person last chose; a rewrite must not overwrite it
  function offer(standing) { // standing: the answer the page opened with, kept even where the season disagrees
    variety.replaceChildren(none, ...all.filter((o) => o.value === standing || o.dataset.in.split(' ').includes(season.value)))
    variety.value = wanted
    const lost = variety.value !== wanted
    if (lost) variety.value = ''
    gone.textContent = lost ? `No ${wanted} in ${season.value.toLowerCase()}. Choose another.` : ''
  }
  function begin() { wanted = variety.value || wanted; offer(variety.value) }
  variety.addEventListener('change', () => { wanted = variety.value; gone.textContent = '' })
  season.addEventListener('change', () => {
    offer()
    variety.dispatchEvent(new Event('input', { bubbles: true })) // a script's write sends none, and others may be listening
  })
  // Not before: after Back the browser restores both answers, and needs the whole list to do it. So does a reset.
  addEventListener('pageshow', begin)
  form.addEventListener('reset', () => { wanted = ''; variety.replaceChildren(none, ...all); setTimeout(begin) })
}
</script>
```

The first `fieldset` has `role="radiogroup"` so that it can be [marked when it is refused](./refused-and-corrected.md#the-document). The `input` event tells a script that judges or sends the form that the variety has changed. Without it, “choose one” stays beside a chosen answer (observed).

The two that act at once have no `name`, so they are never sent. Each needs a script to do its work:

```html
<p><label><input type="checkbox" role="switch" id="pounds" autocomplete="off"> Weigh in pounds</label>
  <output for="pounds" id="weight">5 kg</output></p>
<p><button type="button" id="bold" aria-pressed="false">Bold</button> <span id="jar">Quince, October</span></p>

<script>
{
  const pounds = document.getElementById('pounds'), bold = document.getElementById('bold')
  pounds.addEventListener('change', () => { document.getElementById('weight').value = pounds.checked ? '11 lb' : '5 kg' })
  bold.addEventListener('click', () => {
    const on = bold.getAttribute('aria-pressed') !== 'true'
    bold.setAttribute('aria-pressed', on)
    document.getElementById('jar').style.fontWeight = on ? 'bold' : ''
  })
}
</script>
```

Without `autocomplete="off"`, [Back](./README.md#back) restores the tick and not the pounds. Without `type="button"`, Bold inside a form would save it. A switch whose change can be refused is a [press that waits for its answer](./did-it-take.md): put it back, and say why beside it (reasoned).

## The answers not touched

**When the season changes, the variety stays if it is still offered.** Otherwise the field empties, says why, and `required` stops Save. Remember what the person chose, not what the field last held: typing “su” passes through Spring on its way to Summer, and Vranja would be lost there.

**A saved pair that disagrees is left as it stands.** If the page opens on Spring and Vranja, nobody has touched them yet, so the script keeps both. The server checks the pair, as it must anyway: without script the list is whole.

**A `select` answers for the person.** Season sends Autumn even if nobody chose it. That suits a batch cooked in October. Where a guess would be a false answer, begin with an empty option, as Variety does.

**A radio group cannot be emptied again.** If “neither” is an answer, write it as one.

**An empty group sends nothing, not even its name. Nor does an unticked box.** The server must know what it asked.

## The proof

[Specimen](./which-of-these.html) and [probe](../probes/recipe-which-of-these-trial.mjs). What these controls send, keep and lose was observed in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, with one exception: under the kit's stylesheet, Chromium's `select multiple` keeps its set. ARIA in HTML [allows the switch role](https://www.w3.org/TR/html-aria/#el-input-checkbox) on a checkbox (read). Keeping it for what acts at once is our convention (reasoned).

Unknown: whether a screen reader speaks “No Vranja in spring”, also when typing only passes through spring; and how installed browsers and touch behave. An arrow on a closed `select` opened its list here, on a Mac. Elsewhere it may change the answer at once, as typing does.

## The view

Use the native controls, and a script only where one answer rewrites another. The app pays for that script. If the pairs are few, avoid it: one `select` with an `optgroup` for each season, and options such as “Vranja, winter”, cannot disagree with itself. Its price is repetition.

With the kit, a `fieldset` can take a class where its labels are its own children. [`class="choices"`](../../../src/components/choices.md) draws radio buttons or checkboxes as rows. [`class="segmented"`](../../../src/components/segmented.md) draws radio buttons as one bar, with no room for a description. The first group here wraps its labels in paragraphs, so it changes its markup first. The question does not change.

Firefox and WebKit keeping the set in `select multiple` would change my mind about long lists of several.
