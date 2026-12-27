# All of these, and only these: the trial

## The answer

One ordinary page can serve both sentences. With `hidden` plus `disabled` for a filter that narrows the choice, `hidden` alone for one that narrows the view, and a count in words, the count and the form agreed at every step, in three engines. The two meanings differ only **while the filter is on**: once it is lifted, both send the same ticks.

[Specimen](../../recipes/all-of-these.html). [Probe](../../probes/recipe-all-of-these-trial.mjs): all observed lines are from it, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, whose results were identical. Controls: a count that forgets `disabled` disagrees, and the shipped kit module behaves differently.

## What I saw

- **Observed.** Tick 43, filter it away, press the header's box. Narrowing the choice sends 41 44 45 46. Narrowing the view sends 41 43 44 45 46, and the count says “5 chosen, 1 of them not shown”. Lifting the filter leaves 43 ticked in both.
- **Observed.** Tick two, filter, tick two, lift, Print: four are sent in both meanings. Print *before* lifting sends two when the choice is narrowed and four when only the view is.
- **Observed.** All ticks out of sight. The header reads clear in both meanings. With the view narrowed, only the count says anything: “2 chosen, 2 of them not shown”. With the choice narrowed it says “None chosen”, which is true of the form, and nothing says two ticks are waiting.
- **Observed.** No rows: the specimen disables the header's box, which reads clear and ignores a press.
- **Observed.** From mixed, click and Space tick all, then clear.
- **Observed.** Enter on a row's box submits with the first submit button in the document and does not tick the box. It carries what was already ticked, not the focused row. With Delete written before Print, Enter deletes.
- **Observed.** *Unpaid only* hides the paid rows 42 and 43. Disabling only the row box still sends `paid=42 paid=43`. Disabling *Paid* too sends neither, so an app that reads “no `paid`” as “unpaid” would unpay both. Disable the row box only. With the view narrowed both are sent anyway.
- **Observed.** A disabled ticked box was never sent and came back ticked.
- **Observed.** No script, as written (script-only parts start `hidden`): boxes tick, both buttons send, and there is no header box, filter, count or 40. With those parts shown anyway, they mislead: the header's box ticks only itself, and the search and “Select all 40 orders” do nothing.
- **Observed.** Kit module as shipped: the header press also ticks every *Paid* box. With the view narrowed it takes hidden rows too. With **no rows showing** it ticks all six (“6 chosen, 6 of them not shown”). With nothing ticked in sight it can read mixed.
- **Observed.** Kit module with the selector from “The definition”: orders match the page's script and *Paid* is left alone. With no rows the header's box stays enabled, reads clear, and a press does nothing.

## The whole list

A hidden field, `scope=all-40`, is enabled by “Select all 40 orders”. The form sends it beside the page's own `order` ticks, and the app must let `scope` win. The count reads “All 40 orders chosen, 34 of them not shown”. Any tick by hand, the header's box, or a filter drops it. The button is disabled while a filter narrows the choice, because “all 40” would then be untrue. These are trial choices.

## What surprised me

- The two meanings are less far apart than the brief's framing: the second sentence comes out right even on the narrowing page, unless the person prints while still filtered.
- The view-only meaning does need the number. Nothing else on the page reports the hidden ticks.
- The narrowing meaning may also owe a sentence, “2 ticks set aside”. A person who thinks the ticks are lost might need it (**reasoned**).

## What I could not settle

- Whether a screen reader announces the count as it changes (`output`), and the header's mixed state. Needs a real reader.
- Enter on a box in installed Safari, Chrome and Firefox. Engines only.
