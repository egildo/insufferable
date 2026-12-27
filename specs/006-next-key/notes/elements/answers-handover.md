# Handed over: answers

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`answers.md`](../../elements/answers.md), by an Opus lead, finished at 13:16, after correcting it from the trials.
- **Scouts** (Sonnet) reported on choice, choice-refused, choices, field-drawn, field-teaches, segmented.
- **Patches:** [`answers.patch`](../../elements/answers.patch).
- **Trial 1** (Sonnet): finished, [note](./answers-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./answers-tried-2.md).

The lead's own summary:

> I checked what the two workers found. No plan is downgraded: field, choice, segmented and choices are ready to build, in any order. The dashed ring for a refused control in forced colours still waits. The account is /Volumes/dev/Codeberg/insufferable/specs/006-next-key/elements/answers.md; its edits are in answers.patch beside it.
> 
> What I corrected:
> - **A selector that reached too far.** The mark on a refused group of radio buttons now reaches only its radio buttons. As first drawn, the dashed rule also marked a sound text field in the same group. I narrowed the token in the choice plan in the same way, so a checkbox in that group is not ringed.
> - **Field, a price.** In a row that cannot wrap, a date field and a select shrink to about 30 px, where today the row runs past its edge. I tried a lesser rule that spares them, but it lets a field alone in a narrow grid run out of it in all three engines. So the rule stays, and field.md says to let such a row wrap.
> - **Choices, a price.** Beside prose, an ordinary selector is now cut inside a word. The rule stays, because a widened pane costs more.
> - **Segmented, a wrong sentence.** In forced colours a disabled group greys its radio buttons, not its words.
> - **Smaller gaps.** field.md now says that the app receives 1,5 with its comma. Each plan gives its changelog line.
> 
> The two prices now have a before and after in sketches/field.html and sketches/choices.html.
> 
> The proof, probes/element-answers.mjs, now takes the names of the parts that were built, for example `--built segmented choices`, so a worker with two parts can finish. On fresh copies the patch applied, the kit built and the 108 tests passed: once with all four parts and once with each pair. The probe passed on the built sheets, also with the dashed rule added, and it fails on today's sheet, as it should.
> 
> Forced colours were emulated in Chromium and Firefox only. No real contrast theme, installed browser, phone or screen reader was tried.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| field | change | Give fields and file inputs min-inline-size: 0 and max-inline-size: 100%. Repair the two example forms, and add sentences to field.md on name, hint, measure and its comma, readonly, width, rows that cannot wrap, and who removes an error. | nothing |
| choice | change | Respell the refused part of ins.checkbox in the tokens so that a marked radiogroup rings its radio buttons and nothing else in it. In forced colours give the switch appearance: auto, unmirrored. Say that a switch acts at once, outside a form. | nothing |
| refused control in forced colours (field, checkbox, radio button, switch) | waiting | In the ring's own layer, draw a refused control that has no focus with outline-style: dashed, and drop the ring rule's exception for refused controls. The group's mark reaches only [type=radio]. | the shared ring rule for forced colours, which no family's plan holds yet; the author's look at the dashed shape, which the button's scout tried for 'unavailable' |
| segmented | change | Let segments take a second row, except in a table cell. In forced colours show the native radio button. Add sentences on starting with a choice, on showing the question, and on what a disabled group greys in forced colours. | nothing |
| choices | change | Break the description where it must, at the price of a break inside a word when something squeezes the rows. Grey it with its row, and document and show rows of checkboxes. The row keeps its long name. | nothing |

Left for the author:

- May a segmented control take a second row when its pane is too narrow? I recommend yes, since today the last choices are cut away and a pointer cannot reach them. The price is a ragged second row, and two long segments that now stand one over the other. If you dislike it, practical-pig needs one line of its own and the rest of the plan stands. See sketches/segmented.html.
- Should a refused question of radio buttons show a ring round each answer, or one edge round the question? I recommend the rings, because the browser's own refusal already draws them and both refusals then look the same. The scout preferred the edge, since three red squares may read as three errors. If you choose the edge, it must replace the rings in both cases. See sketches/choice.html.
- In forced colours, may a dashed ring mean 'refused' and a solid one 'focus'? I recommend yes. The button's scout tried a dashed edge for 'unavailable', and one shape cannot mean both. See sketches/field.html.
- In forced colours the switch becomes the platform's checkbox, and the segments show their radio buttons. No system colour is named and no shape is invented, so I did not make either wait for you. Say if you would rather keep the switch's own look there, with a thumb drawn by a border, which is weaker than the tick.

Handed to other families:

- The ring rule for forced colours has no plan and no owner among the families. It exists only in notes/elements/forced-colours.md, and actions, panes, places, values and this file all refer to it. The integrator should give it one. With the dashed rule after it, its first line can lose the exception for refused controls. The note also corrects it for the tree, the splitter and a busy button; I did not try those three together with the dashed rule.
- My narrower selector breaks the workers' probes for field and choice. probes/tried-answers-copy.mjs, line 20, looks in the built sheet for '[role=radiogroup][aria-invalid=true] *' and will now stop with an error. It needs '[role=radiogroup][aria-invalid=true] [type=radio]'. I did not edit it, since it is not mine. tried-answers-choice.mjs also keeps the older dashed rule. The cases that matter are now in probes/element-answers.mjs.
- The property's mark has the same cure as the switch and the segment: in forced colours, give back the native control. The chosen tab and the current page have no native mark and take the underline in elements/places.md.
- The script in recipes/refused-and-corrected.md has two faults. It throws on a checkbox fieldset marked aria-invalid, because fieldOf returns null, so the mark never clears. It also appends its words inside a segmented control, where they look like a fourth segment.
- map.md says that a row of choices is named by its title, and that the fix for segmented is to keep the words short. The evidence is against both. 'The starter' in map.md and map/elements.md is examples/app; the page that insufferable init writes has no field.
- The listbox plan in elements/values.md and the new field rule agree, and can land in either order.
- After the whole of answers.patch, a dry run of marks, values, records-chips, news and waiting, each alone, still applies.
- Once choice is built, probes/element-choice-refused.mjs will fail where it says that nothing is drawn on a marked group. That is expected.
- notes/elements/segmented.md says that wrapping left 'List | Grid' unchanged in its table. That is wrong: the probe compared sizes and not places.
- test/standard.test.ts refuses a figure in px in an element's document unless its token stands before it. Any plan that adds such a sentence should run pnpm test on a patched copy; my first wording for field.md failed there.
- From my earlier report: I filled and tested scratchpad/kit, the copy several leads shared. Nothing in my account rests on it. Whoever used that folder around 10:45 on 27 December should know that my copy may have overwritten files there.
- The changelog lines are not in the patch. Their words are at the end of each section of elements/answers.md, and the integrator adds them.

## What was done with it

Nothing more: the Opus lead had corrected it from the trials.

## The last sweep, 27 December 2026

- The plan said that the field's rule and the listbox's agree. They did not in Safari's engine: see [the values' handover](./values-handover.md). This family's patch is unchanged; the plan's sentence is corrected.
- The ring on each radio button, against one edge round the question, is now among the choices the author is shown.
