# All of these, and only these

“Show me the Vranja ones. All of these. Delete.” The person means the rows in front of them. “Tick two here, search again, tick two more. Print the four.” Here the rows out of sight are meant as well. The page looks the same in both cases: a table, a filter, a box in each row.

**The fact that decides** is what the filter narrows. In the first sentence it narrows the *choice*. In the second it narrows only the *view*, and the choice goes on growing. One attribute carries the difference. A form [leaves out a disabled box and an unticked one](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-form-data-set), and `hidden` is not among its reasons (read). So a ticked row that is only hidden is still sent.

| | The filter writes | Then a tick out of sight |
| --- | --- | --- |
| It narrows the choice | `hidden` on the row, `disabled` on its box | is not sent, and returns when the filter goes |
| It narrows the view | `hidden` on the row | is sent |

I recommend the first, always with a count in words. If the page has guessed wrong, too little is done, and the rest must be ticked again on the page that comes back (reasoned). A wrong guess the other way deletes what nobody was looking at. The second sentence also comes out right on such a page, provided the filter is lifted before Print.

## The document

```html
<h1>Fruit orders</h1>
<p id="filter" hidden><label>Find <input id="find" type="search"></label></p>

<form id="orders" action="/orders" method="post">
  <table>
    <caption>Orders 41 to 43, the first page of 40</caption>
    <thead>
      <tr>
        <th scope="col"><input type="checkbox" id="all" aria-label="Select all orders shown" hidden></th>
        <th scope="col">Order</th><th scope="col">Quinces</th><th scope="col">Paid</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><input type="checkbox" name="order" value="41" aria-label="Select order 41"></td>
        <th scope="row">41</th><td>Champion, 12 kg</td>
        <td><input type="checkbox" name="paid" value="41" aria-label="Order 41 is paid"></td>
      </tr>
      <tr>
        <td><input type="checkbox" name="order" value="42" aria-label="Select order 42"></td>
        <th scope="row">42</th><td>Vranja, 30 kg</td>
        <td><input type="checkbox" name="paid" value="42" aria-label="Order 42 is paid" checked></td>
      </tr>
      <tr>
        <td><input type="checkbox" name="order" value="43" aria-label="Select order 43"></td>
        <th scope="row">43</th><td>Vranja, 8 kg</td>
        <td><input type="checkbox" name="paid" value="43" aria-label="Order 43 is paid"></td>
      </tr>
    </tbody>
  </table>
  <p>
    <output name="count"></output>
    <button name="do" value="print">Print</button>
    <button name="do" value="delete">Delete</button>
    <button name="do" value="print-all">Print all 40 orders</button>
  </p>
</form>

<script>
{
  const form = document.getElementById('orders')
  const find = document.getElementById('find')
  const all = document.getElementById('all')
  const rows = () => [...form.querySelector('table').tBodies].flatMap((body) => [...body.rows])
  const box = (row) => row.querySelector('[name=order]') // the box that speaks for the row, if it has one
  const shown = () => rows().filter((row) => !row.hidden && box(row))

  // The header's box reports the rows that show.
  const header = () => {
    const ticked = shown().filter((row) => box(row).checked).length
    all.disabled = shown().length === 0
    all.checked = ticked > 0 && ticked === shown().length
    all.indeterminate = ticked > 0 && ticked < shown().length
  }

  // The words report what the form will send, and what it will not.
  const count = () => {
    const ticked = rows().filter((row) => box(row)?.checked)
    const chosen = ticked.filter((row) => !box(row).disabled)
    const unseen = chosen.filter((row) => row.hidden).length
    const aside = ticked.length - chosen.length
    form.elements.count.value = (chosen.length ? `${chosen.length} chosen` : 'None chosen')
      + (unseen ? `, ${unseen} of them not shown` : '')
      + (aside ? `. ${aside} more ticked, set aside by the filter` : '')
  }

  const filter = () => {
    const word = find.value.trim().toLowerCase()
    for (const row of rows()) {
      row.hidden = !row.textContent.toLowerCase().includes(word)
      if (box(row)) box(row).disabled = row.hidden // without this line, the filter narrows only the view
    }
    header()
    count()
  }

  form.addEventListener('change', (event) => {
    if (event.target === all) for (const row of shown()) box(row).checked = all.checked
    header()
    count()
  })
  find.addEventListener('input', filter)
  addEventListener('pageshow', filter) // Back may bring back ticks, and a word in the field

  document.getElementById('filter').hidden = all.hidden = false
  filter()
  window.filter = filter // for the app, when it has changed the rows
}
</script>
```

