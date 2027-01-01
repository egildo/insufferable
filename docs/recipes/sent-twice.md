# Sent twice

*I pressed it. Did it take? Also searched as: double submit, duplicate submission, idempotency key.*

**If sending it twice leaves the same as once, such as a plain Save, do nothing. If it adds something, give the form a hidden key, and add once for each key.**

## Which kind

| The press | Sent twice | Write |
| --- | --- | --- |
| Saves a value: “12 jars” | The same | [A plain form](#the-html) |
| Adds a batch, a message, a payment | Two | [A form with a key](#an-addition-needs-a-key) |
| Takes a step: “one more jar” | Two steps | Send the result, “13 jars”, with [the plain form](#the-html) |
| Only changes what is on screen | Nothing is sent | [`<button type="button">`](./what-a-form-does.md#a-button-says-what-it-is) |

## The HTML

A Save that names the result needs no key and no script:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quince paste</title>
<h1>Quince paste</h1>
<form method="post" action="/batches/1">
  <p><label>Jars <input name="jars" type="number" min="0" max="99" value="12" required></label></p>
  <button>Save</button>
</form>
```

The server stores 12, and answers [`303`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/303), which sends the browser on to another page. A second arrival stores 12 again. If others change the same record, see [changed by somebody else](./changed-by-somebody-else.md).

### An addition needs a key

The key is a value that the server knows the form by. This is a piece of the page:

```html
<form id="batch" method="post" action="/batches" autocomplete="off">
  <input type="hidden" name="key" value="3f0c8a2e-91d4">
  <p><label>Fruit <input name="fruit" required></label></p>
  <p><label>Kilos <input name="kilos" inputmode="decimal" required></label></p>
  <button>Add the batch</button>
</form>
<p id="said" role="status"></p>
```

- **The server makes it**, with `crypto.randomUUID()`, new for each form it sends.
- **`autocomplete="off"` on the form** leaves the fields empty after Back or a reload, so nothing old goes out under a new key. Without it, Firefox refilled them after a reload, and Playwright's WebKit after Back: one more press added again. What was typed and not sent is gone too.

## What a script adds

It ignores presses while one is waiting, and stays on the page for the answer: yes, no, or we could not tell. Without it, the form still sends.

```html
<script>
{
  const form = document.getElementById('batch'), said = document.getElementById('said')
  const { key, fruit, kilos } = form.elements
  let waiting = false, typed = false, next
  form.addEventListener('input', () => { typed = true })
  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    if (waiting) return
    waiting = true
    if (next && typed) [key.value, next] = [next, null]
    typed = false
    const what = `${fruit.value}, ${kilos.value} kg`
    const body = new URLSearchParams(new FormData(form))
    form.querySelector('[role=alert]')?.remove()
    said.textContent = `Adding ${what}…`
    let reply, yes
    try {
      const answer = await fetch(form.action, { method: 'POST', body, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10_000) })
      reply = await answer.json()
      yes = answer.ok && reply.words
    } catch {} // lost, late or unreadable
    const words = reply?.words || `We could not tell whether ${what} was added. ` + (typed
      ? 'The form has changed since. Look in the list before you send it.'
      : 'Press again: it will not be added twice.')
    said.textContent = yes ? words : ''
    if (!yes) form.append(Object.assign(document.createElement('p'), { role: 'alert', textContent: words }))
    if (reply?.key) yes ? (next = reply.key) : (key.value = reply.key)
    waiting = false
  })
}
</script>
```

- **The button is not disabled**, which would [drop the focus](./focus-and-keys.md#disabled-unavailable-or-absent).
- **Yes** waits its turn in the `status`. **No**, and not knowing, [interrupt](./names-and-announcements.md#when-to-interrupt).
- **Say “not added” only when the server did.** After silence, the batch may be there.
- **After a yes, the key changes when the person next writes**, not at once. A late second click sends the old key, and adds nothing. A second crate, written again, gets the new one.

## What the server does

The `Map` stands for a table where person and key are unique together, so nobody is answered with another's batch. `save` writes the batch.

```js
const keys = new Map()
async function add(person, sent, save) {
  const key = sent.get('key'), fruit = sent.get('fruit')?.trim(), kilos = Number(sent.get('kilos')?.replace(',', '.'))
  const answer = (status, words, next = crypto.randomUUID()) => ({ status, words, key: next })
  if (!key) return answer(422, 'Not added. Press again.')
  if (!fruit || !(kilos > 0)) return answer(422, 'Not added. Give a fruit and its kilos.', key)
  const id = JSON.stringify([person, key]), what = `${fruit}, ${kilos} kg`
  while (keys.get(id)?.saving) await keys.get(id).saving.catch(() => {})
  const first = keys.get(id)
  if (first) return first.what === what
    ? answer(200, `Added once: ${what}. To add another like it, write it again.`)
    : answer(409, `Not added yet: ${what}. This form has already added ${first.what}. Press again to add this one too.`)
  const row = { what, saving: save(fruit, kilos) }
  keys.set(id, row)
  try { await row.saving } catch (error) { keys.delete(id); throw error }
  delete row.saving
  return answer(201, `Added: ${what}.`)
}
```

| What arrives | What it does |
| --- | --- |
| A new key | Adds the batch |
| The same key, the first still at work | Waits, then takes the row that fits |
| The same key and fields, after saving | Adds nothing, and says so |
| The same key, other fields, after saving | Adds nothing, and asks for one more press. A corrected figure is not dropped |
| The same key, after a refusal | Judges it afresh: the key was never used |
| A key it never saw, invented or thrown away | Takes it as new |
| No key | Refuses, and sends one |

To the script, send `words` and `key` as JSON, with the status. To a plain form, turn a yes into a `303` to the list, which says the words, and a no into [the form again](./refused-by-the-server.md), filled in, with the key from the answer, not the one sent.

**Keep the key as long as the thing it added**, and there is no expiry to explain. If you prune keys, a late repeat adds again. [Stripe may remove one after 24 hours](https://docs.stripe.com/api/idempotent_requests). A header, [`Idempotency-Key`](https://datatracker.ietf.org/doc/draft-ietf-httpapi-idempotency-key-header/), is proposed but not yet a standard, and a plain form cannot send it.

## The mistake

```html wrong
<form method="post" action="/batches">
  <label>Fruit <input name="fruit" required></label>
  <button onclick="this.disabled = true">Add the batch</button>
</form>
```

Nothing is sent, and the button stays off: a disabled button does not submit. Disabling it later still guards only your own page. When the server closed the connection without answering, one press arrived 10 times in Firefox 155, and twice in Chromium 153 on a connection used before. HTTP says a client [should not](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2) repeat a `POST` on a guess.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, with a server of the check's own, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with no stylesheet |
| Not tried | An installed browser, HTTP/2, a proxy, a screen reader, a database. The ten-second limit was shortened |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/sent-twice.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup: the [field](../../src/components/field.md) draws the fields, and the [callout](../../src/components/callout.md) the alert.
