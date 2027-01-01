# Card: the-day

A reader's card of [the recipe](../../../006-next-key/recipes/the-day.md), 1 January 2027. Line numbers are that file's.

**Question.** Date input, a list of dates or a calendar widget: how should someone pick a day?

**Answer.** If they already hold the date use input type=date with a min; if they are looking for one, list the days as radio buttons that each say what decides.

**Advice.** split: a short page and a longer one. Field or radio list is short and kit-free; the calendar section is about one kit element and is already on its page.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 9 | 4 | Date field with min and max | no | yes | none found as printed; recipe-the-day-trial.mjs tests a specimen with the same input, no kit |
| 22 | 10 | Saturdays as radio buttons, taken ones disabled | no | yes | none found as printed; recipe-the-day-trial.mjs tests a specimen with time elements and more months, no kit |
| 49 | 26 | Date field with the kit's month calendar beside it | works only with it | yes | recipe-the-day-month.mjs takes the block from the .md, path changed to /dist; loads kit stylesheet and scripts |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 5 | Two dates that disagree belong to It said no. | reword |
| 39 | though Did it take? keeps an unavailable button within reach. | reword |
| 47 | Add the kit's calendar only where the month should stay in sight | move to the kit |
| 78 | The last script is the page's own, and is the price. The kit does not join the two | move to the kit |
| 80 | The element then erases whatever stands there, even a field with a date in it | move to the kit |
| 82 | The calendar knows only its bounds. It cannot mark one day inside them as taken | move to the kit |
| 86 | The plain page and its probe; the page with the month and its probe | move to the evidence |
| 90 | I recommend the field and the list, and the calendar rarely. | reword |
| 90 | or a real tool whose people compare a whole month of marked days, which argues for a word on the calendar's day. | drop |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 16 | While a year is typed Chromium passes through years 2, 20 and 202 and sends change at each; with no min they are valid and can be submitted. | observed |
| 18 | The browser chooses the order of a date field's parts, so a label should promise none. | stated bare |
| 35 | Arrows skip disabled radios and select as they move; after the last, Chromium and Firefox wrap and WebKit stops. | observed |
| 37 | step="7" on a date counts from min and cannot exclude particular days. | observed |
| 37 | datalist suggestions do not appear on date inputs in Firefox. | read, with a source |
| 39 | A radio that is only aria-disabled is still chosen by arrows and sent. | observed |
| 41 | A required radio group with every option disabled is valid and sends nothing. | observed |
| 47 | GOV.UK says a JavaScript calendar should never be the only way in. | read, with a source |

## Said elsewhere

- src/components/calendar.md:9 use input type=date to pick a date in a form: agrees
- src/components/calendar.md:10 what is written inside is replaced when the script arrives: agrees
- src/components/calendar.md:19-44 prints the same field-and-calendar code: agrees
- manual.md:90 the calendar is a month to look at: agrees

## Missing for a stranger

- Which browsers' date fields were tried by hand (none; Safari typing unknown)
- What a month-grid alternative looks like without the kit; the plain specimen has one but the page does not mention it
- The server's handling of a day taken meanwhile is one sentence

## No longer true of the kit

Nothing found.
