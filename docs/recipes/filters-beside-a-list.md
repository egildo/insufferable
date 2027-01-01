# Filters beside a list

*Filters at the side on a computer, folded away on a phone. Also searched as: faceted search, filter sidebar, mobile filters.*

**Write one `form` with `method="get"`, so that every filtered list has an address. Fold it in a `details`, which a few lines of script open where there is room.**

## Which way

| You want | Write |
| --- | --- |
| A filtered list to send, bookmark or come back to | This form: the filters are in the address |
| The list to change with no loading | This form first. Then [owe what a loading gave](./a-page-changed-by-script.md), and see [late, empty or failed](./late-empty-or-failed.md) |
| Filters set once, then out of the way at every width | [A modal dialog](./sidebar-drawer-or-dialog.md#over-the-page) |
| The same list drawn another way | [Radio buttons and one list](./link-tab-or-radio.md#one-list-drawn-two-ways) |

## The HTML

This is what the server sends for `/batches?fruit=quince`.

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quince: 1 of 3 batches</title>
<style>
  @media (width >= 48rem) {
    .desk { display: grid; grid-template-columns: 16rem 1fr; gap: 1.5rem; align-items: start }
  }
</style>
<h1>Batches</h1>
<div class="desk">
  <form method="get" action="/batches" autocomplete="off">
    <details>
      <summary>Filters</summary>
      <p><label>Name contains <input type="search" name="q" value=""></label></p>
      <fieldset>
        <legend>Fruit</legend>
        <label><input type="checkbox" name="fruit" value="quince" checked> Quince</label>
        <label><input type="checkbox" name="fruit" value="medlar"> Medlar</label>
      </fieldset>
      <button>Show batches</button>
    </details>
  </form>
  <section aria-labelledby="count">
    <h2 id="count">1 of 3 batches</h2>
    <ul aria-label="Filtered by">
      <li>Quince <a href="/batches" aria-label="Remove Quince">×</a></li>
    </ul>
    <ul>
      <li><a href="/batches/1">Vranja</a></li>
    </ul>
  </section>
</div>
```

With no script the filters are folded at both widths, and one press opens them. Sending works the same.

- **The count is in words,** as a heading and, once something is filtered, in the title.
- **What is filtered now stands outside the fold,** so a phone shows it. Each `×` is a link to the same list without that one filter.
- **`autocomplete="off"`** stops the browser putting a tick back after Back, beside a list that it does not describe.

## What a script adds

It opens the fold where there is room, where `Filters` can still close it. Put it after the form.

```html
<script>
{
  const form = document.querySelector('form[action="/batches"]'), fold = form.querySelector('details')
  const wide = matchMedia('(width >= 48rem)')
  const fit = () => { fold.open = wide.matches || fold.contains(document.activeElement) }
  wide.addEventListener('change', fit)
  fit()
  addEventListener('pageshow', (event) => { if (event.persisted) form.reset() }) // a page kept alive for Back still holds the unsent ticks
}
</script>
```

- **On a phone** the filters start folded, and after `Show batches` the new page starts folded too, with the results in view.
- **The window narrows while someone is in a filter,** as when a tablet is turned. The second half of `fit` leaves the fold open. Without it, the focus falls to the page.

CSS alone can hold a `details` open through [`::details-content`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/::details-content), but in Playwright's WebKit the fields stayed hidden.

## What the server does

| What arrives | It answers |
| --- | --- |
| `/batches` | Every batch, “3 batches”, nothing under “Filtered by” |
| An empty `q`, as the form sends with no name typed | As if it were not there |
| `fruit` twice, with two fruits | Batches of either. Different kinds of filter must all match |
| The same fruit twice, or one it does not know | Once, or not at all. Anyone can write an address |
| Filters that match nothing | `200`, “0 of 3 batches”, the filters still listed, and the way out below |

```html
<p>No batches match. <a href="/batches">Show all batches</a></p>
```

This works out what to write. Your template puts each part where the page above has it, and marks as `checked` the boxes in `fruit`. Escape `q` and every other word from the address, [as for a refused form](./what-a-refused-form-keeps.md).

```js
const fruits = { quince: 'Quince', medlar: 'Medlar' }

function filtered(query, batches) { // query is a URLSearchParams
  const q = (query.get('q') ?? '').trim()
  const fruit = [...new Set(query.getAll('fruit'))].filter((name) => Object.hasOwn(fruits, name))
  const found = batches.filter((batch) => batch.name.toLowerCase().includes(q.toLowerCase()) && (!fruit.length || fruit.includes(batch.fruit)))
  const without = (name, value) => {
    const rest = new URLSearchParams(query)
    rest.delete(name, value)
    if (!rest.get('q')?.trim()) rest.delete('q')
    return rest.size ? `/batches?${rest}` : '/batches'
  }
  const chosen = [
    ...(q ? [{ words: `“${q}”`, href: without('q', query.get('q')) }] : []),
    ...fruit.map((name) => ({ words: fruits[name], href: without('fruit', name) }))
  ]
  const noun = batches.length === 1 ? 'batch' : 'batches'
  const count = chosen.length ? `${found.length} of ${batches.length} ${noun}` : `${batches.length} ${noun}`
  const title = chosen.length ? `${chosen.map((one) => one.words).join(', ')}: ${count}` : 'Batches'
  return { q, fruit, found, chosen, count, title }
}
```

## The mistake

Sending the form at each change.

```html wrong
<form action="/batches">
  <fieldset>
    <legend>Store</legend>
    <label><input type="radio" name="store" value="" checked onchange="this.form.requestSubmit()"> Any</label>
    <label><input type="radio" name="store" value="cellar" onchange="this.form.requestSubmit()"> Cellar</label>
    <label><input type="radio" name="store" value="cold" onchange="this.form.requestSubmit()"> Cold store</label>
  </fieldset>
</form>
```

One press of an arrow loads a new page, with the focus back at the top. From “Any” to “Cold store” takes two loads, with a Tab back to the buttons between them. WCAG [asks you to warn people first](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html) when changing a setting changes the context.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, on a server of the check's own, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, at 1200 and 390 px |
| Not tried | A screen reader, an installed browser, a phone, its keyboard and its Back gesture. A page kept alive for Back, outside Chromium |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/filters-beside-a-list.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [disclosure](../../src/components/disclosure.md) draws the fold, and the markup stays as it is.