- **Two boxes, two names.** `order` says “act on this one”. `paid` is a fact about the order. The script finds the row's box by its name, so *Paid* is never swept along.
- **An order that cannot be chosen has no box.** Write the reason in its place: “Shipped”. Do not send its box `disabled`: here that attribute belongs to the filter, whose first run switches the box on, and “Select all” then sends the order (observed).
- **The filter is outside the form**, so Enter in the search field cannot send the orders. It searches all the text of a row, even the choices in a closed list: one offering “Vranja bin” makes its row a Vranja one. Give such a list its own cell and search the others (observed).
- **Print comes before Delete.** Enter on a box, the header's included, does not tick it: it presses the [first submit button](./README.md#enter-in-a-form) in the form. With Delete written first, Enter deleted. A button inside a row comes earlier still, so point its `form` attribute at a form of its own (observed).
- **The filter and the header's box start `hidden`**, because without the script they do nothing. The rows still tick and the buttons still send.
- **The braces** keep the script's names to itself. Another script on the page with a `form` of its own would otherwise stop one of the two (observed).
- **“Select all orders shown”** says which “all”. It is read out and not seen, so for the eye the count does that work.

The page asks four things of the server.

- A Print or a Delete that arrives with no `order` does nothing and says so. Only an explicit request, here `print-all`, means the whole list.
- An order that may not be chosen is refused, whatever the page sent.
- Print and Delete read `order` alone.
- Delete keeps what it took. The page that answers names those orders and offers them back, as in [Take it away, and let me have it back](./let-me-have-it-back.md). If nothing can be kept, it asks first, with the number.

Every ticked *Paid* box in the form travels too, hidden rows included. Do not disable those boxes along with the row's: they then send nothing, and a server that reads a missing `paid` as “not paid” would unpay the order. If the page also saves *Paid*, give those boxes `form="flags"`, a second form with its own button, and they stay behind (observed).

## What the person sees

On the page above, order 41 is ticked, “vranja” is typed in *Find*, and the header's box is pressed (observed). The [specimen](./all-of-these.html) has six orders, a second filter, and a switch between the two meanings.

| | The choice is narrowed | The view is narrowed |
| --- | --- | --- |
| Filter on | Header clear. “None chosen. 1 more ticked, set aside by the filter” | Header clear. “1 chosen, 1 of them not shown” |
| Header pressed | “2 chosen. 1 more ticked, set aside by the filter” | “3 chosen, 1 of them not shown” |
| Sent now | 42 43 | **41** 42 43 |
| Filter lifted | three ticked, three sent | the same |

In both, the header's box reads as fully ticked over two rows while a third waits elsewhere. That is why the words are owed.

