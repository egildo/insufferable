# Changed by somebody else

*Two people saved one record. Whose value stays? Also searched as: edit conflict, lost update, optimistic locking.*

**Send a version number with the form. If the record has moved on, save nothing: show both values and let the person choose.**

## Which choice

| Since the form was opened | Offer |
| --- | --- |
| Both changed a short value | Two radio buttons, neither chosen, [as below](#the-page-that-comes-back) |
| Both changed a paragraph | Both in full, the person's [to edit](#a-long-text) |
| Only one of them changed it | Nothing to choose. Show the changed value |

## The HTML

The page carries the version, and each value as it was, in hidden fields:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Quince paste</title>
<h1>Quince paste</h1>
<form id="batch" method="post" action="/batches/1" autocomplete="off">
  <input type="hidden" name="version" value="3">
  <input type="hidden" name="sugar-was" value="600">
  <input type="hidden" name="shelf-was" value="Top">
  <p><label>Sugar, g <input name="sugar" inputmode="numeric" value="600" required></label></p>
  <p><label>Shelf <input name="shelf" value="Top" required></label></p>
  <button>Save</button>
</form>
```

### The page that comes back

You wrote 610 g. Meanwhile Mira saved 650 g and moved the batch to the middle shelf. The server answers [`409 Conflict`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409) with this:

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Not saved: Quince paste</title>
<h1>Quince paste</h1>
<form id="batch" method="post" action="/batches/1" autocomplete="off">
  <div role="group" aria-labelledby="news" tabindex="-1" autofocus>
    <h2 id="news">Not saved: Mira changed this batch</h2>
    <p>Choose the sugar, then save.</p>
  </div>
  <input type="hidden" name="version" value="4">
  <input type="hidden" name="sugar-was" value="650">
  <input type="hidden" name="shelf-was" value="Middle">
  <fieldset>
    <legend>Sugar, g</legend>
    <label><input type="radio" name="sugar" value="610" required> Yours: 610</label>
    <label><input type="radio" name="sugar" value="650" required> Mira's: 650</label>
  </fieldset>
  <p><label>Shelf <input name="shelf" value="Middle" required aria-describedby="moved"></label>
    <small id="moved">Mira moved it from Top.</small></p>
  <button>Save</button>
  <a href="/batches/1">Leave it as Mira saved it</a>
</form>
```

In it, `version` and each `-was` hold what is stored now, even where the field shows something else. With `autocomplete="off"`, the browser does not put old typing back beside a new version: without it, Firefox after a reload and Playwright's WebKit after Back did, and a Save would have written over Mira unseen.

Both pages work with no script and no stylesheet. It is a [refusal like any other](./refused-by-the-server.md): the news is in the title and takes the focus.

## What a script adds

It saves without leaving the page, and takes the form from whichever page the server answers with, so there is one template. Put it after the form, on the first page.

```html
<p id="said" role="status"></p>
<script>
{
  const said = document.getElementById('said')
  let waiting = false
  document.addEventListener('submit', async (event) => {
    const form = event.target
    if (form.id !== 'batch') return
    event.preventDefault()
    if (waiting) return
    waiting = true
    const body = new URLSearchParams(new FormData(form))
    const typed = form.querySelectorAll('input:not([type=hidden], [type=radio]), textarea')
    for (const field of typed) field.readOnly = true
    form.querySelector('[role=alert]')?.remove()
    said.textContent = 'Saving…'
    try {
      const answer = await fetch(form.action, { method: 'POST', body, signal: AbortSignal.timeout(10_000) })
      const fresh = new DOMParser().parseFromString(await answer.text(), 'text/html').getElementById('batch')
      if (!fresh || !(answer.ok || [409, 422].includes(answer.status))) throw new Error()
      const here = form.contains(document.activeElement)
      form.replaceWith(fresh)
      said.textContent = answer.ok ? 'Saved.' : ''
      const news = fresh.querySelector('[autofocus]')
      if (news) news.focus()
      else if (here) fresh.querySelector('button').focus()
    } catch {
      for (const field of typed) field.readOnly = false
      said.textContent = ''
      form.append(Object.assign(document.createElement('p'), { role: 'alert', textContent: 'We could not tell whether this was saved. Save again: the same values twice do no harm.' }))
    }
    waiting = false
  })
}
</script>
```

- **Text fields are read-only while it waits**, so nothing typed is thrown away with the old form. A radio button, checkbox or select cannot be: a change to one then is lost.
- **A [refused](./refused-by-the-server.md) form, `422`, is shown too.**
- **The form is replaced,** so a listener goes on `document`, not on the form.

The person learns of the change at Save. If your page hears of it sooner, leave a field they have typed in, the version and the `-was` fields as they are. Save then still asks.

## What the server does

`merge` says what each field of the returned page shows. `record` holds the stored values as text.

```js
function merge(record, sent) {
  const names = ['sugar', 'shelf']
  if (names.every((name) => sent.get(name) === record[name])) return { status: 303 }
  if (sent.get('version') === String(record.version)) return { status: 303, write: Object.fromEntries(names.map((name) => [name, sent.get(name)])) }
  const fields = Object.fromEntries(names.map((name) => {
    const mine = sent.get(name), theirs = record[name], was = sent.get(`${name}-was`)
    if (mine === theirs || mine === was) return [name, { value: theirs, before: theirs === was ? null : was }]
    if (theirs === was) return [name, { value: mine }]
    return [name, { choose: [mine, theirs] }]
  }))
  return { status: 409, fields }
}
```

| What arrives | Answer |
| --- | --- |
| The stored version | Write, raise the version, `303` to the page with the form |
| An old version, with the values now stored | `303`: a save [sent twice](./sent-twice.md) |
| An old version, other values, or none | `409`, with the newest values and version |
| A record that has been deleted | Say so, and keep the answers in view, as for [a problem with no field](./refused-by-the-server.md#the-html) |

**Compare and write in one step**, or two saves can both pass. In SQL, if this changes no row, somebody got there first:

```sql
UPDATE batches SET sugar = ?, shelf = ?, version = version + 1 WHERE id = ? AND version = ?
```

The `-was` fields only decide what is shown. Escape what you write back, and check who may save. For an API, HTTP has [`If-Match` and `412`](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/If-Match). A form cannot send that header.

### A long text

Keep theirs in view under the person's own, which they can edit. This piece replaces the radio buttons; add `method` to `names`, and a `method-was` field:

```html
<p><label>Method, yours <textarea name="method" rows="4">Stir until it sets.</textarea></label></p>
<p>Mira's, as saved:</p>
<blockquote>Stir until it leaves the pan.</blockquote>
```

A `textarea` sends line ends as `\r\n`, so make them `\n` in all three values before comparing.

## The mistake

```html wrong
<form method="post" action="/batches/1">
  <label>Sugar, g <input name="sugar" value="600"></label>
  <button>Save</button>
</form>
```

With no version, the last save wins. Mira's 650 g is written over, and neither of you is told.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, with a server of the check's own, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with no stylesheet |
| Not tried | A database, and so the SQL. An installed browser, a screen reader, a deleted record |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/changed-by-somebody-else.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup: the [field](../../src/components/field.md) draws the fields, the [choice](../../src/components/choice.md) the radio buttons. An inspector, where the news may come before Save, keeps the field and puts the radio buttons under it: [property rows](../../src/components/properties.md#a-value-changed-elsewhere).
