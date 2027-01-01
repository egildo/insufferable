# A list that is late, empty or failed

*Why is there nothing here? Also searched as: empty state, fetch out of order, race condition, stale response, loading and error states.*

**Draw only the answer to the newest question, and give each kind of nothing its own sentence.** “We could not load them” said as “you have none” tells the person that their work is gone.

## Which sentence

| What happened | The words | The status |
| --- | --- | --- |
| Nothing has been made yet | “No batches yet.” Keep the way to make one in view | `200` |
| This one has none | “Bruno has picked none.” | `200` |
| The search found none | “No batch matches “plum”.” The words stay in the field | `200` |
| The person may not see them | “You may not see Bruno's batches. Ask Ada for access.” | [`403`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403) |
| The reading failed, or no answer came | “We could not load Bruno's batches. There may be some.” | `500`, `503` or none |

## The HTML

This is the page at `/picked`, before anybody has asked.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Batches</title>
<h1>Batches</h1>
<p><a href="/batches/new">New batch</a></p>
<form id="find" action="/picked">
  <label>Picker <select name="picker"><option value="">Everybody</option><option>Ada</option><option>Bruno</option></select></label>
  <label>Fruit <input name="q" type="search"></label>
  <button>Show</button>
</form>
<p id="state" role="status"></p>
<ul id="rows"></ul>
```

With no script, Show loads `/picked?picker=Bruno&q=`. The server sends the same page with the answer in it: the choice `selected`, the words in the field, the sentence in `state` and one `li` for each batch.

## What a script adds

It reads the rows without loading the page. Two answers can then cross: ask for Ada, then for Bruno, and Ada's may arrive last. So each question gets a number, and an answer to an older number is dropped.

```html
<script>
{
  const [find, state, rows] = ['find', 'state', 'rows'].map((id) => document.getElementById(id))
  let latest = 0
  // The question that the rows below answer. A page the server filled has one from the start.
  let shown = rows.firstElementChild ? String(new URLSearchParams(new FormData(find))) : null

  find.addEventListener('submit', async (event) => {
    event.preventDefault()
    const mine = ++latest
    const { picker, q } = Object.fromEntries(new FormData(find))
    const asked = String(new URLSearchParams({ picker, q }))
    const what = picker ? `${picker}'s batches` : 'the batches'
    if (asked !== shown) [shown, rows.innerHTML] = [null, '']
    state.textContent = `Reading ${what}…`
    history.replaceState(null, '', `?${asked}`) // so that reload, Back and a link ask it again

    let status, list
    try {
      const answer = await fetch(`/picked/rows?${asked}`, { signal: AbortSignal.timeout(10_000) })
      status = answer.redirected ? 401 : answer.status // a redirect here means: sign in
      if (status === 200) list = (await answer.text()).trim()
    } catch {}
    if (mine !== latest) return // a newer question has been asked

    if (status === 401) {
      state.textContent = 'You are signed out. Reload the page to sign in.'
    } else if (status === 403) {
      [shown, rows.innerHTML] = [null, '']
      state.textContent = `You may not see ${what}. Ask Ada for access.`
    } else if (list === undefined) {
      state.textContent = shown ? `We could not load ${what} again. These are from before.`
        : `We could not load ${what}. There may be some. Press Show to try again.`
    } else {
      [shown, rows.innerHTML] = [list ? asked : null, list]
      state.textContent = list ? `${picker ? what : 'All batches'}, as of now.`
        : q ? `No batch${picker ? ` of ${picker}'s` : ''} matches “${q}”.`
        : picker ? `${picker} has picked none.`
        : 'No batches yet.'
    }
  })
}
</script>
```

- **Rows stay only while they answer the question.** Ask for Ada again and hers stay, and if the reading fails the words say they are from before. Ask for Bruno and they go at once. The price is a blank.
- **The script writes the question into the address.** Without that, reload and Back can leave the choice in the field over an empty list with no words.
- **A `200` is not always a list.** When a session has ended, a redirect may bring a sign-in page. Without the look at `redirected`, it lands in the list.
- **No answer is an answer too.** After ten seconds the script stops waiting, and says that it could not load them.
- **Show is also Try again.** It never leaves the page, so [the focus](./focus-and-keys.md#give-the-focus-a-next-place) stays where it was.
- **The words go into a place [that was there first](./names-and-announcements.md#the-place-for-news-is-there-first).**

## What the server does

| What is asked for | `/picked` answers | `/picked/rows` answers |
| --- | --- | --- |
| Batches there are | The page with its rows | `200`, the `li`s alone, their text escaped |
| None | The page with the sentence | `200`, nothing |
| Not to be seen by this person | `403`, a page that says whom to ask | `403` |
| By somebody signed out | `303` to the sign-in page | `303` or `401` |
| It cannot be read | `500` or `503`, a page that says so, with a link to try again | `500` or `503` |

**Never answer `200` with nothing when the reading failed.** The script can only take it for none.

Keep the two addresses apart. With one for both, we expect that after Back a browser may show the bare rows as the page.

## The mistake

```html wrong
<ul id="rows"></ul>
<p id="none">No batches yet.</p>
<script>
const load = async (picker) => {
  const list = await fetch(`/picked/rows?picker=${picker}`).then((answer) => answer.text(), () => '')
  document.getElementById('rows').innerHTML = list
  document.getElementById('none').hidden = list !== ''
}
load('Bruno')
</script>
```

If the server cannot be reached, it says “No batches yet.” If the server answers `500`, the error page is put in the list. And call it twice: the answer that arrives last wins, whichever was asked last.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, against a server made to answer late, out of order, with nothing, with each status and with a redirect, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | A screen reader, an installed browser, a phone, your server's own answers |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/late-empty-or-failed.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

To box a nothing, see [empty](../../src/components/empty.md); to hold the room while a list loads, [skeleton](../../src/components/skeleton.md). Neither writes the sentence for you.
