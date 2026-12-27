# How much: scout's note

## The answer

A number field can change or drop what the person typed, differently in each engine, so a measure typed by hand is safer as text with `inputmode="decimal"`. A range suits a rough amount only and can never be left unanswered.

## What I saw

[fields](../../probes/answers-how-much.mjs), [range](../../probes/answers-how-much-range.mjs), [reading](../../probes/answers-how-much-read.mjs), [follow-up](../../probes/answers-how-much-followup.mjs). Chromium 153, Firefox 155, WebKit 26.6, under Playwright.

**observed**: what a number field submitted, real keys.

| Typed | Chromium | Firefox, `lang=en` | Firefox, `lang=it` | WebKit |
| --- | --- | --- | --- | --- |
| 1.5 (control) | 1.5 | 1.5 | 1.5 | 1.5 |
| 1,5 | **15** | empty, refused | 1.5 | 1.5 |
| 1,500 | 1500 | empty, refused | 1.5 | 1.500 |
| 1.234,5 | **1.2345** | empty, refused | empty, refused | **1.2345** |
| 2 kg | 2 | empty, refused | empty, refused | 2 |

- **observed** Chromium shows the altered "15"; WebKit still shows "1,5". Neither reports bad input. An it-IT context locale changed nothing; Firefox followed `lang`.
- **observed** Every number field kept 1e3, -0 and 007 as typed. A text field also kept "1,5" and "2 kg".
- **observed** Bad numbers (9, 0.05, 1.55) are kept, invalid, and block submission. Arrows snap 1.55 to 1.6 or 1.5.
- **observed** The wheel changed a focused number field in Chromium only (1.5 to 1.7). Firefox and WebKit scrolled the page.
- **observed** `value="130,72 €"` in a number field becomes empty. **reasoned** Hence the studio's text field; the demo's number field holds a bare whole kilogram.
- **observed** With bounds 0.1 to 8, a range turns 9 into 8, 1.55 into 1.6, and nothing or "about two" into the midpoint. All pass `required`. A lowered `max` also cuts the value for good.
- **read** A range is for when [exactness does not matter](https://html.spec.whatwg.org/multipage/input.html#range-state-(type=range)).
- **observed** Each arrow press fires `input` and `change`; a drag fires `change` once. In right to left the track mirrors, but WebKit's arrows do not.
- **observed** Range plus number, only the number named: typing 430 (step 50) leaves the range at 450; emptying the number puts it at 500 while the form sends nothing. Reset restores both, and an `output` written through `.value`, not `textContent`.
- **observed** Number fields bounded by each other's `min` and `max`: `min` is also the [step base](https://html.spec.whatwg.org/multipage/input.html#concept-input-min-zero), so typing 225 as From makes a correct To of 400 a step mismatch. Halfway through typing, both are invalid.
- **observed** Two native ranges bounded the same way rescale their tracks: 200 is drawn to the right of 400.
- **read** A [two-thumb slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/) owes two tab stops in fixed order, moving bounds and value text; and may fail with touch screen readers. **reasoned** Two fields lack only the picture of the span. The need is **hypothetical**: I found no specimen.
- **observed** Spin buttons are no tab stop. At rest Chromium hides them (none on its emulated phone); Firefox and WebKit show them. Each arrow is about 16 by 9 to 12 px.
- **observed** `stepUp()` from a labelled button fires no `input` or `change`. **reasoned** The app must announce the new total, say in an `output`.
- **observed** A unit inside the label joins the name ("Flour, grams"); a hint is a description; loose text after the field is neither. Choosing kg leaves 500 as it was. **reasoned** Only the app can know whether to convert.
- **observed** (Chromium's tree) `meter` and `progress` give role, name and number, never a unit; `output` is a polite status; `data` adds no role. A `label` names meter and input alike. With a maximum of 10, both read 12 as 10; `output` and `data` keep 12. A progress without a value has position -1, not 0.
- **read** Of these only `output`, as a [status](https://w3c.github.io/aria/#status), is live. HTML says [meter](https://html.spec.whatwg.org/multipage/form-elements.html#the-meter-element) is wrong without a known maximum.
- **observed** Kit fault, Firefox: a busy `progress` is drawn as a full bar, as if done.
- **observed** Kit fault, Firefox: meter colours sit under the browser's own gradient: only WebKit's `background-image` is cleared.

## What surprised me

Three answers to "1,5". "Between" fails through linked bounds, not for want of thumbs.

## What I could not settle

- System locale, screen readers, phone keypads: need devices.
- Whether `aria-valuetext` adds a unit: Chromium's dump ignored it even on a `div` control.
- Firefox's and WebKit's trees: Playwright's snapshot is its own computation.
- Target size under [2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html): the range is 16 px tall and restyled by the kit, so whether an exception covers it needs a ruling.
