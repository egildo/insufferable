# One answer changes the next

*The list depends on what I chose above. Also searched as: dependent dropdown, cascading select, chained selects, country then city.*

**If the pairs are few, write one `select` with a group for each first answer: it needs no script and cannot send a pair that you did not write.**

## Which way

| The pairs | Write | The price |
| --- | --- | --- |
| Few enough to read in one list | [one list with groups](#the-html) | A second answer that fits two groups is written twice |
| Many | [two steps](#in-two-steps) | One more page |
| Many, and both answers must be on one page | two lists and [a script](#what-a-script-adds) | The script is yours to keep |

## The HTML

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>New batch</title>
<h1>New batch</h1>
<form method="post" action="/batches">
  <p><label>Season and variety <select name="batch" required>
    <option value="">Choose one</option>
    <optgroup label="Autumn">
      <option value="Autumn/Vranja">Vranja, autumn</option>
      <option value="Autumn/Bramley">Bramley, autumn</option>
    </optgroup>
    <optgroup label="Winter">
      <option value="Winter/Vranja">Vranja, winter</option>
      <option value="Winter/Belle">Belle, winter</option>
    </optgroup>
  </select></label></p>
  <button>Save</button>
</form>
```

It works with no script and no stylesheet. The browser sends the option's `value` and not the group's name, so each value carries both answers. The season stands in each option's words too, so a closed list still says which Vranja was chosen.

### In two steps

The first form asks for the season and sends it in the address. This is a piece of the first page:

```html
<form action="/batches/new">
  <label>Season <select name="season"><option>Autumn</option><option>Winter</option></select></label>
  <button>Choose a variety</button>
</form>
```

The server answers `/batches/new?season=Winter` with the second form, which holds only that season's varieties, and `/batches/new` with the first:

```html
<form method="post" action="/batches">
  <p>Season: Winter. <a href="/batches/new">Change the season</a></p>
  <input type="hidden" name="season" value="Winter">
  <p><label>Variety <select name="variety" required>
    <option value="">Choose a variety</option>
    <option>Vranja</option>
    <option>Belle</option>
  </select></label></p>
  <button>Save</button>
</form>
```

## What a script adds

It narrows the second list on the same page, and remembers what the person chose. Each variety names its seasons in `data-in`. This is a piece of a page:

```html
<form id="cooking" method="post" action="/batches">
  <p><label>Season <select name="season">
    <option>Autumn</option><option>Spring</option><option>Summer</option><option>Winter</option>
  </select></label></p>
  <p><label>Variety <select name="variety" required>
    <option value="">Choose a variety</option>
    <option data-in="Autumn">Champion</option>
    <option data-in="Autumn Summer Winter">Vranja</option>
    <option data-in="Spring">Pink Lady</option>
    <option data-in="Winter">Belle</option>
  </select></label> <span id="gone" role="status"></span></p>
  <button>Save</button>
</form>
<script>
{
  const form = document.getElementById('cooking'), { season, variety } = form.elements
  const gone = document.getElementById('gone'), [none, ...all] = variety.options
  let wanted = '' // what the person last chose
  function offer(standing) { // the answer the page opened with stays, even if the season disagrees
    variety.replaceChildren(none, ...all.filter((o) => o.value === standing || o.dataset.in.split(' ').includes(season.value)))
    variety.value = wanted
    const lost = variety.value !== wanted
    if (lost) variety.value = ''
    gone.textContent = lost ? `No ${wanted} in ${season.value.toLowerCase()}. Choose another.` : ''
  }
  function begin() { wanted = variety.value || wanted; offer(variety.value) }
  variety.addEventListener('change', () => { wanted = variety.value; gone.textContent = '' })
  season.addEventListener('change', () => offer())
  // Not before: after Back the browser may put both answers in late, and needs the whole list to do it.
  addEventListener('pageshow', begin)
  form.addEventListener('reset', () => { wanted = ''; variety.replaceChildren(none, ...all); setTimeout(begin) })
}
</script>
```

Without the script both lists are whole, and the server judges the pair.

- **Remember what was chosen, not what the list last held.** Choose Vranja, pass through Spring to Summer, and Vranja is chosen again. The memory is the page's own: after Back has built the page again, an emptied choice stays empty, with no words.
- **When the choice is not offered, the list goes back to “Choose a variety” and the words say why.** `required` then stops Save. The words go into [a place that is there from the start](./names-and-announcements.md#the-place-for-news-is-there-first).
- **A saved pair that disagrees stays as it is** when the page opens. Nobody has touched it. Once the season changes, it is judged like any other.
- **A `select` answers for the person.** Season sends Autumn even if nobody chose it. If a guess would be a false answer, begin with an empty option and `required`.
- **Emptying the list fires no event.** If other code listens to the list, [send one](./what-a-form-does.md#what-a-script-changes-in-silence).

## What the server does

Any pair can arrive: from a page without the script, from an old page, or from a request that somebody wrote.

| What arrives | It answers |
| --- | --- |
| A season and a variety that go together | Saves, then `303` |
| A pair that does not | [`422`](./refused-by-the-server.md), the form filled in, naming both: “There is no Pink Lady in winter.” |
| One answer, or none | `422` |
| A season or a variety you do not have | `422` |
| The same pair again | Your rule: see [sent twice](./sent-twice.md) |

Check against your own list, not the one on the page. Here `sent` is what arrived, as `URLSearchParams`, from any of the three forms:

```js
const seasons = new Map([
  ['Champion', ['Autumn']], ['Bramley', ['Autumn']], ['Vranja', ['Autumn', 'Summer', 'Winter']],
  ['Pink Lady', ['Spring']], ['Belle', ['Winter']],
])
const accepts = (sent) => {
  const [season, variety] = sent.has('batch') ? sent.get('batch').split('/') : [sent.get('season'), sent.get('variety')]
  return seasons.get(variety)?.includes(season) ?? false
}
```

## The mistake

The second list waits, switched off, for a script to switch it on.

```html wrong
<label>Season <select name="season"><option>Autumn</option><option>Winter</option></select></label>
<label>Variety <select name="variety" disabled><option>Choose a season first</option></select></label>
```

If the script does not arrive, it stays off, and nothing of it [is sent](./what-a-form-does.md#hidden-read-only-disabled). Serve it whole and let the script narrow it.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, the server's function with made-up requests, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS |
| Not tried | A screen reader, so whether the reason is read out is what we expect; a phone; an installed browser, where an arrow on a closed list may change it at once |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/one-answer-changes-the-next.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The [field](../../src/components/field.md) draws these lists.
