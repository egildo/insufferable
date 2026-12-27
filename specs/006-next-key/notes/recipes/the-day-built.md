# The day, built by a stranger

**The answer.** The date field and the list of Saturdays can be built from the recipe alone, and behave as it says, with small exceptions. The month cannot: the recipe itself gives no tag name, script, way of joining field to month, or way of marking unavailable days. My guessed version draws a month that never hears the field, and that my script never hears.

[The page](./the-day-built.html) holds the two forms and the month. [The probe](./the-day-built.mjs) ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, locale en-US; its last two questions ran in Chromium only. It exits with a failure because of the month.

## Where I had to guess

All **observed**. I never saw the tag's name in the recipe; a reader without the study's probes would be further off.

| The guess | What happened |
| --- | --- |
| The tag is `insufferable-calendar`, its script `dist/components/calendar.js` (from the naming in the study's model probe) | Right: the element is defined |
| It has a `value` property | It has none. The month stayed on December when the field held 10 December or 1 November |
| It sends `change` or `input` when a day is pressed | My listeners heard nothing, and the field kept its old date |
| The month's day joins the form | The form held only the field's date |
| Which days are unavailable, and where they are written | I put a list in my own script. The month offers those days like any other |

Nor can one tell whether that "script that keeps field and month in step" ships with the kit or is the page writer's to write.

## Where two readings were possible

- **"With `step="7"` it keeps to Saturdays."** Read as "add `step="7"`", it is wrong. The count starts at `min`, or at a Thursday when there is none. With no `min` it accepted Thursday 12 November; with the first form's `min`, 1 September, it accepted Tuesday 17; only a `min` that is itself a Saturday gave Saturday 14 (**observed**, all three engines). The sentence does not say so.
- **"Even a date typed into it."** It may mean text in the sentence, or a field placed between the tags. Both were erased (**observed**).
- **"Which the calendar still sends."** In the form, or in an event? I saw neither.
- **"Without `min` it submits the year 20."** Only when the person types two digits of the year and presses Save: that sent `0020-11-12`, and with `min` nothing was sent (**observed**, Chromium). Typing all four digits sends 2026 either way.
- **"An app that saves on `change` asks `validity.valid` first."** This protects only together with `min`. Without it the years 2, 20 and 202 are each reported valid (**observed**, Chromium).

## Where what happened differed, or went further

- **Held.** An empty field and an unchosen list are not sent. Chromium sends `change` at years 2, 20 and 202 with `min`; Firefox sent one `change`, at 2026 (**observed**).
- **Held.** Arrows skip the taken Saturdays and choose as they move, and nothing is sent before the button (**observed**, all three).
- **WebKit moves differently.** From 14 November, Down chose the 21st; Down again stayed there. Chromium and Firefox went round to the 14th. Tab from the first form's button skipped the radios in WebKit (**observed**; an engine setting may account for it, and installed Safari is unknown).
- **A refused empty list** puts focus on 14 November, the first free day, with the browser's own message about choosing an option. It says nothing about taken days (**observed**).
- **GOV.UK**'s warning against a calendar as the only way in is about one that depends on JavaScript (**read**, [Dates](https://design-system.service.gov.uk/patterns/dates/)). The recipe drops that condition; its advice still follows.

## What I could not settle

- Typing in WebKit: my keystrokes left the field empty. That may be my harness. A person at Safari's keyboard would settle it.
- Whether the month can be joined to the field with what the element offers. Its day buttons carry `commandfor` and `command="--select"`, which a reader with developer tools would find (**observed**); the element's own page would answer it, and it was closed to me.
