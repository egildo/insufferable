# I pressed it. Did it take?

She presses *Add the batch*. Nothing seems to happen, so she presses again. Are there two batches now?

Three questions decide what to build, in this order.

- **Does the press send, or change something here?** *Add* sends, so its button needs a `name`. *Show last year* only changes the page, so it needs `type="button"`, and the server never hears of it.
- **Would a second arrival do a second thing?** This is the near miss. *Add the batch* and *Save the batch* look alike. Saving the same words over the same batch twice leaves one batch. Adding twice leaves two, so an addition carries a key by which the server knows it again. Before adding a key, see whether the request can name the result instead of the step: “place 3” arrives twice without harm, “up one” does not (reasoned).
- **Does the page know what happened?** The server may have refused, or it may not have been heard from. “Not added” is true only of the first.

The page alone cannot settle the second. A script can stop a finger that presses twice, but some browsers send one press again by themselves when a connection closes, and never tell it ([below](#the-proof)).

## The document

```html
<h1>The harvest</h1>
<form id="batch" action="/batches" method="post">
  <input type="hidden" name="key" value="k-1" autocomplete="off">
  <p><label>Fruit <input name="fruit" required></label></p>
  <p><label>Kilos <input name="kilos" inputmode="decimal" required></label></p>
  <button name="do" value="add">Add the batch</button>
  <button name="do" value="label">Add it and print a label</button>
  <button type="button" id="last" aria-pressed="false">Show last year</button>
</form>
<p id="said" role="status"></p>
<p id="year" hidden>Last year: 14 batches, 61 kg.</p>

<script>
{
  const [form, said, last, year] = ['batch', 'said', 'last', 'year'].map((id) => document.getElementById(id))
  const { key, fruit, kilos } = form.elements
  let waiting = false
  let typed = false // has she written anything since the last press?
  let next // the key for the next batch, kept from a yes until she writes again

  form.addEventListener('input', () => { typed = true })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (waiting) return
    waiting = true
    if (next && typed) [key.value, next] = [next, null]
    typed = false
    const button = event.submitter
    const to = button?.getAttribute('formaction') ?? form.getAttribute('action')
    const body = new URLSearchParams(new FormData(form, button)) // the pressed button's name too
    const what = `${fruit.value}, ${kilos.value} kg`
    said.role = 'status'
    said.textContent = `Adding ${what}…`
    button?.setAttribute('aria-busy', 'true') // the kit draws a ring for this. Nothing else depends on it
    let words, yes
    try {
      const answer = await fetch(to, { method: 'POST', body, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10_000) })
      const reply = await answer.json()
      words = reply.words
      yes = answer.ok && words
      if (answer.ok) next = reply.key
      else if (reply.key) key.value = reply.key
    } catch {} // lost, late or unreadable: there are no words
    if (!yes) said.role = 'alert' // refused, or not known: this one interrupts
    said.textContent = words || `We could not tell whether ${what} was added. ` + (typed
      ? 'The form now holds something else. Look in the list before you send that.'
      : 'Press again: it will not be added twice.')
    button?.removeAttribute('aria-busy')
    waiting = false
  })

  last.addEventListener('click', () => {
    year.hidden = !year.hidden
    last.setAttribute('aria-pressed', String(!year.hidden))
  })
}
</script>
```

- **Without the script it works.** The button pressed sends its `name` and `value`, and the other sends nothing. Enter in a field presses the [first submit button](./README.md#enter-in-a-form), so put the harmless one first.
- **A button with no `type` submits,** and with a `command` as well [it does neither thing](./README.md#a-button-says-what-it-is). The third type, `reset`, is in [Take it away](./let-me-have-it-back.md#undo-belongs-to-whoever-wrote-last).
- **The key** is written by the server, new and random in each page it sends. It names one batch, whichever button sends it. `autocomplete="off"` stops Firefox from putting a used key back after a reload (observed).
- **The status is on the page from the start**, empty. Where the news goes afterwards is in [Tell me what happened](./tell-me-what-happened.md). A yes is a status and waits its turn. A refusal, and “we could not tell”, become an alert just before their words arrive, because the next act rests on them. How a screen reader takes a line that changes its role is unknown.

## What the server does

Store the key in the same row as the batch, in a column that must be unique. Then the batch and its key are written together or not at all (reasoned).

| What arrives | What the server does | What it answers |
| --- | --- | --- |
| A new key | Adds the batch | “Added: Quince, 9 kg.” |
| A new key, with a wrong answer | Nothing. The key stays unused | 422 and the reason |
| A key it has, with the same fields | Adds nothing. If the first is still being worked on, it waits for it. If this button asks for something more, such as a label, it does that, once | A yes: “Added once: Quince, 9 kg. To add another like it, write it again.” It names the label too, if it prints one |
| A key it has, with other fields | Nothing | 409, a new key, and “Not added yet: Quince, 8 kg. This form has already added Quince, 9 kg. Press again to add this one too.” |

**The button is not one of the fields it compares.** If the answer to *Add the batch* is lost, she may press *Add it and print a label* instead. A server that compared the button would refuse Quince, 9 kg because of Quince, 9 kg, and her next press would add a second (observed).

To the script it answers in JSON: `words`, and `key`. If one answer was refused, `field` names it, so that the reason can stand beside it too: [It said no](./refused-and-corrected.md#the-change) has the two lines to add. After a yes the key is for the next batch, after a 409 for this one. To a plain form, a yes is a redirect (303) to a page that says the words, so that a reload adds nothing. A no is the same page again, with the words, her answers and the key: after a 409 the new one, otherwise the one that came.

**It sends `words` only when it knows.** An error page from something in between has none, and the script then says that it could not tell.

The last row is for a correction. She adds 9 kg, the answer is lost, she writes 8. A server that looked only at the key would drop the 8. A page that made a new key for each change would add both, and not say so. Asking costs one more press, which a quick double click gives before she has read the question (reasoned).

## What happens

| She | The page | The server has |
| --- | --- | --- |
| presses with a field empty | The browser refuses. Nothing is marked busy | nothing |
| presses, then presses again, or presses the other button | “Adding Quince, 9 kg…” The later presses are ignored | one batch |
| double-clicks, and the answer comes between the clicks, or presses again later, having written nothing | “Added once: Quince, 9 kg. To add another like it, write it again.” | one: same key, same fields |
| writes Quince, 9 kg again, for a second crate, and presses | “Added: Quince, 9 kg.” | two |
| types Medlar while it waits | “Added: Quince, 9 kg.” Medlar stays in the field, and the next press adds it | one, then two |
| hears nothing, because the connection closed | “We could not tell whether Quince, 9 kg was added. Press again: it will not be added twice.” | one; still one after the next press |
| waits ten seconds | the same words, and the button works again | perhaps one |
| types Medlar while it waits, and then hears nothing | “We could not tell whether Quince, 9 kg was added. The form now holds something else. Look in the list before you send that.” | perhaps one. Another press sends Medlar, not the quince |

**A key is used up by a yes, and changed when she next writes in the form.** The server cannot tell the second click of a double click from a second crate just like the first: the two requests are the same. Only the page can, because for the crate she wrote something. Changing the key at the yes itself lets the second click add another batch. Changing it only when the fields differ loses the second crate (both observed). The price is hers when she wants the same again and only presses: she is told to write it.

**The guard is one word, `waiting`.** It is set in `submit`, after the browser's own checks. `disabled` drops the focus, and set too early it loses the name of the button; `aria-busy` and `aria-disabled` [stop nothing](../notes/recipes/did-it-take-second-press.md) (observed). Its price is that the other button is ignored too. So the sentence names what is being done.

**The focus stays on the button** when she works by key. After a click, WebKit never put it there; [Put me back where I was](./put-me-back.md) has the cures.

**Send the form's page with `Cache-Control: private, no-cache`, not `no-store`.** The second gives Back a fresh key. Without script, when the answer was lost and she went Back and pressed again, that made two batches in Chromium and Firefox. With the first there was one (observed). `private` also keeps a shared cache from giving two people one key (reasoned).

## The words for each state

HTML has no element for refused, stopped or not known. Each is a sentence.

| State | Say | Beware |
| --- | --- | --- |
| Waiting | What is being done, to what | `aria-busy` on a button only sets a flag. We found no evidence that a screen reader says it |
| Partly done | “3 of 12 labels”, with `<progress value="3" max="12">` | No `value` means unknown. `value="0"` means none yet |
| Refused | “Not added”, and why | Only on the server's word |
| Not known | That we could not tell, and whether pressing again is safe | If the server knows no key, say “Reload the page and look in the list before adding it again” |
| Stopped | “You stopped waiting. It may still be added” | Giving up in the page [does not stop the server](../notes/recipes/did-it-take-wire.md) (observed) |

Practical-pig shows the third row used for the fourth. When its server does not answer, Undo says “Nothing put back” (read, `undo()` in `app/pick.html`).

**A Stop button** must say what it stops. Practical-pig's asks the server to stop the work, which is a second request. One that only stops the waiting adds little to the time limit, so the code above has none. Where the wait is long, put a `type="button"` beside the others, `hidden` except while waiting. Let it and a `setTimeout` abort one `AbortController`, in place of `AbortSignal.timeout`. Before it disappears, move the focus to the button that sent (observed).

The ten seconds are a [rule of thumb](https://www.nngroup.com/articles/response-times-3-important-limits/) (read). Allow more where the work is slow.

## The list beside the form

If the page also lists the batches, the list goes stale at each yes, and whenever the page could not tell. Either read it again before the words send her to it, with the script of [Is this what I asked for?](./what-i-asked-for.md), or let each answer bring its row, as [Tell me what happened](./tell-me-what-happened.md#an-addition-with-a-key) does.

## “Why is this grey?”

This is about a button. An unavailable radio button is [`disabled`](./the-day.md#she-is-looking-for-it), because arriving there chooses it.

First try not to make it grey. Let her press, and say why not. [GOV.UK](https://design-system.service.gov.uk/components/button/) also advises against disabled buttons unless research supports one (read). When it must look unavailable, keep it reachable and write the reason where everyone sees it:

```html
<button type="button" id="send" aria-disabled="true" aria-describedby="why">Send to the printer</button>
<span id="why">The printer is switched off.</span>

<script>
{
  const send = document.getElementById('send')
  send.addEventListener('click', () => {
    if (send.getAttribute('aria-disabled') === 'true') return
    // send it
  })
}
</script>
```

The attribute stops nothing, so the handler asks. Nor does it change the look: the kit's stylesheet does, and a page without it needs a rule for `[aria-disabled="true"]`. When the printer comes on, the app sets the attribute to `false` and empties the reason, since hidden words still describe the button (observed). [Hidden, held, disabled](./README.md#hidden-held-disabled) sets the attributes side by side.

## With the kit

Link its [stylesheet](../../../README.md) and the markup above needs no change. The kit draws the ring and keeps the button's width. Three things need care.

- **Write `type="button"`** on a chip's button, and on the buttons of a toolbar, the tabs and a sortable column, whenever they stand in a form. There [a button with a `command` and no type is dead](../map/working.md#did-it-take-and-am-i-still-on-the-button) (observed). The tabs and the table write the type once their script is there, and so does a toolbar on its toggle and disclosure buttons; until then a bare one without a `command` sends the form. A plain toolbar button and a chip are yours to write.
- **Do not add `aria-disabled` to a busy button.** It stops nothing, and on a solid button the ring's arc fades to 1.06:1 in light (observed).
- **Put a busy button's words in a `span`.** In forced colours, emulated, words written bare show under the ring: in Chromium always, in Firefox while the button has the focus (observed).

## What breaks it

- A second guard on `click`. The browser then refuses the form and the button stays dead.
- Reading the form after disabling anything in it.
- A key made from the contents. Two equal batches become one (reasoned).
- A field filled by the app's own script, which fires no `input`. After a yes, the next press meets “Not added yet” (observed), or “Added once” if the fields are equal. Dispatch an `input` event with it.
- Back. In Chromium and Firefox it can bring back a used key, `autocomplete` or not. A new batch then meets “Not added yet”, and an equal one “Added once”, although she has written it. Doing what the words say adds it (observed).
- A photograph. `URLSearchParams` leaves the picture behind, and the page still says “Added” (observed). Give the form `enctype="multipart/form-data"`, send the `FormData` itself, and allow more than ten seconds.
- A name in Hebrew or Arabic. The kilos are drawn on the wrong side of it. U+2068 before the name and U+2069 after it cure that, here and in the server's words (observed with Hebrew).

A new text field changes nothing in the page, but the server must compare it with the others. A third submit button goes to its own `formaction`, if it has one.

## The proof

[This page's code, as printed](../probes/recipe-did-it-take-lead.mjs), ran against a server that keeps its half, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Everything in *What happens* was observed there. The controls failed as they should: a new key at every yes, a server that knows no key. [A second probe](../probes/recipe-did-it-take-break.mjs) repeats the breaks a stranger found in the first version of this code, on that version and on this one. [The specimen](./did-it-take.html) shows the same moments with an imitation server, and has [its own probe](../probes/recipe-did-it-take-specimen.mjs).

**One press, when the connection closed before any answer** ([observed](../probes/recipe-did-it-take-wire.mjs)):

| | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Posts received, connection used before | 2 | 10 | 1 |
| Posts received, fresh connection | 1 | 10 | 1 |

HTTP says a client [should not](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) repeat such a request unless it knows that this is safe or that the first was never applied. Some guess (read). [Chromium's source](https://github.com/chromium/chromium/blob/main/net/http/http_network_transaction.cc) repeats after a dropped HTTP/1.1 connection only if it was already open, and [Firefox's](https://github.com/mozilla-firefox/firefox/blob/main/modules/libpref/init/all.js) sets a limit of ten attempts (read).

The key follows an [Internet-Draft](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/) for a header named `Idempotency-Key`, which is not yet a standard. I put it in a field, because a form without script can send no header. The draft would answer 409 to a repeat that arrives during the work. I make it wait, since after a silent repeat the person who pressed once would read the refusal.

**Unknown.**

- Whether installed browsers repeat a post as these did. Run `SERVE=1 node recipe-did-it-take-wire.mjs` in `probes`, open the address it prints, press Save once and read the count.
- What VoiceOver and NVDA say of a busy button, and of a sentence repeated word for word. One lost answer, pressed twice, would settle both.
- How often two equal batches follow each other in real work. If often, empty the fields at each yes, unless she has typed on, so that she must write.
- HTTP/2, HTTP/3 and proxies.

## The view

I recommend `type="button"` on every button that does not send, a key in every form that adds something, and in the page one flag and one sentence. The server pays most: a column, and an answer for each row of its table. The writer pays some thirty lines for each app. She pays one extra press when a lost answer is followed by a correction, and must write again what she wants twice.

For a tool on one machine, where adding twice is seen at once and easily undone, the flag and the honest sentence are enough, provided the sentence does not promise that pressing again is safe.

The key earns its place even if installed browsers never repeat a post, because people press again after a lost answer. What would change my mind is an app whose additions can each be recognised without one, by a number the person writes or a name that must be unique. There the thing itself is the key.
