# Field, choice and the refused control, tried from the plans

**The answer.** All three can be built from [the plans](../../elements/answers.md): the hunks apply, the build and the 108 tests pass, and each failing case is repaired. Two consequences are not in the plans. In forced colours the dashed rule draws a sound text field as refused when it stands inside a refused radio group. In a row that does not wrap, a date field and a select can now shrink to about 30 px.

## What I saw

"All three" is Chromium 153, Firefox 155 and WebKit 26.6 under Playwright; forced colours are emulated, in the first two. Probes: [field](../../probes/tried-answers-field.mjs), [choice and refused](../../probes/tried-answers-choice.mjs), both on [a built copy](../../probes/tried-answers-copy.mjs). All **observed**.

**Field**, all three:

- The case reproduces: a long select leaves a 320 px box in Firefox and WebKit (242 and 248 px past it), and controls leave the 180 px box in all three. With both declarations nothing passes. Either alone fails.
- Control holds: a field named by `aria-label` in a crowded table keeps 197 or 224 px. Inside its label it falls to 89, 97 and 83, as the plan says.
- Both example forms: today `1,5` becomes `15` in Chromium, nothing in Firefox, `1.5` marked invalid in WebKit, and Add sends nothing. Planned, it is sent as `kilograms=1%2C5`, unmarked, and every field is sent.
- The pattern takes `5`, `1.5`, `12.50` and `1000000`; it refuses `1.500`, `2.000`, `.5`, `-1` and `5` with a space before it.
- Neighbours, every page of `dev/` at 320 and 1280 px but density and shadow, same markup, sheet changed: only `field.html`, and in WebKit the listbox page's selects.

**Choice**, all three:

- The case reproduces: shipped, a marked group draws nothing. Planned, both radio buttons are ringed, the server's and the browser's refusals are the same pixels, and a sound group differs. The focused one keeps the accent; taking the mark away clears the rings.
- Neighbours unchanged to the pixel: `.choices` rows, a segmented control, a sound checkbox and switch.
- Forced colours: shipped, a switch on and off is one picture; planned, they differ, also when disabled. Right to left is not mirrored, size stays 29 by 16, the role stays `switch`.

**Refused, in forced colours**, Chromium and Firefox:

- With the ring rule alone, a refused field, checkbox, switch or marked radio looks like a sound one (the marked radio in Firefox differs by 192 pixels).
- With the dashed rule every kind (text, select, textarea, checkbox, switch, radio in a marked group) is told from a sound one, a focused neighbour and itself in focus, by 340 pixels or more. The browser's own refusal is told too.
- Neighbours: a segmented control and a choice row in focus do not change by a pixel.

## What surprised me

- **The dashed rule reaches too far.** `[role=radiogroup][aria-invalid=true] *` sits inside `:is(input, select, textarea)`, so the "Other: which?" field of a refused question is dashed. In ordinary colours it is not red. A narrower selector, tried in the same probe, repairs it: `:is(:is(input, select, textarea):is(:user-invalid, [aria-invalid=true]), [role=radiogroup][aria-invalid=true] input[type=radio]):not(:focus-visible)`.
- **A field can now all but vanish.** In a 200 px flex row holding a date, a select and a button with long words, the date goes from 162 to 35 px and the select from 101 to 31 (Chromium; Firefox alike). Today the row overflows instead. No page of `dev/` showed this. It belongs in the plan's "Who pays", and perhaps in `field.md`.

## What I had to guess

- The ring rule is another owner's. I used the one line the plan quotes, without the tree, splitter and busy corrections of [the forced colours note](./forced-colours.md).
- Its layer: I called it `ins.forced`, in a style element after the sheet. No plan says which file declares it.
- That reading `1,5` with its comma is the app's work. The patched `field.md` does not say so.

## What I could not settle

A real contrast theme, forced colours in WebKit (emulation changes no colour), installed browsers, a phone's keyboard, a screen reader.
