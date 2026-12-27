# Did it take? The specimen and its trial

## The answer

A native page with a short script keeps the promises in Chromium, Firefox and WebKit: one request per Save, the pressed button's own value, a retry that does the work once, an old answer dropped. The first to break is "the focus stays on Save": in WebKit a click never puts it there. Keyboard presses keep it in all three.

[The specimen](../../recipes/did-it-take.html), [the probe](../../probes/recipe-did-it-take-specimen.mjs).

## What I saw

**observed** unless marked, Playwright chromium 153.0.8010.12, firefox 155.0, webkit 26.6, alike unless said.

- **Three types.** Print sends `do=print`, Discard `do=discard`. Enter in the text field, or on a checkbox, sends Print. Toggle and reset send nothing. Control: a toggle without `type` submits. **read**: in HTML, a [button](https://html.spec.whatwg.org/multipage/form-elements.html#the-button-element) with no `type` submits unless it has `command` or `commandfor`, or sits directly in a `select`.
- **Second press.** Double click, Enter twice, click then Space: one request each. Name and width hold. With the flag removed the count rises above one, yet the note is still saved once, because the key repeats. The flag stops the second request; the key, the second effect.
- **WebKit focus.** After a click the focus is on `body`, before, during and after. So Space after a click never reaches Save there.
- **Outcomes.** The status sentence changes with each. No `aria-busy` stays. Control: a fresh key on retry saves twice.
- **Lost, edited, saved** is two saves. For an order that would be two orders.
- **Stop waiting.** The server saves all the same, and the late answer is ignored by `Promise.race`; control: without the stop, it lands. The focus falls to `body`. I did nothing about it. In Chromium and Firefox the next Tab goes onward, to the radios of the old answer.
- **Toolbar.** Bold with `type="button"` sends nothing, does nothing before the module and toggles after. Control: without `type` it submits before and is dead after.
- **Old answer.** Bruno's list stays. Control: Ada's arrives under Bruno's choice. Failure and empty both clear `aria-busy`. "Try again" removes itself and the focus falls to `body`.
- **Grey button.** Tab reaches it (Option+Tab in WebKit), a press changes nothing, Chromium's tree has the reason. A reason merely hidden stays in the description; empty it, or drop `aria-describedby`.
- **Script off.** Print and Discard are whole; only the address says what arrived. Save posts the note to the page itself, where nothing keeps it; a double click posted twice in Firefox, once in the others, against a fast local server. Bold, the toggle and the list do nothing, and the grey button stays grey.
- **Reduced motion, 390 px.** The ring stands still and the sentence says "Saving". No sideways overflow. No fault seen.
- **Opened from the disk.** Chromium and WebKit block the toolbar module, so Bold is dead. Save works.

## What surprised me

- **A kit fault.** A busy button whose word is in a `span` has no name, in all three engines. [button.css](../../../../src/components/button.css) hides children with `visibility: hidden`, and [button.md](../../../../src/components/button.md) recommends the `span` for forced colours. Bare words keep the name.
- Against the brief: **Stop waiting is not needed** for any once-only promise. A time limit does the same and removes no focused button. Nor are skeletons.
- A refusal may be said as "not saved" only if the server answers a known key with the first result.

## The least part 2 needs

29 lines, 6 of markup, tried in all three. No toolbar, Stop or kit. `Idempotency-Key` is a proposed header name; the server must honour some key.

```html
<form>
  <label for="note">Note</label>
  <textarea id="note"></textarea>
  <button id="go">Save</button>
</form>
<p role="status" id="out"></p>
<script>
let busy, key, sent
document.querySelector('form').onsubmit = async (event) => {
  event.preventDefault()
  if (busy) return
  busy = true
  const text = note.value
  if (text !== sent) [key, sent] = [crypto.randomUUID(), text]
  go.ariaBusy = 'true'
  out.textContent = 'Saving…'
  const unsure = 'We do not know whether it was saved. Saving again is safe.'
  try {
    const answer = await fetch('/notes', { method: 'POST', body: text,
      headers: { 'Idempotency-Key': key }, signal: AbortSignal.timeout(10000) })
    out.textContent = answer.ok ? 'Saved.'
      : answer.status < 500 ? 'Not saved: ' + await answer.text() : unsure
  } catch {
    out.textContent = unsure
  }
  busy = false
  go.ariaBusy = null
}
</script>
```

The specimen's script for Save is 46 lines.

## What I could not settle

- What a screen reader says for `aria-busy` on the focused button, or for a status sentence repeated word for word. The kit also asks for `aria-disabled` on a busy button; the page leaves it off.
- Installed Safari's focus on click, and touch.
- Whether installed browsers resend a dropped post; untried.
- The key lives in the page: a reload loses it, and saving then does the work again. **reasoned**
- `crypto.randomUUID` exists only in a secure context, so Save would break over plain HTTP from another machine. **reasoned**
