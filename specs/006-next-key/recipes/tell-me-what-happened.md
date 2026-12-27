# Tell me what happened, for as long as it matters

“Did it save?” “Why not?” “Since when is it nine euros?” “What went on this morning?” Suppose she was looking out of the window when the news came. One fact decides where it lives: **what does she lose if she never sees it?**

| If she misses it, she loses | Its home | It goes when | For example |
| --- | --- | --- | --- |
| nothing: the page shows it anyway | **an echo**, a short line beside what she pressed | the next answer replaces it | “Saved Quince paste.” |
| something she needs for a later step | **a message that stays**, beside its subject | the reason for it has ended; the page takes it away, not a clock | “11 of 12 printed. Did not print: 7.” |
| the truth of what she is doing this minute | the same message, and it **interrupts** | the same, or she has chosen | “Not saved: the notebook is full.” “Mira changed this price while you were typing.” |
| the answer to a question she may ask tomorrow | **a history**, in order, with times | whoever keeps it decides | “17:05, Mira noted Quince jelly.” |

A refusal interrupts because she has just pressed Save, and will go on as if it were saved. ARIA asks authors to interrupt [only when it is imperative](https://www.w3.org/TR/wai-aria-1.2/#aria-live), since it may disorient people or make them abandon a task. I think a refusal qualifies: it answers her own press, and her next act rests on it.

**A refusal of the person's own press interrupts,** and so does “we could not tell”, since the next act rests on it ([ruled](../../../decisions.md#the-next-key-fifteen-rulings)). [I pressed it. Did it take?](./did-it-take.md) has one line for every answer, and makes it an alert for these two. Hearing that a screen reader always says a status in time would reopen it.

One event may have two homes. A refused save stays by the form and is also a line in the history. It should still be announced only once.

Interrupting is a matter of voice. `role="status"` waits its turn and `role="alert"` does not. Neither says how long the words remain, so do not write `alert` when you mean *do not lose this*.

**The near miss.** “Saved” and “Removed” look alike. After the first she has everything. After the second she may want something back, so the sentence must stay where the thing was, with the way to restore it. How long that lasts belongs to [Take it away](./let-me-have-it-back.md).

**What is not news.** “Click where it goes; Esc leaves it where it is” tells her how to go on. It stays in view as long as she needs it: see [Explain this while I keep typing](./explain-while-i-type.md).

## The document

The server writes this page. One Save, one Remove and one Restore show the echo, the message that stays and the history.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quince notebook</title>
<h1>Quince notebook</h1>

<form action="/batches" method="post">
  <label>Batch <input name="batch" required></label>
  <button>Save the batch</button>
  <span role="status" id="line"></span>
</form>

<h2>Batches</h2>
<ul id="batches">
  <li>Quince paste
    <form action="/batches/1/remove" method="post"><button>Remove Quince paste</button></form></li>
  <li>Removed: Quince jelly. Kept until 25 January.
    <form action="/batches/2/restore" method="post"><button>Restore Quince jelly</button></form></li>
</ul>

<h2 id="log-title">What went on</h2>
<ol id="log" aria-labelledby="log-title">
  <li><time datetime="2026-12-25T17:05+01:00">Dec 25, 2026, 5:05 PM</time> Removed Quince jelly.</li>
</ol>

<script type="module">
const [line, batches, log] = ['line', 'batches', 'log'].map((id) => document.getElementById(id))
const make = (tag, ...content) => {
  const element = document.createElement(tag)
  element.append(...content)
  return element
}

// The history. It is not live: what is news has been said already.
function record(words) {
  const now = new Date()
  const time = make('time', now.toLocaleString(document.documentElement.lang || undefined, { dateStyle: 'medium', timeStyle: 'short' }))
  time.dateTime = now.toISOString()
  log.append(make('li', time, ' ', words))
}

// The server answers { words, row }: a sentence and, if the list changes, the batch as it now stands.
// A refusal has a status of 400 or more. Anything without a sentence is not an answer.
async function ask(form, button) {
  try {
    const answer = await fetch(form.getAttribute('action'), {
      method: 'POST', body: new URLSearchParams(new FormData(form, button)), signal: AbortSignal.timeout(10_000)
    })
    const { words, row } = await answer.json()
    if (words) return { words, row, done: answer.ok }
  } catch {} // lost, late or unreadable
  return { words: 'We could not tell whether this was done. Reload the page and look in the list before doing it again.' }
}

const waiting = new Set()
document.addEventListener('submit', async (event) => {
  const form = event.target, button = event.submitter
  // Only the forms this script knows. The browser sends every other one, as it would without us.
  if (event.defaultPrevented || !form.matches('[method=post][action^="/batches"]') || button?.matches('[formaction], [formmethod]')) return
  event.preventDefault()
  if (waiting.has(form)) return
  waiting.add(form)
  if (!form.contains(document.activeElement)) button?.focus() // WebKit does not focus a button that is clicked
  const { words, row, done } = await ask(form, button)
  waiting.delete(form)
  const old = batches.contains(form) && form.closest('li, tr') // outside the list, an li may hold anything
  const echo = old ? line : form.querySelector('[role=status]') ?? line // a form in a dialog has its own
  echo.textContent = ''
  if (form.nextElementSibling?.role === 'alert') form.nextElementSibling.remove()
  if (!done) { // it stays beside what failed
    const box = make('div', make('p', words))
    box.role = 'alert'
    form.after(box)
  } else if (old && row) { // the new row says what happened, in the place where it happened
    const here = old.contains(document.activeElement)
    old.insertAdjacentHTML('afterend', row)
    const fresh = old.nextElementSibling
    old.remove()
    fresh.tabIndex = -1
    if (here) fresh.focus({ preventScroll: true })
    else echo.textContent = words
  } else { // the echo
    if (row) batches.insertAdjacentHTML('beforeend', row)
    echo.textContent = words
  }
  record(words) // last, so that a fault in the history cannot silence the news
})
</script>
</html>
```

**The line is in the page from the start, empty.** The [ARIA draft](https://w3c.github.io/aria/#aria-live) asks for that, so that what enters it is noticed. The alert is the exception, and is added with its words.

**The script takes only the forms it knows**, those that post to `/batches`. A search, a dialog's Close and a button with its own `formaction` go to the browser. A listener that took every `submit` posted the search and left the dialog open ([observed](../probes/recipe-tell-me-what-happened-break.mjs)).

**After a lost answer the list is behind.** It changes only when an answer arrives. Sent to it, she would not find a batch that was saved, and would save it twice (observed). So the sentence says to reload, which may empty the field. An app that can read its list again should do that instead, before it speaks.

**The history has no live role.** When we gave the specimen's history `role="log"`, each save changed two live regions instead of one (observed).

**The refusal needs no close button.** ARIA says authors [should not require one](https://www.w3.org/TR/wai-aria-1.2/#alert). Nor does it need *Try again*, while Save is beside it. The message goes when the same form succeeds. If something else ends the trouble, such as a removal that makes room, the app must take it away.

**After Remove the focus moves.** The button she pressed has gone, so she lands on the sentence that replaced it, and the line stays silent. If she is already elsewhere when the answer comes, the focus stays with her and the line speaks. If removed things go to a list of their own instead, as in [the specimen](./tell-me-what-happened.html), the focus goes to [the next item](./put-me-back.md) and an echo says where the thing went.

**Without script** the forms still post. The server writes the same sentences into the same places, and the outcome into the `title` too: the Authoring Practices say that, at present, screen readers do not announce [an alert already there](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) when the page loads.

## What happens

| She does | The page says | Focus | Next day |
| --- | --- | --- | --- |
| Saves | the line, and the new batch in the list. The field keeps its words | on Save, or in the field after Enter | list and history |
| Saves, and it is refused | a message under the form | on Save | history |
| Saves again, refused with the same words | a new message in place of the old one | on Save | both, in the history |
| Saves, and it succeeds | the message goes, the line speaks | on Save | list and history |
| Removes | “Removed: …” where the batch was | on that sentence | the same, with Restore |
| Gets no answer in ten seconds, or one without a sentence | “We could not tell whether this was done” | stays | history |
| Presses Remove while Save is out | both are sent, and each is answered in its place | on the “Removed” sentence | both, in the history |
| Presses Save again while Save is out | nothing: it is taken for the same press, even if the words have changed. They stay in the field | on Save | one |

What to say while she waits is in [I pressed it. Did it take?](./did-it-take.md) This page says nothing then.

## An addition with a key

If an answer is lost and she presses again without looking, the page above adds the batch twice. An addition that is hard to notice or undo carries [a key](./did-it-take.md#what-the-server-does), by which the server knows it again. Start from the script above and not from the other recipe's: it already ignores a second press while the first is out, and it keeps the list. In the form:

```html
<input type="hidden" name="key" value="k-1" autocomplete="off">
```

In the script, three changes:

```js
// 1. In `ask`, in place of the two lines that read the answer
    const { words, row, key } = await answer.json()
    if (words) return { words, row, key, done: answer.ok }

// 2. Under `const waiting`
let typed = false // has she written anything since the last press?
let next // the key for the next batch, kept from a yes until she writes again
document.querySelector('[name=key]').form.addEventListener('input', () => { typed = true })

// 3. In place of the line that calls `ask`
  const mine = form.elements.key // only the form that adds has one
  if (mine) {
    if (next && typed) [mine.value, next] = [next, null]
    typed = false
  }
  const { words, row, key, done } = await ask(form, button)
  if (key && done) next = key
  else if (key) mine.value = key
```

The server gives [the same answers](./did-it-take.md#what-the-server-does) as there, with a `row` when it has added something. For a batch it already has, it sends none, or a quick double click would list it twice. So its sentence says where to look: “Added once: Membrillo. Reload the page if it is not in the list.” The words for a lost answer can stay as they are.

## Someone else's change

She is using the price if the field has the focus, or if its `value` differs from its `defaultValue`. After a save, write the value that was sent to `defaultValue` too. Otherwise every later change interrupts her over a field she has finished with (observed).

If she is not using it, write the new price to both and record it. No voice. If she is, touch neither. The message goes after the field and interrupts, because she is about to act on something untrue. A newer change replaces it. Name their value, in the sentence and on its button. Do not repeat hers: she may type another while the notice stands, and the field already shows it.

```html
<div id="other" role="alert" tabindex="-1">
  <p>Mira changed the price of Quince paste to <data value="9.00">9.00 €</data> while you were typing.</p>
  <button type="button" data-swap>Take theirs, 9.00 €</button>
  <button type="button" data-done>Keep mine</button>
</div>
```

This recipe ends at the message. How the change reaches the page is the app's matter. What the two buttons do, so that neither value is lost, is in [Take it away](./let-me-have-it-back.md#the-document). The part of its script about “a figure written over” reads the notice once, so run that part whenever a notice has been put in the page, with the `id` of this field.

## News while a dialog is open

A modal dialog makes the rest of the page inert: a message outside it takes neither click nor focus (observed). If the news concerns the dialog, put it in a `<p role="status"></p>` inside. If not, let the history have it. A form in a dialog needs such a line within the form: the script writes its echo there.

## Twelve labels

Many results make one sentence that changes. Each new sentence contains all that is still true of the earlier ones, failures included, so it does not matter which of them she caught. ARIA lets [several be joined](https://www.w3.org/TR/wai-aria-1.2/#aria-atomic), and lets an alert [clear those still waiting](https://www.w3.org/TR/wai-aria-1.2/#aria-live).

The lines themselves go in a log she can scroll. It follows its end, unless she has gone up to read.

```html
<style>
  #run { max-block-size: 8rem; overflow: auto }
  @media print { #run { max-block-size: none } }
</style>
<p role="status" id="sum"></p>
<div id="run" role="log" aria-live="off" aria-label="Print run" tabindex="0"><ol></ol></div>

<script type="module">
const run = document.getElementById('run'), sum = document.getElementById('sum')
const results = new Map() // the last answer for each label; for a new run, clear it and empty the list
// The app calls this, in this module, as the answer for each label arrives.
function answered(label, ok) {
  const atEnd = run.scrollHeight - run.scrollTop - run.clientHeight < 2
  const item = document.createElement('li')
  item.textContent = ok ? `Label ${label} printed` : `Label ${label} did not print`
  run.firstElementChild.append(item)
  if (atEnd) run.scrollTop = run.scrollHeight
  results.set(label, ok)
  const failed = [...results.keys()].filter((label) => !results.get(label))
  sum.textContent = `${results.size - failed.length} of 12 printed.` + (failed.length ? ` Did not print: ${failed.join(', ')}.` : '')
}
</script>
```

`role="log"` goes on the box: on the `ol` it removed the list from Chromium's accessibility tree (observed). `aria-live="off"` keeps the log quiet, since the sentence speaks. `tabindex="0"` lets a keyboard reach the box in WebKit. The 2 px are for rounding. With 32, a reader 20 px above the end was pulled down (observed).

## When the echo is a toast

A toast is an echo in the corner of the window. We [compared it with the line](../probes/recipe-tell-me-what-happened-echo.mjs), for a save (observed):

| | Line | Toast |
| --- | --- | --- |
| Button in view | 8 px away | up to 993 px away, in a wide window |
| Enter in a field, button out of view | not seen | seen |
| Covers | nothing | up to 56% of the field in use, at 390 px; at 320, a long one hid some controls entirely |
| Thirty words | wraps, and may fall below the window | at 320 px with doubled text, its head is out of reach; then it goes |

So use the line. Use a toast only when what she pressed is out of view or gone, and only for words the page also keeps. WCAG's [explanation of time limits](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html#intent), which is guidance, then sees no limit in its leaving. If the toast holds the only copy, or the only Undo, the rule applies, and waiting while the pointer is on it is not among [the ways to meet it](https://www.w3.org/TR/WCAG22/#timing-adjustable) (reasoned).

Never put a failure there. The Authoring Practices [advise against](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) alerts that disappear. [GitHub's system](https://primer.style/accessibility/toasts/) recommends no toasts at all; [Carbon](https://carbondesignsystem.com/components/notification/usage/#toast) lets one time out if its words can be found elsewhere.

## With the kit

The message that stays is a [callout](../../../src/components/callout.md): add `class="danger"` or `class="warn"` to the element with the role. The history is a [log](../../../src/components/log.md): `<ol class="log">`, each line a `time`, a [status](../../../src/components/status.md) mark and the words in a `span`. That mark is a drawing and announces nothing. A [toast](../../../src/components/toast.md) goes in `<div class="toasts" role="status">`. It has no buttons, and the page must hide it on paper:

```css
@media print { .toasts { display: none } }
```

## What the page may change

An app that cancels `submit` on a form keeps that form for itself. The line may go above the button, if it stays in view. The list may be a table: the script replaces the nearest `li` or `tr` inside `#batches`, and the server sends the same kind. Emptying the field after a save is the app's choice.

Some changes break it. A live history gives two announcements. A line inside the list can be removed by the next answer. An item that is neither `li` nor `tr` is not replaced. A form in a second list counts as outside, and its row is added to the first. A form that posts elsewhere reloads the page, until its address is added to the script.

## The proof

We tried the question on messages written for other purposes ([count](../probes/recipe-tell-me-what-happened-count.mjs), read in the source, nobody watched). Practical-pig has 65 places that put a message in the corner for six seconds. About 14 are needed for longer, such as “Not moved” with its reason. Thirty are drawn as errors and lose her little or nothing, such as “no match”. Thirteen are plain echoes, such as “copied”. Four are instructions, and four could go either way.

These ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6:

- [the two scripts above](../probes/recipe-tell-me-what-happened-lead.mjs), taken from this page, without the kit, the lines for the key with an answer that is lost, and the notice with the script it borrows;
- [the changes by which strangers broke them](../probes/recipe-tell-me-what-happened-break.mjs), on the first version, where they still break it, and on this one;
- [the specimen](../probes/recipe-tell-me-what-happened-specimen.mjs), with the kit, a dialog, paper, no script and a window of 320 by 256;
- [its live log](../probes/recipe-tell-me-what-happened-specimen-log.mjs).

What is said here of a standard or another design system was read where the link goes. The probes count changes in the document. **What a screen reader says is unknown**: for a burst, for the same words twice, for an alert inside a status region, or when the focus lands on a sentence. NVDA, JAWS and VoiceOver on these pages would settle it. Real zoom and touch are untried too.

## The recommendation

Ask what is lost. Keep the line for echoes, the callout for what is needed, an interruption only for what makes her next act a mistake, and the history for the rest. The price falls on the app: it must keep the history, and take each message away when its reason ends. She pays for the louder voice, at a small refusal as at a grave one. A price that changes while nobody is using it is announced to nobody.

Three things would change my mind. If people pressing Save look at the corner and not beside the button, the toast is the better echo. If a screen reader is silent when the focus lands on the “Removed” sentence, the line must speak as well. If someone quotes an old price because the change was silent, that change needs a mark beside the value.