From mixed, the first press ticks every row shown and the second clears them. With no row showing, the box is disabled. The mixed look is a [property that only script can set](https://html.spec.whatwg.org/multipage/input.html#dom-input-indeterminate), and it is never sent.

## When the header stops being true

The browser says nothing when a tick changes without a hand on it, so the page must count again itself.

| What happened | What the page does |
| --- | --- |
| A row was added, removed or replaced by script | Calls `filter()` after writing the rows |
| Script set `checked` | Calls `filter()` |
| Back | The `pageshow` line. Without it, Chromium put back the word in the field and the ticks, filtered nothing, said “None chosen” and sent two orders. Firefox and WebKit were right without it |
| A Reset button, if there is one | Counts in a `setTimeout` from the form's `reset` event: the boxes change after the event, `indeterminate` stays, and the reset empties the `output` |

All four faults and their cures were observed, in all three engines but for Back. Removing a row someone is standing on is a matter for [Put me back where I was](./put-me-back.md).

## The whole list

A row on another page has no box, and nothing in HTML stands for it. So the larger “all” is a sentence with its number: **Print all 40 orders**. As a submit button it needs no script and no state, and the server ignores the ticks sent beside it.

The page above offers the whole list to Print alone. If Delete may take it too, one choice replaces that button:

```html
<button type="button" id="every" hidden>Select all 40 orders</button>
<input type="hidden" name="scope" value="all-40" disabled>
```

A press ticks the rows on this page and enables the field, and the count says “All 40 orders chosen, on every page”. Print and Delete then send `scope`, which overrides the ticks. Any tick by hand and any filter disables the field again, and the button is disabled while the filter sets a row aside. The specimen has the script (observed). The number travels so that the server can refuse when the list has grown; it does not notice one order leaving as another arrives (reasoned). Of the systems we read, Gmail, Polaris and PatternFly also make this second “all” a separate act, and the first two put the number in it.

## Leave the rest as they were

“Mark these as ripe, and leave the rest alone.” Five trees, two ripe and three not. If one fact changes, a button is enough: “Mark 5 as ripe”. If several may, a “Change” button beside Print sends the ticks, and the server answers with a form that carries them, where **an empty answer changes nothing**.

```html
<h1>Change 5 trees</h1>
<form action="/trees" method="post">
  <input type="hidden" name="tree" value="3">
  <!-- one for each tree chosen -->
  <p><label>Ripe
    <select name="ripe">
      <option value="">Leave as they are: 2 ripe, 3 not</option>
      <option value="yes">Ripe</option>
      <option value="no">Not ripe</option>
    </select></label></p>
  <p>
    <label for="note">New note</label>
    <input id="note" name="note" aria-describedby="note-hint">
    <small id="note-hint">Left empty, each tree keeps the note it has.</small><br>
    <label><input type="checkbox" name="clear" value="note"> Remove the notes from all 5</label>
  </p>
  <button>Change 5 trees</button>
</form>
```

A checkbox cannot ask this. Mixed and unticked send the same nothing, and once pressed it cannot be mixed again (observed). Text has the same trap: a note never touched and a note emptied on purpose both arrive as `note=`. Hence the second box. In [its specimen](./all-of-these-change.html), left alone, changed and emptied arrived as three different things, with and without script (observed). If both a note and “Remove” arrive, the server refuses and says why.

## The near misses

- **A mark that reports, or one that replies.** The header's mixed box sums up answers that stand elsewhere on the page. “Leave as they are” is itself an answer, so it needs a value that can be sent.
- **All and none outside a table.** Use two buttons, `type="button"`, when people start from everything or nothing, as in the testbench. They have no state to fall out of step. A box earns its script when it must also say “some”.
- **The arrows** belong to [Read it, work down it, or write in it](./read-work-or-write.md).

## With the kit

Wrap the table in [`<insufferable-table>`](../../../src/components/table.md) and drop `header()`, its calls and the line that answers the header's box. The rest stays the page's: the filter, the count and the larger “all”. After Back or a Reset, send one `change` event from a row's box, because the element does not count again by itself (observed).

**Not yet, though, on a table like this one.** As shipped, the header's box also ticked every *Paid* box. With the view narrowed it took the hidden rows, and with no row showing it chose all six orders of the specimen (observed). Until that is repaired, keep the page's own script and leave the element out, or keep a second checkbox out of the table and let the filter write both attributes.

The repair is [the map's definition](../map/working.md#the-definition): the enabled box in the first cell of each row without `hidden`. With it the element agreed with the page's own script on what was ticked and sent. I would keep that rule over asking whether a row is visible, as the grid does. That test does skip a row hidden by a class, but the element hears no class change, so the header went stale until the next press (observed). The price is a sentence in the document: filter with `hidden`.

## The proof

[Trial](../probes/recipe-all-of-these-trial.mjs), [return, change form and this page's own markup, as written and as strangers changed it](../probes/recipe-all-of-these-lead.mjs), [which boxes](../probes/recipe-all-of-these-membership.mjs), [Back, Reload and Reset](../probes/recipe-all-of-these-return.mjs), [records that disagree](../probes/recipe-all-of-these-disagree.mjs), [a stranger's build](../notes/recipes/all-of-these-built.mjs): Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

- **What should break it:** delete the `disabled` line, and the hidden tick is sent. Delete the `pageshow` line, and in Chromium the count is false after Back.
- **What should not:** a row added and followed by `filter()`, a row with no box, a small table inside a cell, a second `tbody` (observed); another checkbox column or a sort (reasoned: the script goes by the box's name and not by its place).
- **Where it ends:** the script cannot tell a box the server disabled from one it disabled itself, and unlocks both.

No standard says what a header's box should take, and the systems disagree: Carbon takes the filtered rows, while the Ministry of Justice's script takes every box it was given, hidden or not ([sources](../notes/recipes/all-of-these-sources.md), read). We found no published test of whether people notice the count.

**Unknown:** Back in installed Chrome, Safari and Firefox. To settle it, tick a row, filter, follow a link, come back, and compare the count with the ticks. Also unknown is how a screen reader speaks the count, which an `output` may announce at every tick.

## The view

Narrow the choice, say the number, and give the larger “all” its own button. The writer pays some fifty lines of script, and leaves `hidden` and `disabled` in these rows to the filter. The person who gathers across searches pays by lifting the filter before Print.

I would narrow only the view on a page whose whole purpose is gathering, where the acts are harmless: a print list, a basket. The place of “Select all” is less certain. [Adrian Roselli advises](https://adrianroselli.com/2025/07/check-uncheck-all-in-a-table.html) putting it outside the table, unless tests with users say otherwise, because in the header it names the whole column for a screen reader (read). I keep it there for now: it stands over the boxes it governs, and the kit's element looks for it there. If a hearing confirms his report, it moves above the table with its words visible, and the script still finds it by its id. If people were seen to print too little because they missed “set aside by the filter”, that sentence should become a button that lifts the filter.
