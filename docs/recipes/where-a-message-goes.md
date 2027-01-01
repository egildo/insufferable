# Where a message goes

*It saved, or it did not: where do I say so? Also searched as: toast or alert, snackbar, flash message.*

**Ask what the person loses if they never see it. Nothing: a line. Something they need: a message that stays. An answer for later: a log.**

## Which home

| If they miss it, they lose | Write | It leaves when | Example |
| --- | --- | --- | --- |
| Nothing: the page shows it anyway | [A line beside the button](#the-html), `role="status"` | The next answer comes | “Saved Quince paste.” |
| Something they need for a later step | [A message that stays](#the-html), `role="note"` | Its reason ends | “Did not print: 7.” |
| The truth of what they just did: refused, or nobody knows | [The same, `role="alert"`](#what-a-script-adds) | Its reason ends | “Not saved: the notebook is full.” |
| The answer to tomorrow's question: who, and when | [A log](#the-html) | Whoever keeps it decides | “17:05, Mira noted Quince jelly.” |
| Nothing, and the button has left the view | [A toast](#a-toast-almost-never) | A few seconds pass | “Saved Quince paste.” |

- **A role sets how loudly, not how long.** An `alert` interrupts and a `status` [waits its turn](./names-and-announcements.md#when-to-interrupt). So do not write `alert` to mean “keep this”.
- **One event may have two homes.** A refused save stays by the form and is a line in the log. Announce it once, so the log is not live.
- **Many results make one sentence,** rewritten as they come, with all that is still true: “11 of 12 printed. Did not print: 7.”
- **“Removed” is not like “Saved”.** The person may want the thing back, so say it where the thing was, with [a way back](./delete-or-undo.md).

## The HTML

The page the server sends after a save, with a print that partly failed:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Saved Quince paste · Notebook</title>
<h1>Notebook</h1>
<form method="post" action="/batches">
  <label>Batch <input name="batch" required></label>
  <button>Save the batch</button>
  <span id="line" role="status">Saved Quince paste.</span>
</form>
<div role="note">
  <p>11 of 12 labels printed. Did not print: 7.</p>
</div>
<h2 id="went-on">What went on</h2>
<ol class="log" aria-labelledby="went-on">
  <li><time datetime="2026-12-25T17:05+01:00">25 Dec, 17:05</time> <span>Mira noted Quince jelly.</span></li>
</ol>
```

It needs no script. We expect a screen reader to say nothing about words that are already in the line, so the title says the news too.

## What a script adds

It saves without a new page. The line is in the page from the start, [so that what enters it is noticed](./names-and-announcements.md#the-place-for-news-is-there-first). An alert is added with its words.

```html
<script>
{
  const log = document.querySelector('.log')
  for (const form of document.querySelectorAll('form:has([role=status])')) {
    const line = form.querySelector('[role=status]')
    let waiting = false
    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      if (waiting) return
      waiting = true
      if (form.nextElementSibling?.role === 'alert') form.nextElementSibling.remove()
      line.textContent = ''
      document.title = 'Notebook'
      let words = 'We could not tell whether this was saved. Reload the page and look before saving again.', ok = false
      try {
        const answer = await fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10_000) })
        const reply = await answer.json()
        if (reply.words) [words, ok] = [reply.words, answer.ok]
      } catch {} // lost, late or unreadable
      if (ok) line.textContent = words
      else form.after(Object.assign(document.createElement('p'), { role: 'alert', textContent: words }))
      const item = document.createElement('li'), time = document.createElement('time'), what = document.createElement('span')
      time.dateTime = new Date().toISOString()
      time.textContent = new Date().toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })
      what.textContent = words
      item.append(time, ' ', what)
      log.append(item)
      waiting = false
    })
  }
}
</script>
```

The alert stays until the same form is sent again. It has no close button: ARIA says [not to require one](https://www.w3.org/TR/wai-aria-1.2/#alert). For an addition, guard against [sending twice](./sent-twice.md).

### A toast, almost never

A toast is a line in a corner that leaves by itself. It is far from what was pressed, covers what is under it, and may go unread. Use one only when the button has left the view, and only for words the page also keeps. [WCAG sees no time limit](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html#intent) in words that can be found elsewhere. [GitHub's design system](https://primer.style/accessibility/toasts/) says not to use them at all.

```html
<div class="toasts" role="status"></div>
<style>.toasts { position: fixed; inset: auto 1rem 1rem auto }</style>
<script>
const toasts = document.querySelector('.toasts')
let timer
function toast(words) {
  const box = Object.assign(document.createElement('div'), { className: 'toast' })
  box.append(Object.assign(document.createElement('p'), { textContent: words }))
  toasts.replaceChildren(box)
  clearTimeout(timer)
  timer = setTimeout(() => toasts.replaceChildren(), 6000)
}
</script>
```

Never put a failure or an Undo in one. The W3C's Authoring Practices [advise against alerts that disappear](https://www.w3.org/WAI/ARIA/apg/patterns/alert/).

### Behind a dialog

A modal dialog puts the page behind it out of reach, messages and toasts included. A form in a dialog needs its own line, which the script above finds when the dialog comes before it:

```html
<dialog id="noting" aria-label="Write a note">
  <form method="post" action="/notes">
    <label>Note <textarea name="words"></textarea></label>
    <button>Save the note</button>
    <span role="status"></span>
  </form>
</dialog>
```

## What the server does

| What happened | A plain form gets | A script gets |
| --- | --- | --- |
| Saved | `303` to the page above | `200` and `{"words": "Saved Quince paste."}` |
| Refused | `422` and [the form again](./refused-by-the-server.md) | `422` and `{"words": "Not saved: the notebook is full."}` |

After the `303`, write the words from what you stored: keep which record was saved in the person's session, and drop it once shown. Do not take the words from the address, which anyone can write.

## The mistake

```html wrong
<div class="toast" role="alert">Not saved: the notebook is full.</div>
<script>setTimeout(() => document.querySelector('.toast').remove(), 6000)</script>
```

Six seconds later the only trace of the failure is gone. Somebody who looked away may think it was saved.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, with a server of the check's own, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with no stylesheet |
| Not tried | A screen reader, so nothing about what is spoken or when. An installed browser, a phone. The six and ten seconds were shortened |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/where-a-message-goes.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup: the [callout](../../src/components/callout.md) draws the message that stays, the [log](../../src/components/log.md) the history, and the [toast](../../src/components/toast.md) the toast.
