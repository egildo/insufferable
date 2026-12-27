# The day I know, or the day I am looking for

“Picked on the 12th of November.” The date is written on the crate, and she copies it. “Which Saturday is free?” There she has no date yet, only a condition. One fact decides: **does she already hold the date?** If not, each day must say the thing she is choosing by.

An appointment is a near miss: it is a promise between two clocks, and must name whose. A month only to look at is a table. Two dates that disagree belong to [It said no](./refused-and-corrected.md).

## She holds it

```html
<form method="post" action="/pickings">
  <label>Picked on <input type="date" name="picked" min="2026-09-01" max="2026-12-31" required></label>
  <button>Save</button>
</form>
```

Always give a `min`. As one types a year, Chromium passes through 2, 20 and 202 and sends `change` at each. Without `min` those years are valid, and pressing Save after two digits sends the year 20 ([observed](../probes/recipe-the-day-trial.mjs)). With it, an app that saves on `change` can ask `validity.valid` first.

Promise no order in the label: the browser chooses it. The server checks again.

## She is looking for it

```html
<form method="post" action="/visits">
  <fieldset>
    <legend>Saturdays in November 2026</legend>
    <p><label><input type="radio" name="day" value="2026-11-07" required disabled> 7 November, taken</label></p>
    <p><label><input type="radio" name="day" value="2026-11-14" required> 14 November, free</label></p>
    <p><label><input type="radio" name="day" value="2026-11-21" required> 21 November, free, mornings only</label></p>
    <p><label><input type="radio" name="day" value="2026-11-28" required disabled> 28 November, taken</label></p>
  </fieldset>
  <button>Ask for this day</button>
</form>
```

The list shows the answer and takes it, without script. Arrows skip the taken days and choose as they move, so nothing may happen before the button. After the last free day Chromium and Firefox go round to the first; WebKit stops.

A date field cannot do this. `step="7"` counts from `min`, so it keeps to Saturdays only when `min` is a Saturday, and even then it accepts a taken one ([observed](../probes/recipe-the-day-trial.mjs)). Suggestions from a `datalist` do not appear on it in Firefox ([read](https://github.com/mdn/browser-compat-data/blob/main/html/elements/datalist.json)).

`disabled` is right here, though [Did it take?](./did-it-take.md#why-is-this-grey) keeps an unavailable button within reach. Arriving at a radio with the arrows chooses it, and one that is only `aria-disabled` is sent like any other ([observed](../probes/recipe-the-day-trial.mjs)). The price is that someone who only tabs and arrows may miss the word “taken”. Where that matters, name the taken days in a sentence before the list.

When every day is taken, `required` has nothing to hold: the form is valid and sends no day ([observed](../probes/recipe-the-day-trial.mjs)). Serve “No Saturday is free in November” instead, with a link to December and no button.

The list is long: a dozen days, not a year (reasoned). The server must still refuse a form with no day, and a day taken meanwhile.

## She finds it by its place in the week

“A Thursday, about three weeks from now.” The field's own picker serves. Add the kit's [calendar](../../../src/components/calendar.md) only where the month should stay in sight, or follow the page's language and week. GOV.UK [says](https://design-system.service.gov.uk/patterns/dates/) never to make a calendar that depends on JavaScript the only way in (read). So the field stays outside it and holds the answer.

```html
<link rel="stylesheet" href="/node_modules/insufferable/dist/insufferable.css">

<form method="post" action="/pickings">
  <p><label>Pick on <input type="date" name="on" id="on" min="2026-11-01" max="2026-12-31" required></label></p>
  <insufferable-calendar id="month" month="2026-11" min="2026-11-01" max="2026-12-31" previous="Previous month" next="Next month">
    <p>Type the date in the field above.</p>
  </insufferable-calendar>
  <p><button>Save</button></p>
</form>

<script type="module" src="/node_modules/insufferable/dist/components/icon.js"></script>
<script type="module" src="/node_modules/insufferable/dist/components/calendar.js"></script>
<script type="module">
  const on = document.getElementById('on'), month = document.getElementById('month')
  const follow = () => {
    const day = on.validity.valid ? on.value : ''
    month.setAttribute('value', day)
    if (day) month.setAttribute('month', day.slice(0, 7))
  }
  follow()
  addEventListener('pageshow', follow) // Chromium gives a date back only now
  on.addEventListener('change', follow)
  month.addEventListener('command', ({ command, source }) => {
    if (command === '--select' && source.ariaDisabled !== 'true') on.value = source.value
  })
</script>
```

The last script is the page's own, and is the price. The kit does not join the two: the calendar takes attributes, sends commands and puts nothing in the form. A press on a day sends the command `--select`, even from a day outside `min` and `max`, hence the check. Writing the field from a script sends no `change`, so an app that saves on `change` must save there too ([observed](../probes/recipe-the-day-month.mjs)).

The sentence between the tags is true until the calendar's script arrives. The element then erases whatever stands there, even a field with a date in it ([observed](../probes/answers-lead.mjs)).

The calendar knows only its bounds. It cannot mark one day inside them as taken, nor say why. When single days are taken, use the list.

## The proof

[The plain page](./the-day.html) and [its probe](../probes/recipe-the-day-trial.mjs); [the page with the month](./the-day-month.html) and [its probe](../probes/recipe-the-day-month.mjs), which also runs the markup above. Both ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

Unknown: how a date is typed in installed Safari, which a person at its keyboard would settle, since typing left the field empty in Playwright's WebKit; and whether a screen reader user who only tabs and arrows ever hears “taken”.

I recommend the field and the list, and the calendar rarely. Two things would change my mind: typing that fails in Safari, which argues for three text fields; or a real tool whose people compare a whole month of marked days, which argues for a word on the calendar's day.
