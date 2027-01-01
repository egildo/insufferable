# Reordering rows

*Move this one up, without dragging. Also searched as: sortable list, change the order, drag and drop.*

**Let the person choose a row and press Move up or Move down, in a form. Keep the two buttons under the list, where they stay put.** Dragging cannot be the only way.

## The HTML

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pressing order</title>
<form id="queue" action="/queue" method="post" autocomplete="off">
  <input type="hidden" name="seen" value="41 42 43">
  <fieldset>
    <legend>Pressing order, first at the top</legend>
    <ol>
      <li><label><input type="radio" name="order" value="41" required> Order 41</label></li>
      <li><label><input type="radio" name="order" value="42"> Order 42</label></li>
      <li><label><input type="radio" name="order" value="43"> Order 43</label></li>
    </ol>
  </fieldset>
  <button name="move" value="up">Move up</button>
  <button name="move" value="down">Move down</button>
  <output></output>
</form>
```

With no script, each press sends the chosen row, the step and `seen`, the order the person was looking at. The server moves the row and sends the page again. Enter on a radio button presses [the first button](./what-a-form-does.md#enter-presses-the-first-button), Move up.

Keep `autocomplete="off"`. Without it, after a reload or Back the browser may put the choice back by its place in the list, on another order, and the next press moves the wrong one.

## What a script adds

The row moves at once, and the move is sent behind it. Without the script the form works as above.

```html
<script>
{
  const form = document.getElementById('queue'), list = form.querySelector('ol')
  const output = form.querySelector('output'), refused = () => form.querySelector('[role=alert]')
  let last = Promise.resolve()
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (refused()) return
    const row = list.querySelector(':checked').closest('li'), up = event.submitter.value === 'up'
    const other = up ? row.previousElementSibling : row.nextElementSibling
    if (!other) return
    const body = new URLSearchParams(new FormData(form, event.submitter))
    body.set('seen', [...list.querySelectorAll('input')].map((input) => input.value).join(' '))
    row[up ? 'after' : 'before'](other) // the neighbour moves, never the row that may hold the focus
    output.value = `${row.textContent.trim()} is ${[...list.children].indexOf(row) + 1} of ${list.children.length}.`
    last = last.then(async () => {
      if (refused()) return
      const answer = await fetch(form.action, { method: 'post', body }).catch(() => null)
      if (answer?.ok) return
      output.value = ''
      form.insertAdjacentHTML('beforeend', '<p role="alert">Not saved. <a href="/queue">See the list as it is now</a>.</p>')
    })
  })
}
</script>
```

- **Move the neighbour.** Take the chosen row out to put it elsewhere, and the focus on its radio button [is lost](./focus-and-keys.md#give-the-focus-a-next-place).
- **Send one move after the other.** Each says what the list was before it, so they must arrive in order.
- **Stop at the first that fails.** The page no longer shows what the server holds, and says so in an [alert](./names-and-announcements.md#when-to-interrupt).

### Dragging, on top

Dragging is extra. It still owes:

- The two buttons, since WCAG [asks for a way without dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html).
- A way to give up: nothing moves [until the row is dropped](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html), and dropped outside the list it goes back.
- The same sending, with `order`, the row dragged, and `place`, its new number, instead of `move`. The same sentence, and the same alert.
- A page that still scrolls under a finger: start the drag from a handle.

## What the server does

| What arrives | It answers |
| --- | --- |
| A move, from the list as it is | `303` to `/queue?moved=43` |
| The same form again, sent twice | the same `303`, and nothing moves twice |
| A move from a list that has changed since | [`409`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409), with the list as it is now |
| A row that has been deleted | `409`, and says so |

`now` is the row numbers as the server holds them, as text, and `sent` is the form:

```js
const move = (now, sent) => {
  const row = sent.get('order'), seen = (sent.get('seen') ?? '').split(' '), at = seen.indexOf(row)
  if (!now.includes(row)) return { status: 409, why: 'That order is no longer in the list.' }
  const to = sent.has('place') ? Number(sent.get('place')) - 1 : at + { up: -1, down: 1 }[sent.get('move')]
  const want = [...seen]
  if (at >= 0 && to >= 0 && to < seen.length) want.splice(to, 0, ...want.splice(at, 1))
  if (now.join(' ') === want.join(' ')) return { status: 303, order: now } // done already, or nowhere to go
  if (now.join(' ') !== seen.join(' ')) return { status: 409, why: 'The list changed while you were looking.' }
  return { status: 303, order: want }
}
```

**Read `now` and write the new order in one transaction**, so that no other request comes between them. Check too that this person may change this list.

The page after the `303` has the new order in the list and in `seen`, says the place in its title, such as “Order 43 is 2 of 3”, and leaves the row chosen and focused, so the next Enter moves it again:

```html
<li><label><input type="radio" name="order" value="43" required checked autofocus> Order 43</label></li>
```

The `409` is the same page as the list is now, with the reason above the form and the focus on it:

```html
<p tabindex="-1" autofocus>Not moved. The list changed while you were looking.</p>
```

## The mistake

A button in every row.

```html wrong
<ol id="queue">
  <li>Order 41 <button type="button">Move up</button></li>
  <li>Order 42 <button type="button">Move up</button></li>
  <li>Order 43 <button type="button">Move up</button></li>
</ol>
<script>
document.getElementById('queue').addEventListener('click', (event) => {
  const row = event.target.closest('button')?.parentElement
  row?.previousElementSibling?.before(row)
})
</script>
```

The row climbs away from the pointer. A second click on the same spot presses the neighbour's button and undoes the first. And three buttons are [all called “Move up”](./names-and-announcements.md#name-it-once).

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, with a server written in the check, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | Dragging, for which there is no sample; a finger; a screen reader; a database, so the transaction is advice; leaving before the last answer, where we expect that move to be lost |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/reordering-rows.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup, with its radio buttons drawn by [choice](../../src/components/choice.md).
