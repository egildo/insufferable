# Picking a day

*The day I know, or the day I am looking for. Also searched as: date picker, calendar.*

**If the person already holds the date, give a date field. If they are looking for one, list the days, and let each say what decides it.** The server checks the day again: somebody else may have taken it.

## Which control

| The person | The control |
| --- | --- |
| Holds the date: it is written on the crate, or is their birthday | [A date field](#the-html) |
| Looks for a free day among a dozen or so | [A list of radio buttons](#a-list-of-days) |
| Knows the day by its place in the week, such as a Thursday in three weeks | [The date field](#the-html), whose own picker shows a month |

A calendar widget of your own is for a month that must stay in sight. It costs a script, a grid with its own keys and day names in the page's language, and the date field stays beside it: GOV.UK says [never to make it the only way in](https://design-system.service.gov.uk/patterns/dates/).

## The HTML

```html
<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Record a picking</title>
<h1>Record a picking</h1>
<form method="post" action="/pickings">
  <p><label>Picked on <input type="date" name="picked" min="2026-09-01" max="2026-12-31" required></label></p>
  <button>Save</button>
</form>
```

It works with no script and no stylesheet. Whatever order the field shows, it sends year, month, day: `2026-11-14`. So promise no order in the label.

**Always give a `min`.** In Chromium, as a year is typed digit by digit, the field passes through the years 2, 20 and 202, and sends `change` each time. With no `min` those are valid, and Save after two digits sends the year 20. With it, the browser refuses, and a script that saves on `change` can ask `validity.valid` first.

### A list of days

This is a piece of a page, and needs no script either.

```html
<form method="post" action="/visits">
  <fieldset>
    <legend>Saturdays in November 2026</legend>
    <p><label><input type="radio" name="day" value="2026-11-07" required autocomplete="off" disabled> 7 November, taken</label></p>
    <p><label><input type="radio" name="day" value="2026-11-14" required autocomplete="off"> 14 November, free</label></p>
    <p><label><input type="radio" name="day" value="2026-11-21" required autocomplete="off"> 21 November, free, mornings only</label></p>
    <p><label><input type="radio" name="day" value="2026-11-28" required autocomplete="off" disabled> 28 November, taken</label></p>
  </fieldset>
  <button>Ask for this day</button>
</form>
```

- **The words say “taken”**, so that grey is [not the only mark](./names-and-announcements.md#never-colour-alone).
- **The arrow keys skip the taken days and choose as they move**, so let nothing happen before the button. Past the last free day, Chromium and Firefox go round to the first, and WebKit stops.
- **`disabled` is right here.** A radio button with only `aria-disabled` is still chosen by the arrows, and sent. The price is that somebody who only tabs and arrows may never meet the word “taken”. Where that matters, name the taken days in a sentence before the list.
- **`autocomplete="off"` starts the list unchosen** after Back or reload. Without it, Firefox and WebKit can put the dot back on a day taken since, count the form as valid and send no day.
- **With every day taken, `required` holds nothing**: the form counts as valid and sends no day. Write “No Saturday is free” instead, with a link to the next month, and no button.

## What the server does

A day can be taken while the page is open. Check it and book it in one step, so that two people cannot both have it. In a database, a unique constraint on the day does that.

| What arrives | It answers |
| --- | --- |
| A free day on the list | Books it, and `303` to the visit |
| A day taken meanwhile | `422`, the list drawn again, that day taken, and the reason at the top |
| No day, or a day it never offered | `422`, and “Choose a Saturday in the list” |

The reason takes the focus, as on any [refused page](./refused-by-the-server.md).

```js
const saturdays = ['2026-11-07', '2026-11-14', '2026-11-21', '2026-11-28']
const taken = new Set(['2026-11-07', '2026-11-28'])
const name = (day) => `${Number(day.slice(8))} November`

function visits(why = '') {
  const list = saturdays.map((day) => `<p><label><input type="radio" name="day" value="${day}" required autocomplete="off"${taken.has(day) ? ' disabled' : ''}> ${name(day)}, ${taken.has(day) ? 'taken' : 'free'}</label></p>`).join('')
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${why ? 'Not sent: ' : ''}Ask for a visit</title>
${why && `<div role="group" aria-labelledby="problem" tabindex="-1" autofocus><h2 id="problem">Not sent</h2><p>${why}</p></div>`}
<h1>Ask for a visit</h1>
${saturdays.every((day) => taken.has(day)) ? '<p>No Saturday is free in November. <a href="/visits?month=2026-12">See December</a></p>'
    : `<form method="post" action="/visits"><fieldset><legend>Saturdays in November 2026</legend>${list}</fieldset><button>Ask for this day</button></form>`}`
}

function ask(day) { // new URLSearchParams(body).get('day')
  if (taken.has(day)) return { status: 422, body: visits(`${name(day)} has just been taken. Choose another.`) }
  if (!saturdays.includes(day)) return { status: 422, body: visits('Choose a Saturday in the list.') }
  taken.add(day)
  return { status: 303, headers: { location: `/visits/${day}` } }
}
```

As written, a second press of the button answers “just been taken” for the person's own visit. Record who booked the day, and answer that person's repeat with the same `303`: see [sent twice](./sent-twice.md).

For the date field, check the shape, that the day exists, and the bounds:

```js
const isDay = (text) => /^\d{4}-\d\d-\d\d$/.test(text) && !!new Date(`${text}T00:00Z`).toJSON()?.startsWith(text)
const picked = (text) => isDay(text) && text >= '2026-09-01' && text <= '2026-12-31'
```

## The mistake

A date field for finding a free day, with a step of a week to keep to Saturdays:

```html wrong
<label>Saturday <input type="date" name="day" min="2026-11-07" max="2026-11-28" step="7"></label>
```

The browser accepts 7 November, which is taken, and the field has no word of it. `step` counts days from `min`, so it keeps to Saturdays only when `min` is one, and it cannot leave a single day out.

## Tested

| | |
| --- | --- |
| Tried, 1 January 2027 | The blocks above as printed, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 on macOS, with no stylesheet. The year typed in Chromium |
| Not tried | Typing a date in Safari or Firefox, a phone's date picker, a screen reader, two people at the same instant, a database |
| To run it again, or cite it | [The check](../../specs/007-recipes/probes/picking-a-day.mjs), and [how](./how-it-was-tried.md) |

## With insufferable

The same markup: the [field](../../src/components/field.md) draws the date field, and [checkbox, radio, switch](../../src/components/choice.md) the list. For a month kept in sight, the [calendar](../../src/components/calendar.md#beside-a-date-field) goes beside the field.
