# The specimen: one word, then several

**The answer.** For one word, plain HTML is enough: Enter sends what the field holds, leaving sends nothing and keeps it. For several, a `textarea` sends everything with no script, and Enter makes a line. Plain HTML stops at chips: only script turns a word into one, and that script must decide what leaving the field means.

[Specimen](../../recipes/one-you-never-stocked.html) · [probe](../../probes/recipe-one-you-never-stocked-specimen.mjs) (passes) · [WebKit follow-up](../../probes/recipe-one-you-never-stocked-webkit.mjs)

## What I saw

All **observed** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, unless a line says otherwise.

| The person does | One word, plain | One word, element | Chips |
| --- | --- | --- | --- |
| own word, Enter | sent | sent | a chip, nothing sent |
| Enter again, empty field | | | submits, with the chips |
| word, Tab | kept, nothing sent | kept, nothing sent | stays in the field, no chip |
| "co", Down, Enter | WebKit: takes "Mela cotogna", nothing sent | takes it, nothing sent | a chip |
| then Enter | WebKit: sent | sent | submits |
| "co", Down, Escape, Enter | WebKit: nothing sent, "co" kept | "co" sent | |

- The native popup was not driven by headless keys in Chromium or Firefox. I claim nothing about picking from it there.
- A half-typed word, then a click on the submit button: no chip; the word is sent from the field, which has the same `name` as the chips.
- **The control: chips added on every `change`**, as [the manual's sentence](../../../../manual.md) has it. Tab makes a chip from "Quin". A click on the submit button makes the chip, pushes the button down 23 px, and **sends nothing**, at 800 and 320 px, in all three. The person has to click again.
- The same word twice: one chip, silently, by the script's own choice.
- Removing the middle chip focuses the next remove button; the last, the previous; the only one, the field. Enter on a remove button sends nothing.
- The `textarea`: Enter makes a line; Escape and Tab send nothing and keep the text; the split drops blank lines and stray spaces.
- Module late, half a word typed: no letter lost or doubled, one value sent. WebKit needed a second Enter. **reasoned**: its own popup was still up and took the first.
- Module blocked: one word and chips still send. In WebKit, the Enter after a chip is made does nothing, and the next one submits. Same likely cause.
- Scripts off: real submissions carry the one word, and the textarea's lines as `Quince\r\nMedlar` under `fruit`.
- At 320 px, left to right and right to left: no control, chip, open option or dialog field is cut off, and there is no sideways scroll.

## The least markup for no script

The page is written with the `textarea`, and the chips and combobox wait in a `<template>`. The script makes one `replaceWith`. Both use the name `fruit`, and the server splits every value by line, so it needs one rule. This is reasonable. Chip markup written directly into the page would send one word without script (**reasoned**: only the field has a name).

The chip script adds on two things only: Enter (a `keydown` on the form), and a `change` that is not `isTrusted`, which is how the element reports a chosen suggestion.

## What surprised me

- Listening to `change` for chips is worse than "a chip nobody asked for": it swallows the submit click.
- The `textarea` sent as well as the chips in every case. The chips add suggestions and per-word removal, and cost a script, a template and the two rules above.

## What I could not settle

- `isTrusted` is a property meant for something else. Without the element (module blocked), a word picked from the native list stays in the field until Enter; it is still sent (**reasoned**).
- Whether a person expects Enter on the empty field to send the batch. Only a trial with people would settle it.
- Whether a screen reader says that a chip was added or a duplicate ignored. The specimen announces neither.
- Installed browsers and real input methods.
- In the dialog section I ran only the layout; Escape there was already known.
