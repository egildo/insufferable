# A refused group of choices: does the group need to show it?

## The answer

By the brief's own test the kit is wrong: a page that follows our recipe, refused by the server, draws nothing on the group, while the refused text field beside it reddens. A segmented control draws nothing under any refusal, though neither of the two tools looked at has one that can be refused.

## What I saw

Observed lines come from [the probe](../../probes/element-choice-refused.mjs): Chromium 153, Firefox 155 and WebKit 26.6 under Playwright.

Red drawn on the group, as shipped (observed). The text field was red in every cell.

| Group | Browser alone | Server: mark on the `fieldset` | Both: the recipe's script |
| --- | --- | --- | --- |
| Plain radios | every unfocused radio | nothing | every unfocused radio |
| `.choices` | the same | nothing | the same |
| `.segmented` | nothing | nothing | nothing |
| Checkboxes, at least one | first box only, unless focused | nothing | first box only, unless focused |

- WebKit puts the accent ring on the focused radio after a click on Add; the others stay red. (observed)
- **Name.** With `role="radiogroup"` the legend still names the group, in Chromium's tree and, for the hidden segmented legend too. For Firefox and WebKit I have only Playwright's own reading. (observed)
- **Clearing.** With no script the mark and the words stay after an answer is chosen. The recipe's script clears both for radios, by click and by arrow. (observed)
- **Keyboard, server case.** Tab puts the accent ring on the first choice, as shipped and under (b), where the other two stay red. (observed)
- **The recipe's script breaks on a marked checkbox `fieldset`.** It looks for a radio, finds none and throws, so the mark never clears. (observed)
- **The words.** ARIA 1.2 deprecates `aria-invalid` on [`radio`](https://www.w3.org/TR/wai-aria-1.2/#radio) and [`group`](https://www.w3.org/TR/wai-aria-1.2/#group). That means [allowed, but recommended against](https://www.w3.org/TR/wai-aria-1.2/#dfn-deprecated) in new content, not *must not*. [ARIA in HTML](https://www.w3.org/TR/html-aria/#docconformance-deprecated) has conformance checkers warn. [`checkbox`](https://www.w3.org/TR/wai-aria-1.2/#checkbox) supports it. (read)
- So checkboxes have no undeprecated place for a mark on the group: there is no `checkboxgroup`. The mark belongs on the boxes, where today's rule already draws it. (reasoned)
- **No user for (d) yet.** [practical-pig](/Volumes/dev/Codeberg/practical-pig/app/pick.html) and [tabularius](/Volumes/dev/Codeberg/tabularius/src/inspect/page.html) each have one segmented control, outside any form, not required, set to a value. (read)

| Candidate | What it adds | At a glance (judgement) | Forced colours | Cost and price |
| --- | --- | --- | --- | --- |
| (a) words alone | nothing | one small red line; findable | words remain | none |
| (b) ring the radios | the server case, except segmented | found; three red squares look like three errors | no difference | one selector; the forced-colours ring rule must except it |
| (c) edge on the group | the server case, every kind | found at once; one box, one question | an edge shows, with or without the ring rule | one selector; needs care on segmented |
| (d) segmented edge | browser and server | one red control | no difference as measured | one rule, two branches |

Nothing moved, and unmarked groups stayed as shipped. (observed)

As I wrote it, (c) replaces the segmented control's accent focus ring with red, since both are its outline. (observed) On a plain `fieldset` it draws a second frame.

My lean is (c), by border or by an outline that yields to focus, for radio groups only.

## What surprised me

- **The recipe puts its words inside a segmented control.** It appends them to the `fieldset`, which is the drawn control, so they sit after “Raw” like a fourth segment. (observed, picture) This needs repair whatever is decided about red.
- Neither hoped-for surprise happened: the role costs no name, and to one eye the words were not found faster than rings.
- In forced colours a refused group is pixel for pixel the sound one, because the kit's clear rings are already painted round every box. (observed)
- Chromium's tree reports even a plain marked `group` as invalid. Playwright's reading shows it only on `radiogroup`, so it says nothing about an engine. (observed)

Either way, `dev/choice.html` should move its radio's `aria-invalid` to a `radiogroup`.

## What I could not settle

- Whether anybody misses a refusal without red. Watching people would settle it.
- Long pages, where the words may be off screen.
- Screen readers, a real Windows contrast theme, and forced colours in WebKit.
