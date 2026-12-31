# It said no. Let me see why, and fix it

She writes 25 crates and presses Add. The page refuses. She looks away to count them again, and when she looks back there is a red edge and no reason.

One fact decides how long the reason stays: **who knows that the answer is wrong?**

| Who knows | For example | The reason is true until | Who takes it away |
| --- | --- | --- | --- |
| The browser, from one answer | 25 crates, where 8 fit | that answer changes | a script that asks again at each `input` |
| The page, from two answers | Cook by comes before Picked on | either of them changes | the rule itself, listening on the whole form |
| The server, from the world | that name is already taken | the answer is a different one, or the world changes | the page, while the answer differs from the refused one. Only the server can say that the name is free again |

In all three the reason stands in the same place: on a line of its own under its question, after the hint.

**The near miss is the hint.** “Whole crates, from 1 to 8” is true before she answers and after. “Choose at most 8 crates” is true of one answer. So the error never replaces the hint, and both describe the field, the hint first. Turning the hint red tells her the rule, and not which part of it she broke.

## The document

```html
<style>
  .why { color: var(--ins-color-danger, #b3261e); }
  .why:not([hidden]) { display: block; }
</style>

<form id="batch" method="post" action="/batches">
  <p><label>Name <input name="name" required data-value-missing="Give the batch a name."></label></p>
  <p>
    <label>Crates <input name="crates" type="number" min="1" max="8" required aria-describedby="room"
      data-bad-input="Write the number in figures." data-value-missing="Say how many crates."
      data-range-overflow="Choose at most 8 crates." data-step-mismatch="Count whole crates."></label>
    <small id="room">Whole crates, from 1 to 8.</small>
  </p>
  <p><label>Picked on <input name="picked" type="date" min="2026-09-01" required></label></p>
  <p><label>Cook by <input name="cook" type="date" min="2026-09-01" required></label></p>
  <fieldset role="radiogroup">
    <legend>How will you cook it?</legend>
    <label><input type="radio" name="how" value="baked" required> Baked</label>
    <label><input type="radio" name="how" value="jam"> Jam</label>
  </fieldset>
  <p><label>Note (optional) <textarea name="note"></textarea></label></p>
  <button>Add</button>
</form>

<script>
{
  const form = document.getElementById('batch')
  const { picked, cook } = form.elements
  const agree = () => cook.setCustomValidity(cook.value && cook.value < picked.value ? 'Choose the day of picking, or a later one.' : '')
  form.addEventListener('input', agree)
  form.addEventListener('click', agree) // before each sending: Enter presses the button too
}
</script>
```

This much works alone. The browser stops the form, focuses the first wrong field, keeps every answer and lets the corrected form go. It says why in a bubble beside the first field only.

