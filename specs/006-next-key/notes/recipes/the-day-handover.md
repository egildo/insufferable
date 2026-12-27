# Handed over: the-day

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/the-day.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/the-day.md. It is now about 590 words of prose plus three copyable forms; it was about 460 words and two forms. The growth is the month, which could not be built from the text.

The deciding fact is unchanged: does the person already hold the date?
- If she does, use `input type="date"`, always with a `min`.
- If she is looking for one, use a group of radios, each day carrying the word she is choosing by, with taken days in place and disabled.
- The calendar is a rare third answer, beside a date field that stays outside it and holds the answer.

I received one stranger's report, from the builder. No report from anyone who tried to break the recipe reached me, and I found no such note in the folder. I reran the builder's probe and its results came out as reported. It still exits with a failure, rightly, because that page guesses how the month is joined.

What changed in the recipe:
- **The month.** The markup and the script now stand in the recipe itself, with the tag, its attributes, its scripts and the `--select` command. It says that the script is the page's own to write and that the calendar puts nothing in the form. It also says that writing the field from a script sends no `change`.
- **Where the month ends.** The calendar knows only `min` and `max`. It cannot mark one day between them as taken, so scattered taken days go to the list.
- **`step="7"`.** It counts from `min`, so it keeps to Saturdays only when `min` is a Saturday.
- **The half-typed year.** Without `min` the years 2, 20 and 202 are valid, and Save after two digits sends the year 20. The `validity.valid` check protects only together with `min`.
- **Arrows.** After the last free day Chromium and Firefox go round to the first; WebKit stops.
- **GOV.UK.** Its condition is restored: the warning is about a calendar that depends on JavaScript.

Two of the builder's open points are settled:
- The calendar can be joined to the field with what it already offers.
- WebKit's Tab skipping the radios is a matter of the key. In Playwright's WebKit, Option with Tab reaches them (observed, probes/recipe-the-day-trial.mjs). I left this out of the recipe.

Both probes were extended and pass in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. probes/recipe-the-day-month.mjs now also runs the month's markup as printed in the recipe, so the two cannot drift apart unseen. The half-typed year was run in Chromium only. The two specimen pages, recipes/the-day.html and recipes/the-day-month.html, did not need changing. All of this recipe's links resolve.

Still unknown: how a date is typed in installed Safari, and whether a screen reader user who only tabs and arrows ever hears "taken". The server's refusal of a day taken meanwhile is stated and was not built.

For the author:

- Should the kit's documents call the calendar a helper beside a date field, never the only way in? I recommend yes. GOV.UK says the same of any calendar that depends on JavaScript (read), and this one does. The price is that calendar.md and the manual stop offering it as a month 'to look at', since its days carry nothing but their number.
- Should a day on the calendar be able to carry a word, such as free or taken? I recommend deferring it. No tool or request for it was found, and a list of radios answers 'Which Saturday is free?' before any script. A real tool whose people compare a whole month of marked days would reopen it.
- Could you type a date into recipes/the-day.html in installed Safari, with the keyboard only? Playwright's WebKit left the field empty for both me and the stranger, which settles nothing about Safari. If typing fails there too, I would recommend three text fields for dates copied from paper.

For the elements:

- Calendar, its document: a stranger working without calendar.md guessed a `value` property and `change` or `input` events, and got a month that never heard the field and was never heard (observed, notes/recipes/the-day-built.mjs). The element has neither: attributes go in and commands come out. calendar.md says so, but shows no example of joining it to a field. The recipe's third form is that example, and calendar.md should carry it or link to it.
- Calendar, single unavailable days: only `min` and `max` bound it, and no attribute marks one day between them as unavailable (read in src/components/calendar.ts). The document's 'Not built' line mentions a day that carries something, but not this. I recommend adding it to that line rather than building it.
- Calendar, content before its script: the element erases whatever stands between its tags, including a field with a date in it (observed, probes/answers-lead.mjs). Its document should say to put one sentence there and keep the field outside. With the field outside, a date entered before the script arrives is kept and the month follows it (observed, probes/recipe-the-day-month.mjs).
- Calendar, days out of bounds: a day outside `min` and `max` still sends `--select` (observed, probes/recipe-the-day-month.mjs), so every app must check `source.ariaDisabled`. This is one of the faults already going to the calendar's own plan. The recipe's script carries the check until then.
- Calendar, its document: 'to look at and to choose from' promises more than the days show. The narrower job is choosing a day by its place in the week, within bounds.
- Calendar, its icons: calendar.js creates `insufferable-icon` for its two arrows but does not import icon.js (read in src/components/calendar.ts). calendar.md does not say that the page must load both scripts. The recipe loads both.
- Manual, the composition of field, popover and calendar: it is described and no page shows it. recipes/the-day-month.html shows the inline version, without a popover. With a popover, Chromium and Firefox show two picker buttons, the browser's own and the app's (observed by the map's scout, notes/map/answers-when-and-how-long.md; I did not rerun it).
- Field, its document: warn that a date field needs a `min`. In Chromium, typing 2026 sends `change` at the years 2, 20 and 202. Without `min` each is reported valid, and Save after two digits sends 0020-11-12; with `min` nothing is sent (observed, probes/recipe-the-day-trial.mjs). An app that saves on `change` needs both `min` and a check of `validity.valid`.

For its neighbours:

- Map, answers.md, 'Which Saturday is free?': the row offers a list or a table, which only shows the answer. A group of radios shows it and takes it, with the same words and no script (observed, probes/recipe-the-day-trial.mjs).
- Scout's note, notes/recipes/the-day-trial.md: it says Firefox and Safari show no `datalist` on a date field. The compatibility data it links lists Safari as supporting it since 14.1; only Firefox lacks it. The recipe has the corrected fact; I do not own the note and did not change it.
- refused-and-corrected: the server must refuse a day that was taken after the page was drawn, and two dates that disagree belong there. That recipe now exists and the-day.md's link to it resolves.
- keep-this-beside-me: explain-while-i-type.md and put-me-back.md link to keep-this-beside-me.md, which did not exist when I ran probes/links.mjs.
- look-before-choosing: in a radio group the arrows choose as they move, so looking and choosing are one act. That is harmless until the button is pressed, and costly if the app acts on `change`.
- which-of-these: in Playwright's WebKit, arrows stop at the last radio of a group, even with none disabled, while Chromium and Firefox wrap. A click on a radio in WebKit also leaves the focus off it. Tab alone skipped the radios there and Option with Tab reached them (all observed, probes/recipe-the-day-trial.mjs and notes/recipes/the-day-built.mjs; wrapping with none disabled was run in WebKit and Chromium only).
- refused-and-corrected and which-of-these: when a required group of radios is sent empty, the focus goes to the first free radio, with the browser's own message about choosing an option (observed in all three engines, notes/recipes/the-day-built.mjs).
