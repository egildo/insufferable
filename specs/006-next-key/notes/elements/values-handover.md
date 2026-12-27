# Handed over: values

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`values.md`](../../elements/values.md), by an Opus lead, finished at 11:37.
- **Scouts** (Sonnet) reported on calendar, combobox-keys, combobox-marks, listbox, slider.
- **Patches:** [`values-escape.patch`](../../elements/values-escape.patch), [`values.patch`](../../elements/values.patch).
- **Trial 1** (Sonnet): finished, [note](./values-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./values-tried-2.md).
- **A correction begun:** an Opus lead was correcting the plan from the trials, and was stopped at 13:28. The plan and its patches may already hold part of that, and may disagree with each other or with the table below.

The lead's own summary:

> All four elements of the values family want a change. None asks an app to rewrite its markup.
> 
> - **Slider:** the map's keep does not hold. In emulated forced colours Chromium shows no track and no thumb. Clear outlines cure it without changing a pixel in ordinary colours.
> - **Listbox:** a long option still widens the page in Firefox and WebKit. Three declarations cure it, and the document now advises checkboxes for several choices.
> - **Combobox:** keys meant for the list no longer send the form or change a readonly field, and the active option is marked in forced colours. What Escape does is a separate patch that waits on the author.
> - **Calendar:** a second Enter on Next month no longer chooses a date, Tab comes back to the right day, and the chosen day and today show in forced colours. It is small and comes last, since no tool uses it.
> 
> The account is /Volumes/dev/Codeberg/insufferable/specs/006-next-key/elements/values.md. The four sketches are in /Volumes/dev/Codeberg/insufferable/specs/006-next-key/sketches/ (slider, listbox, combobox and calendar .html).
> 
> I wrote three files beyond the prompt's list, all linked from the account: elements/values.patch, elements/values-escape.patch and probes/element-values-lead.mjs.
> 
> With the first patch alone and with both, a copy of the kit builds and its 108 tests pass. The probe ran whole with 147 expectations held and none failed, and its combobox part also passed without the Escape patch. In its --built mode, tried with the listbox, it fails on today's dist, as it should. Browsers were Playwright's Chromium 153, Firefox 155 and WebKit 26.6; forced colours were emulated in the first two only. A real Windows contrast theme, installed Safari and a screen reader were not tried.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| slider | change | Give the track and thumb clear inward outlines, by token, that show only where colours are forced; correct the contrast ratios and drop the undrawn datalist marks from the page. | Must land before, or together with, the shared forced-colours rule for the focus ring |
| listbox | change | Three width declarations in the first rule of listbox.css; the document and page advise checkboxes in a fieldset for several choices. | nothing |
| combobox | change | Repair the keys, disabled options, readonly fields and moved elements in the module; mark the active option with a clear border; replace the example's empty line with a hint. Escape closing the list and nothing more is a separate patch. | Only values-escape.patch waits on the author's decision about Escape; the rest is ready; One owner at a time for src/keys.ts and test/keys.test.ts, shared with the keyboard proposal |
| calendar | change | A month button keeps the focus, the tab stop follows the focused day, and only marked days have a border; the document gains the calendar beside a date field. | Last in the family, since no tool uses it yet |

Left for the author:

- Escape in the combobox: as shipped, a second Escape empties the word, even inside a dialog, where that press was meant for the dialog. I recommend that Escape close the list and nothing more. The cost is that two presses no longer empty an ordinary field; Chromium and Firefox still empty a search field themselves. If you refuse, leave out values-escape.patch and everything else holds.
- Tabularius will notice one change: if Enter is pressed while the record is still being read, the list closes, and the results appear only when the person types or presses Down. Nothing is sent either way.
- The calendar has no user among your tools. I recommend the small change all the same, last, because a repeated Enter silently chooses a date.
- I propose no separate event for a choice in the combobox. The document explains how to tell a choice from a word that was typed and left.
- One look at dev/slider.html in a real Windows contrast theme would settle the largest unknown. Installed Safari and a screen reader are also untried.

Handed to other families:

- The shared forced-colours rule for the focus ring must come after or with the slider's change: alone, it leaves nothing of the slider in Chromium.
- That same rule erases any outline on an element without focus. A mark of state must therefore be a border, as the combobox option and the calendar day now have. Its probe could add these cases.
- The keyboard proposal for one shared test of keys that are not ours touches src/keys.ts, test/keys.test.ts and the combobox. If it lands first, the combobox should use it, and must still return Shift with an arrow to the field and take Alt with Up and Down.
- The kit needs one rule on whether an unavailable control still sends its command. The calendar and the tabs do today; menu and toolbar should be checked against the same rule.
- Unavailable days look like the others in forced colours, as unavailable controls do across the kit.
- manual.md, line 116, says the combobox's change event can add a chip. That is wrong: the browser also sends change when a typed word is left, so a click on Save makes a chip and sends nothing. The owner of chips or the manual should correct it.
- manual.md, line 121, quotes '{n} results' and should follow the new example. Line 88 puts the calendar in a popover, while the recipe prefers it beside the field.
- recipes/one-you-never-stocked.md: its key listener and its advice on emptying the list become unnecessary after the combobox change. Its probe recipe-one-you-never-stocked-printed.mjs then fails, only in the controls that assert the faults repaired here.
- practical-pig's cutbox holds its output inside the label, which is not valid HTML. That is the app's to mend.
- CHANGELOG.md is not in the patch, because several families add to it. Each section says what its line must name.
- A folder named 'undefined' full of screenshots stands untracked at the root of the repository. The file names suggest a probe about buttons run without its output folder set. I left it alone; the integrator should check it and remove it.

## What was done with it

Checked and repaired the same day, from the two trials ([one](./values-tried-1.md), [two](./values-tried-2.md)). The correction begun at 13:08 had already reached the two patches, the lead's probe and the calendar sketch, but not the plan. [`tried-values.mjs`](../../probes/tried-values.mjs) tries what that correction left untried; all 108 tests pass on a copy with every patch.

- **Slider:** corrected. The plan no longer promises an empty ring for a disabled thumb in Firefox (it is a grey disc), and it and `slider.md` say the `datalist` marks pull the pointer in Chromium, Firefox having done so once.
- **Listbox:** corrected and narrowed. `min-inline-size: 0` is out, since in Safari's engine it cut a chosen option with no way to reach its end; Safari's page stays wide, as do table cells and floats. The plan and sketch now say so, and `listbox.md` no longer says Firefox cannot scroll sideways. The lead's probe expected the same and was wrong about Firefox.
- **Combobox:** corrected. An emptied list now stays open and unseen, where the first patch shut it and lost the refreshed answer; the plan says so. The four earlier probes pass against the final patches, and the fifth fails only in its controls (one other line failed once under load and held on the next run). Escape is still the author's to decide.
- **Calendar:** corrected. It no longer depends on the shared ring rule: only the focused day has an outline. In ordinary colours nothing to see moved.

## The last sweep, 27 December 2026

- The listbox had dropped `min-inline-size: 0` because Safari's engine then cuts a chosen option for good. The answers' patch gives that same declaration to every `select`, so with both built the fault came back. `listbox.css` now takes it back with `min-inline-size: auto`, in `values.patch`. Seen with [`sweep-listbox.mjs`](../../probes/sweep-listbox.mjs), and the family's own probe holds on the kit with every patch in.