- **Write the whole rule in the hint**, before anyone is refused. “There is room for 8 crates” would explain 25 and say nothing of 1.5. A complete hint beside a red edge is already a reason that lasts. In a form of two or three fields it is enough, and you can stop here.
- **Mark the fewer of the two kinds**, required or optional, in words in the label. Here one question is optional.
- **Radio buttons are one question.** They need a `fieldset`, one for each group. Its `role="radiogroup"` is there because ARIA supports `aria-invalid` on that role and has [deprecated it on a single radio button](https://www.w3.org/TR/wai-aria-1.2/#radio) and on a plain group (read).
- **A segmented control starts with a choice.** Left empty and refused, it [shows no refusal](../map/answers.md#who-says-no-and-do-the-words-stay). If the question may arrive unanswered, use radio buttons.
- **The `data-` attributes are your own words**, one for each fault, named after the browser's [validity flags](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#dom-validitystate-badinput). Where there is none, the browser's words are used. Write them at least where there is a `pattern`, since the browser's sentence does not say what the pattern wants.

The small script is the rule that needs two answers. It blames the second, and only once that is filled in. It listens on the form, because a listener on the second field misses the repair of the first. It also runs at the click that sends, which Enter makes too, so that a value changed by a script is judged before it goes. If your code calls `requestSubmit()`, or the button stands outside the form, run the rule first (reasoned).

The first date can go into the second's `min` instead, if it is written only when it changes. Written at every `input`, it [empties a date being typed](../probes/recipe-refused-and-corrected-date.mjs) in Chromium (observed). I would still keep the rule: `min` holds one limit, so the field's own is lost, and between numbers it moves the steps, so that from 1.5 to 3 is [refused](../probes/recipe-refused-and-corrected-pair.mjs) (observed).

## The change

This script goes once at the end of the page and serves every form in it.

```html
<script>
{
  const told = new Set() // questions refused on this page. A question is a field, or the fieldset of its radio buttons
  const server = new Map() // question -> the answer a server refused, and its words
  const faults = ['badInput', 'valueMissing', 'typeMismatch', 'patternMismatch', 'tooShort', 'rangeUnderflow', 'rangeOverflow', 'stepMismatch']
  let count = 0

  const questionOf = (field) => field.type === 'radio' ? field.closest('fieldset') : field
  const fieldOf = (question) => question.matches('fieldset') ? question.querySelector('[type=radio]:enabled') ?? question.querySelector('[type=radio]') : question
  const answerTo = (question, data) => String(data.getAll(fieldOf(question).name).map((part) => part instanceof File ? [part.name, part.size] : part))
  // The element that holds the words: the last one described, if it is a .why, or a new one. It is emptied, never removed.
  const noteOf = (question) => {
    const ids = (question.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean)
    const last = document.getElementById(ids.at(-1))
    if (last?.matches('.why')) return last
    const note = Object.assign(document.createElement('small'), { id: `why-${++count}`, className: 'why' })
    const label = question.closest('label') ?? question
    if (question.matches('fieldset')) question.append(note)
    else (last && last === label.nextElementSibling ? last : label).after(note)
    question.setAttribute('aria-describedby', [...ids, note.id].join(' '))
    return note
  }
  // Says why the present answer is refused, or that it no longer is.
  const tell = (question) => {
    const field = fieldOf(question)
    const own = field.willValidate && field.dataset[faults.find((fault) => field.validity[fault])]
    const refused = server.get(question)
    const same = refused && refused.answer === answerTo(question, new FormData(question.form))
    const why = (told.has(question) && (own || field.validationMessage)) || (same ? refused.words : '')
    const note = noteOf(question)
    if (note.textContent !== why) note.textContent = why
    note.hidden = !why
    if (why) question.setAttribute('aria-invalid', 'true')
    else question.removeAttribute('aria-invalid')
  }
  // `sent` is the FormData that the server judged. The field may hold something else by now.
  const refuse = (field, words, sent) => {
    const question = questionOf(field instanceof RadioNodeList ? field[0] : field)
    server.set(question, { answer: answerTo(question, sent), words })
    tell(question)
  }
  const tellAll = (form) => {
    const marked = [...form?.elements ?? []].filter((question) => question.matches('[aria-invalid=true]') && !told.has(question) && !server.has(question))
    if (marked.length) { // by the server. Its answers are read from the HTML, because the browser may already have put later ones in the fields
      const outside = [...form.elements].filter((field) => !form.contains(field) && !field.matches('fieldset'))
      const html = [form, ...outside].map((element) => element.outerHTML).join('')
      const sent = new FormData(new DOMParser().parseFromString(html, 'text/html').forms[0])
      for (const question of marked) refuse(question, noteOf(question).textContent, sent)
    }
    for (const question of new Set([...told, ...server.keys()])) if (question.isConnected && question.form === form) tell(question)
  }

  document.addEventListener('invalid', ({ target }) => {
    const question = questionOf(target)
    told.add(question)
    tell(question)
  }, true)
  document.addEventListener('input', ({ target }) => tellAll(target.form))
  document.addEventListener('reset', ({ target }) => setTimeout(() => { // the old answers are back only after the event
    for (const question of told) if (question.form === target) { told.delete(question); tell(question) }
    tellAll(target)
  }))
  addEventListener('pageshow', () => { for (const form of document.forms) tellAll(form) })
}
</script>
```

Each question gets one `<small class="why">` at its first refusal, named last in `aria-describedby`. The style at the top gives it its own line. On repair the script empties the element, hides it and removes `aria-invalid`. The reference may stay, since an empty element describes nothing. Forgetting to empty it is the usual fault: a hidden element with words in it still describes the field.

**When the server says no**, it sends the page back with the answers, a title that begins “Not saved”, and the same markup:

```html
<p>
  <label>Name <input name="name" required value="Orchard row 3" autofocus aria-invalid="true" aria-describedby="name-why"></label>
  <small id="name-why" class="why">That name is already in the notebook.</small>
</p>
```

If there is a hint, its `id` comes first. For radio buttons both attributes go on the `fieldset`, and the words come last inside it.

The script finds the mark and compares. “Orchard row 4” clears the mark and the words. “Orchard row 3” brings them back. Neither stops the form, because somebody may have freed the name since. Do not use `setCustomValidity` for a server's reason: unless something clears it, the corrected name is [never sent](../probes/recipe-refused-and-corrected-server.mjs) (observed).

**An app that sends by `fetch`** keeps the script in a file, here `refuse.js`, without its outer braces and with `export` before `const refuse`. The listener that sends, waits and survives a lost reply is in [Did it take?](./did-it-take.md#the-document) Do not write another beside it, or each press is sent twice. There a refusal also names the field, `{ "field": "name", "words": "That name is already in the notebook." }`, and the script becomes a module with two more lines:

```js
import { refuse } from './refuse.js' // first in the script
if (!answer.ok && reply.field) refuse(form.elements[reply.field], reply.words, body) // after `words = reply.words`
```

The third argument is what the server judged, read before the wait. If she has typed another name meanwhile, no words appear beside it, since nobody has refused that one; the status still says them. If they do appear, focus the field. For radio buttons, the name of the group is enough.

## The interaction

| She | The page |
| --- | --- |
| leaves a wrong answer, before any Add | says nothing, and nothing moves. The kit turns the edge red |
| presses Add, or Enter | marks every refused question and writes its reason; focus goes to the first |
| looks away and back | is as she left it |
| types 1.5 over 25 | drops the reason at 1, a good answer, and says “whole crates” at 1.5 |
| types 5 | takes the reason and the mark away. The hint stays |
| makes it wrong again | says why at once, with no second Add. A name that only the server refused, once emptied, waits for Add |
| repairs the first date | clears the reason under the second |

**Words appear only at a refusal.** If they came when a field is left, they would push the button down under the pointer: pressing Cancel after a wrong email [did nothing](../probes/recipe-refused-and-corrected-who-speaks.mjs) in the three engines (observed).

**Under the question, not above it.** Here the reason goes while she is typing, and words vanishing above the field would move it under her hands (reasoned). GOV.UK puts them [between the hint and the field](https://design-system.service.gov.uk/components/error-message/) (read). The price is that a phone's keyboard or the browser's suggestions [may cover them](https://adrianroselli.com/2017/01/avoid-messages-under-fields.html) (read).

**If your form has a reset button**, the script then drops the browser's reasons and the page's, and a server's returns with the answer it refused. The event comes before the values change, hence the `setTimeout`. The printed form has none, because [undo does not bring her answers back](./let-me-have-it-back.md); the specimen has one, to show this.

## What breaks it

The questions may come in any order. The hint may stand above its field, inside the label or under several fields. A script may insert the refused form later. These break it:

- **Radio buttons outside a `fieldset`, or two groups in one.** The question, or the second of the two groups, gets no `aria-invalid` and no lasting words. Only the bubble and the kit's red rings remain.
- **A field changed by a script**: filled, emptied or disabled. The browser [sends no `input`](./README.md#what-a-script-changes-in-silence) for that, so the old reason stays. Dispatch one after the change, as [Which of these?](./which-of-these.md#the-document) does when a season empties the variety.
- **Two fields with one name**, as in repeated rows. Editing one drops the server's reason beside the other. Name the rows apart, `tree[0]` and `tree[1]`.
- **`checkValidity()` called only to know**, to enable a button or save a draft. It writes every reason, though nobody was refused. Ask `form.matches(':valid')` instead.
- **A server's message without the class `why`.** It is taken for a hint and never leaves.
- **A required field nobody can see**, in a closed panel. The form [does not go, and the page may say nothing](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#interactively-validate-the-constraints) (read).
- **`aria-invalid` on a `fieldset` of checkboxes.** The script knows a `fieldset` of radio buttons only, and stops with an error at this one. Mark the boxes themselves. In a segmented control the words would land inside the row of segments, like one more choice: another reason to use radio buttons there (both read in the script).
- **“At least one of these”, with checkboxes.** HTML has no such constraint. Put a rule of your own on the first box, as for the dates (not tried).

Without script the browser still refuses each wrong answer, but two dates in the wrong order are sent. The server checks everything again in any case.

## The proof

[The specimen](./refused-and-corrected.html) has every kind of required answer, and the server's reply. [One probe](../probes/recipe-refused-and-corrected-specimen.mjs) runs it, the code printed here and the cases on which an earlier version failed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. All observed:

| Tried | Result |
| --- | --- |
| Add, on nine empty questions | Nine marks, nine reasons, focus on the first. One reason for three radio buttons |
| 25, 1.5, empty, 5 in Crates | Three different reasons, then none |
| First date repaired | Both clean, and the form goes |
| Dates crossed by a script, then Add | Refused before sending |
| The refused name changed, then typed again | The reason goes, then returns |
| A corrected name restored by reload or [Back](../probes/recipe-refused-and-corrected-back.mjs) | No reason beside it |
| The name changed while the server was answering, in the joined listener | No reason beside the new name. The refused one, typed again, has it |
| A refused field disabled, or its row removed | The reason goes, and the script goes on |
| The hint after, inside or above the label, or shared; with the kit and without | The reason is under its own field, and never part of its name |
| Controls: no recheck on `input`; no rule at the click; no comparison with the refused name; the present name compared, not the one sent | Each fails where it should |

In Chromium's accessibility tree the hint comes before the reason, and the radio buttons' reason describes their group. The focused button itself carries none.

**Is the lasting reason a duty?** Not in so many words. WCAG asks that the error be [described in text](https://www.w3.org/TR/WCAG22/#error-identification), and its explanation says the browser's own message [meets this](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html#user-agent-native-html-form-validation) in most combinations of browser and screen reader. Then it lists the faults: the message may vanish, may not grow with zoom, is usually generic, and shows one error at a time. A second criterion asks for [a suggestion](https://www.w3.org/TR/WCAG22/#error-suggestion) where one is known, and there your own words can become a duty (read).

**Unknown.**
- What VoiceOver and NVDA say of the bubble, of the reason, and of a radio group's reason. One refused form, heard in both, would settle it.
- Whether a reason is heard when `refuse` runs and the focus is already in that field.
- How long installed browsers keep the bubble. In headless Chromium it was still there after thirty seconds, and it goes at the first letter.

## The view

Write the whole rule in the hint, always. Add the script when several answers can fail at once, when two must agree, or when a server can refuse. Keep the browser's bubble: it comes with the focus, and it still works if the script fails.

The writer pays some sixty lines, once for each app. The reader pays a repetition. At the first field the bubble says nearly the same thing in the browser's words, perhaps in another language, and in Chromium it covers the lasting reason until she types.

The kit should not draw this yet. It gives the red edge, and the look of the words is two lines of the app's. If two of the author's tools copy the script unchanged, it has earned a module.

Two things would change my mind. If both screen readers read the bubble in full and could return to it, the script would be a courtesy for the eye, and short forms could do without it for good. If the repetition confused people, I would cancel the bubble and take on what it does now: the focus, and saying the reason aloud.
