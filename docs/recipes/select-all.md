# Select all

*What does “select all” select? Also searched as: header checkbox, indeterminate checkbox, bulk actions.*

**Let the box in the header tick the rows it can tick, and say in words what will be sent.** Have the same words count the rows that cannot be chosen, or the number looks wrong.

## Which “all”

| The person means | Write |
| --- | --- |
| Every row on this page that can be chosen | [A box in the header](#the-html) |
| The rows a search found | [The same, with a filter](#with-a-filter) |
| Every row, on every page | [A button of its own](#every-row-on-every-page) |

## The HTML

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Fruit orders</title>
<h1>Fruit orders</h1>
<form id="orders" action="/orders" method="post">
  <table>
    <caption>Orders, page 1 of 14</caption>
    <thead>
      <tr>
        <th scope="col"><input type="checkbox" id="all" aria-label="Select all orders shown" hidden></th>
        <th scope="col">Order</th><th scope="col">Quinces</th>
      </tr>
    </thead>
    <tbody>
      <tr><td><input type="checkbox" name="order" value="41" aria-label="Select order 41"></td><th scope="row">41</th><td>Champion, 12 kg</td></tr>
      <tr><td><input type="checkbox" name="order" value="42" aria-label="Select order 42"></td><th scope="row">42</th><td>Vranja, 30 kg</td></tr>
      <tr><td>Shipped</td><th scope="row">43</th><td>Vranja, 8 kg</td></tr>
    </tbody>
  </table>
  <p>
    <output name="count"></output>
    <button name="do" value="print">Print</button>
    <button name="do" value="delete">Delete</button>
  </p>
</form>
```

A row that cannot be chosen has its reason where the box would be. Leave the box out rather than `disabled`: the filter below switches a disabled box on. With no script the rows tick and the buttons send. There is no header box and no count.

**Write Print before Delete.** Enter on a box, the header's included, presses [the first button](./what-a-form-does.md#enter-presses-the-first-button).

## What a script adds

```html
<script>
{
  const form = document.getElementById('orders'), all = document.getElementById('all')
  const count = () => {
    const rows = [...form.querySelectorAll('tbody tr')], box = (row) => row.querySelector('[name=order]')
    const shown = rows.filter((row) => !row.hidden), can = shown.map(box).filter(Boolean)
    const ticked = can.filter((b) => b.checked).length
    all.disabled = !can.length
    all.checked = ticked > 0 && ticked === can.length
    all.indeterminate = ticked > 0 && ticked < can.length
    const marked = rows.map(box).filter((b) => b?.checked)
    const sent = marked.filter((b) => !b.disabled)
    const unseen = sent.filter((b) => b.closest('tr').hidden).length
    const fixed = shown.length - can.length, aside = marked.length - sent.length
    form.elements.count.value = `${sent.length} chosen`
      + (unseen ? `, ${unseen} of them not shown` : '')
      + (fixed ? `. ${fixed} cannot be chosen` : '')
      + (aside ? `. ${aside} more ticked, set aside by the filter` : '')
  }
  form.addEventListener('change', (event) => {
    if (event.target === all) for (const row of form.querySelectorAll('tbody tr:not([hidden]) [name=order]')) row.checked = all.checked
    count()
  })
  form.addEventListener('reset', () => setTimeout(count)) // the boxes change after this event
  addEventListener('pageshow', count) // after Back, the browser may have ticked boxes again
  all.hidden = false
  count()
}
</script>
```

The box looks mixed when some rows are ticked. Only a script [can set that](https://html.spec.whatwg.org/multipage/input.html#dom-input-indeterminate), and it is never sent. A press on a mixed box ticks every row, and the next clears them. If your script adds rows or ticks a box, send a `change` from the form: nothing else tells the count.

### With a filter

Decide what a tick means once its row is out of sight. A hidden box that is ticked is **still sent**. A disabled one is [not](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-form-data-set).

| The filter | Writes on a row it takes away | Its tick |
| --- | --- | --- |
| Narrows the choice | `hidden` on the row, `disabled` on its box | is not sent, and returns with the row |
| Narrows only the view, as in a basket | `hidden` on the row | is sent |

Take the first where a wrong guess deletes something. Too little is done, and the person ticks again. Put the field above the form, outside it, so Enter in it sends nothing, and this script after the one above:

```html
<p id="filter" hidden><label>Find <input id="find" type="search"></label></p>
<script>
{
  const form = document.getElementById('orders'), find = document.getElementById('find')
  const filter = () => {
    const word = find.value.trim().toLowerCase()
    for (const row of form.querySelectorAll('tbody tr')) {
      row.hidden = !row.textContent.toLowerCase().includes(word)
      const box = row.querySelector('[name=order]')
      if (box) box.disabled = row.hidden // delete this line to narrow only the view
    }
    form.dispatchEvent(new Event('change'))
  }
  find.addEventListener('input', filter)
  addEventListener('pageshow', filter)
  document.getElementById('filter').hidden = false
}
</script>
```

Disable only the box that chooses. Any other field you disabled with it would not be sent.

### Every row, on every page

A row on another page has no box. So the larger “all” is a separate act, with its number. Put this in the form and its script after the others. The server writes the number of rows that can be chosen, in all three places:

```html
<button type="button" id="every" hidden>Select all 40 open orders</button>
<input type="hidden" name="scope" value="all-40" disabled>
<script>
{
  const form = document.getElementById('orders'), every = document.getElementById('every'), scope = form.elements.scope
  const off = () => { scope.disabled = true; every.disabled = !!form.querySelector('tbody tr[hidden]') }
  every.addEventListener('click', () => {
    for (const box of form.querySelectorAll('tbody [name=order]')) box.checked = true
    form.dispatchEvent(new Event('change'))
    scope.disabled = false
    form.elements.count.value = 'All 40 open orders chosen, on every page'
  })
  form.addEventListener('change', off)
  form.addEventListener('reset', off)
  addEventListener('pageshow', off)
  every.hidden = false
}
</script>
```

Any tick by hand, and any filter, takes the larger “all” back.

## What the server does

| What arrives | It does |
| --- | --- |
| No `order` and no `scope` | Nothing, and says so. An empty choice is never “all” |
| An order that cannot be chosen, or does not exist | Refuses all of it |
| `scope` | Takes every open order, whatever is ticked, if there are still that many |

```js
const choose = (body, open) => { // open: the orders that can be chosen now, as text: ['41', '42']
  const sent = new URLSearchParams(body), ids = sent.getAll('order'), scope = sent.get('scope')
  if (scope !== null) return scope === `all-${open.length}` ? { ids: open } : { status: 422, why: 'The list has changed. Look again.' }
  if (!ids.length) return { status: 422, why: 'Choose an order first.' }
  return ids.every((id) => open.includes(id)) ? { ids } : { status: 422, why: 'One of these orders cannot be chosen any more.' }
}
```

The number in `scope` catches a list that grew or shrank, not one order leaving as another arrived. For Delete, [offer a way back](./delete-or-undo.md). A second press of it is refused: see [sent twice](./sent-twice.md).

## The mistake

A filter that only hides:

```html wrong
<form action="/orders" method="post">
  <table>
    <tr hidden><td><input type="checkbox" name="order" value="41" checked></td><td>Champion</td></tr>
    <tr><td><input type="checkbox" name="order" value="42"></td><td>Vranja</td></tr>
  </table>
  <button name="do" value="delete">Delete</button>
</form>
```

The person sees one row, unticked. Delete sends order 41.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with no stylesheet |
| Not tried | A screen reader, so not how the count is spoken, which we expect at every change; an installed browser; a phone; many hundred rows |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/select-all.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup inside the [table](../../src/components/table.md) element, which then keeps the header's box. The count, the filter and the larger “all” stay yours.
