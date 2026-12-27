# The day I know, or the day I am looking for: the plain trial

## The answer

Plain HTML answers both. A date the person holds goes in `input type="date"` with `min` and `max`. A date found among neighbours, where each day must say something, is a group of radio buttons whose labels are the days and their words, with the taken ones `disabled`. It stops at walking a month by weeks, at a word on a day inside the field's picker, and at length, since every day offered is written out.

[Specimen](../../recipes/the-day.html), [probe](../../probes/recipe-the-day-trial.mjs). Playwright's Chromium 153, Firefox 155, WebKit 26.6. No script, no stylesheet.

## What I saw

**Looking**

- observed: each day is a radio named with its words ("21 November, free, mornings only"); a taken one is in the tree, named and disabled. A click on it chooses nothing.
- observed: Tab enters at the first free day, arrows skip taken days, cross from November's `fieldset` to December's and choose as they go, one Tab leaves, Enter sends. `required` refuses an empty form.
- observed: WebKit's arrows stop at the last radio, also with nothing disabled. The other two wrap.

**Holding**

- observed: with `min`, the year 20 is `rangeUnderflow`. Typed `11122026` is sent as 12 November in Chromium and Firefox, month first though the context was `en-GB`. In WebKit the field stayed empty with `badInput`.
- observed, the other way: `min` on a Saturday with `step="7"` refuses a Friday, and **accepts a taken Saturday**. The field can hold a rule about days, not a list of exceptions. reasoned: a holey list needs the radios, or a refusal after sending.
- read: [`min` is the step base](https://html.spec.whatwg.org/multipage/input.html#the-step-attribute), which is why the rule works. A browser [may round](https://html.spec.whatwg.org/multipage/input.html#date-state-(type=date)) a mismatched date.

**Where it stops**

- observed: with a month laid out as a `table` of radios, Down from Thursday the 12th goes to Friday the 13th. A pointer chooses well. reasoned: moving by weeks needs script, which is what a grid is. Each radio's name is the bare number; whether a screen reader adds the column is unknown.
- read: [`list` applies to the date field](https://html.spec.whatwg.org/multipage/input.html#the-list-attribute), and a suggestion has a value and a label. The browser only *should* offer them. [Compatibility data](https://github.com/mdn/browser-compat-data/blob/main/html/elements/datalist.json) says Firefox and Safari show none on a date field; Chrome does. So a "list of days with a word on each" must not be a `datalist`.
- read: ARIA in HTML gives [the date field no role and permits none](https://www.w3.org/TR/html-aria/#el-input-date), so nothing can be added to its picker from outside.
- read: the Authoring Practices have no date pattern of their own, only [an example under the dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/). I found nothing in it about unavailable days or a word on a day. It is one experiment, not a rule.

## What surprised me

- **Against the map.** Its row "Which Saturday is free?" offers a list or a table, which only shows. The radios show *and* take the answer, with the same words, before any script. Against the calendar: what a person chooses between is a short list of candidates far more often than a month (reasoned; no tool of the author's places either).
- Arrows in a radio group choose while they browse. Looking and choosing are one act. Harmless until Send, costly if an app acts on `change`.
- In WebKit a click on a radio in the table left the focus off it, so arrows do not continue from a click.
- The lead's finding that words inside the calendar show before its script suggests these radios could stand there. They would be erased with the choice in them, as the typed date is (reasoned from the lead's run; not rerun).

## What I could not settle

- Installed Safari: how a date is typed. A shell under Playwright settles nothing; a person at Safari with a keyboard would.
- What Chromium's picker shows for a `datalist` label, and whether any picker greys days outside `step`. The picker is the browser's own window, which these probes cannot see.
- What a screen reader says of a disabled radio while browsing, and whether it is found outside browse mode, since Tab and arrows pass it by. So the word "taken" may go unheard by someone who only tabs and arrows.
- How long a list of radios stays usable. A year of Saturdays is 52; no one was asked.
