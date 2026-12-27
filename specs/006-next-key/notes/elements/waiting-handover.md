# Handed over: waiting

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`waiting.md`](../../elements/waiting.md), by an Opus lead, finished at 11:53.
- **Scouts** (Sonnet) reported on meter, progress, skeleton, spinner.
- **Patches:** [`waiting.patch`](../../elements/waiting.patch).
- **Trial 1** (Sonnet): finished, [note](./waiting-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./waiting-tried-2.md).
- **A correction begun:** an Opus lead was correcting the plan from the trials, and was stopped at 13:28. The plan and its patches may already hold part of that, and may disagree with each other or with the table below.

The lead's own summary:

> All four elements change, by small amounts: no token, no script, and no app markup has to change. The words tell and the drawing helps, so the documents now ask for the sentence, and the sheets stop the drawing from saying something false.
> 
> The plan is /Volumes/dev/Codeberg/insufferable/specs/006-next-key/elements/waiting.md. Its edits are in waiting.patch beside it, with sketches for progress, spinner and meter.
> 
> - **Proof:** in a fresh copy of the kit the patch built and all 108 kit tests passed. My probe, /Volumes/dev/Codeberg/insufferable/specs/006-next-key/probes/element-waiting-lead.mjs, passes on the rules in the sketches and on the sheet built from the patch. On today's sheet it fails in 17 places, as it should. All runs were in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.
> - **Main finding:** the bar and the meter can be drawn in forced colours without naming a system colour. They step out of the mode and use the text colour they inherit. Chromium needs `forced-color-adjust: preserve-parent-color` for this: with `none` alone it paints the page's own colour.
> - **Not known:** what a screen reader says, what a real Windows contrast theme paints, and whether a still light in mid-track reads as half done.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| progress | change | In progress.css, clear Firefox's done part while the bar waits, make the reduced-motion selector strong enough for the bar and for any spinner, and draw edge, value and light in the inherited text colour in forced colours. Add the missing facts to progress.md. Remove the meters and the ring inside a disabled button from its page. | Same worker and same change as spinner: they share progress.css |
| spinner | change | Add `flex: none`, and one missing side in forced colours. The document gives one form: the ring with aria-hidden="true" beside words that say what is waited for. | Same worker and same change as progress |
| meter | change | Clear the background image on the meter and on Firefox's bar, together with a forced-colours block like the progress bar's. In meter.md, put the figure in the example, explain what happens without low, high and optimum, and drop the paragraph repeated from progress.md. | nothing |
| skeleton | change | Documents alone: a sentence outside the busy region that changes when the reading ends, what to do on failure, and when to do without. The development page can now fail, and its region has a name while it waits. | nothing |

Left for the author:

- No ruling is needed before this family is built. The forced-colours cure names no system colour, so it does not wait for your answer on states in forced colours.
- One choice you may want to reverse: the documented spinner is hidden from assistive technology and the words carry the wait. A person who listens then meets a sentence, no longer a progress bar. The alternative, aria-labelledby on the words, puts them in the tree twice.
- Please look at the still light in the middle of the bar with less motion switched on. It might be read as half done, and only a person can say.
- Practical-pig and the BelType studio both show a progress bar without a name, because the figure stands beside it as loose text. Practical-pig also gives its spinner a name that repeats the words beside it. Those repairs belong to the apps, and nothing here waits for them.

Handed to other families:

- Forced colours, for every family: `forced-color-adjust: none` followed by `preserve-parent-color`, with `color: inherit` and `currentColor`, draws a state in the person's own text colour without naming a system colour, and passes the rules test. It may answer part of the map's question for the author, and it touches the note in decisions.md that calls this impossible under rule 8. I tried it only on progress and meter.
- The focus-ring rule planned for forced colours clears every outline that is not in focus. Our bars use a border for that reason. Any other plan that draws a resting shape with an outline would be erased by it.
- Button (family of actions): the busy ring in button.css is drawn separately, so the spinner's missing side in forced colours does not reach it. It needs its own rule. The keyframes ins-spin keep their name in progress.css.
- The hidden attribute: a card ignores it too. A failed card hidden that way left an empty box 44 px high in all three engines. This adds to the shared rule for hidden that the marks family asks for.
- dev/index.html: this family changes one line, the spinner's specimen. Whoever owns that file should take it.
- My mistake with a shared scratch copy: at about 10:56 I copied the repository's sources over scratchpad/kit without checking that the folder was free, and at about 11:06 I ran its build once more. The records lead may have lost edits made there before 10:56. I left a note in that folder. The study's note, notes/elements/a-shared-copy.md, says that waiting made the copy, but it already existed. My 11:04 run did measure another build, and I discarded it. Every result in the plan comes from a separate fresh copy, where I found my rules in the built sheet first.
- A folder named `undefined`, holding about 216 screenshots, lies untracked at the root of the repository. It looks like the output of another probe whose picture folder was not set (dated 27 December, 07:18). I did not touch it. It should be removed before anybody commits.

## What was done with it

The patch had changed after the two trials (the stopped correction). On 27 December it was applied whole, and in its two parts, to fresh copies of `cda1976`: it builds, the 108 tests and the type check pass, and the lead's probe passes on each built sheet. The one new claim nobody had tried has its probe, [`tried-waiting.mjs`](../../probes/tried-waiting.mjs).

- **Progress:** kept as received, with the stopped correction. One repair to the plan: its exit condition now runs the probe with `PART=progress`, since a worker building this piece alone could not stop.
- **Spinner:** kept as received.
- **Meter:** kept as received, with the same repair of the exit condition (`PART=meter`).
- **Skeleton:** corrected. The document's advice on a page without script now names `aria-busy` beside the bars and the sentence, and lets the script add them; left in the HTML, a card would claim to be busy for ever. The plan now says the same, gives the price (what follows moves once), and says at which width the card measures 133.2 px and how the button was pressed.
