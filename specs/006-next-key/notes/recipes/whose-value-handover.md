# Handed over: whose-value

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/whose-value.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

I repaired the recipe, recipes/whose-value.md. It grew from about 1,620 to 1,870 words without its code. I did not change the specimen (recipes/whose-value.html), because the strangers' faults were in the page's own markup and script.

**Recommended answer, unchanged**
- A value that is only read is text, in a `dl`.
- A typed field held for a moment is `readonly`, with a question that names the value.
- A value that may be left unsaid gets a real checkbox, its control, and one sentence that is true ticked or not: "unticked: 700 from `.name`".
- Clearing the box takes the declaration off; emptying a declared value does not. Touching a value ticks its box. Reset returns to what was saved, mark included.

**What the strangers found**
I reran both strangers' probes, and every break they reported came back, alike in all three engines.

Repaired in the script:
- It now works row by row. A search form above, a plain field inside the form, or the kit row no longer breaks it.
- It forgets earlier typing at a reset, so emptying a saved `alt` keeps the declaration.
- When it arrives late, it takes account of what she already did. This includes a box she cleared, which the breaker's one-line repair would have ticked again.
- The kit row now carries `data-otherwise`, and the document has a reset button.

Now stated as a limit:
- One name is one declaration. Two elements in one form need the element in the name (`seal2.alt`).
- The value in force must be one of the `select`'s options.
- Each row has one control. A size with its unit needs the specimen's longer script.
- Rows drawn later need the loop run on them.

Corrected claims:
- `readonly` also holds a number and a date.
- `type="button"` does not stop Enter from sending a form with one text field; the page must stop the key.
- The live status of `output` now links to its own source.
- `setProperty` also ignores, without a word, a value it cannot read, such as `11 pt` (observed).

One finding I did not accept: "from 144 to 26 px" was right, but the wording misled the builder. It describes the sentence placed before the reset without the added rule, and the recipe now says so.

**Proof**
- probes/recipe-whose-value-lead.mjs copies the repaired markup, rules and script out of the recipe. It now covers the second seal, the neighbouring forms, the late script, reset after typing, Enter in the held field, and `setProperty`. Every expectation held in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.
- The row probe held as well.
- The breaker's probe still exits 1 on three points: the missing option, Enter with `type="button"`, and `readonly` on a date or number. The recipe now says the same on each.
- The builder's page keeps its own copy of the old script, so its failures remain there. My second run of it had not finished.
- I did not rerun the held probe.

**Price:** a sentence for every row, two dozen lines of script for the app, and a line of height for the reader. One stray key can declare a value, and clearing loses what was typed.

**What would change my mind**
- People often declaring by accident.
- Read values that must stand between editable ones.
- A screen reader making the sentence tiresome at every field.

**Unknown**
- What screen readers say, and whether a redrawn `output` is spoken.
- Touch, and colour pickers under `readonly`.
- Whether an installed browser changes a closed `select` on an arrow key. In these engines ArrowUp opened the list and changed nothing.
- The held `select` returned as a new page with a hidden input was not built.

For the author:

- Should touching a value declare it? I recommend yes. Both BelType panes do so (read), and a value that shows 400 and is not written is the worse surprise. The price is that one stray key on a closed select declares: typing 4 chose 400 (observed). The alternative is a control that waits for the tick, as the colour already must.
- What does reset return to? The kit says two things: properties.md says the value it would return to, dev/properties.html says the inherited one. I recommend the saved state, mark included, because clearing the mark already returns to the inherited value. The form's native reset does this without script. An app that saves at every change should leave the reset out.
- Which words state the source? I recommend one constant sentence, 'unticked: 700 from .name', which needs no script and never goes stale. The shorter words that follow the state ('from .name', 'instead of 700 from .name') read better, but the app must rewrite them at every touch.
- After No to a question, does the field put the old figure back or keep the new one? The specimen puts the old one back. Practical-pig keeps the typed one and says 'Nothing written' (read). I accept either and advise only against keeping it in silence. If one must be the house's way, I lean to practical-pig's, since a mistyped figure can then be corrected.

For the elements:

- properties.css, a line for the source: a `small` as last child falls in the mark's column and widens it for every row. Placed before the reset, without a rule, it cuts the value from 144 to 26 px in a 320 px window. `div.property > small { grid-column: 3 / -1 }` repairs both, with no overflow from 280 to 480 px. Observed in three engines: probes/recipe-whose-value-row.mjs and recipe-whose-value-lead.mjs.
- properties.css, a long property name: beside `text-decoration-thickness` the weight's value shrinks from 144 to 35 px at 320, and from 104 to 26 px at 280. It shrinks the same with every source sentence removed, so the cause is the kit's name column. Observed in three engines: probes/recipe-whose-value-break-kit.mjs.
- properties.css, a row with no mark: its name falls in the mark's column and its value in the name's. The specimen uses `div.property > label:first-child { grid-column: 2 }`. An `output` as the value also stops at the unit's column, because the spanning selector names only input and select. Observed earlier: recipe-whose-value-held.mjs and, by the scout, recipe-whose-value-followup.mjs. The recipe advises a `dl` before the fieldset, so a read row is needed only if read values must stand between editable ones.
- properties, an undeclared colour: a colour input cannot be empty, so unticked it claims black. The specimen hides it with `:has()` on the mark and shows words in its place, which breaks the kit's `label + input` selector, so the input then takes one column. Decide whether this is a documented example or a rule of the kit. Evidence: recipes/whose-value.html.
- properties.md, if it documents the mark: one name is one declaration. Two elements with the same property in one form send the same name twice, and only the order tells them apart (observed in three engines: recipe-whose-value-lead.mjs). The element belongs in the name.
- dev/properties.html, clearing the mark leaves the typed 400 on show, so the row states a value that is not in force. Observed in three engines, as the control in recipe-whose-value-row.mjs.
- dev/properties.html, the script reads the whole `aria-describedby` as one id and later removes the attribute. With a source and a notice together, Take theirs does nothing. Observed in three engines. It should find, add and remove its own id only.
- properties.md and dev/properties.html disagree about when the reset is disabled. If the author accepts the saved state, the page's sentence changes and properties.md should say that the value includes the mark.
- field.md, one sentence, corrected from my earlier report: `readonly` holds fields that are typed in, including number and date (observed), not text alone. On a select, checkbox or range it holds nothing (observed earlier). For a colour the specification says it does not apply (read), and the picker was not tried. No new look is proposed: the sentence beside the field says why it is held.

For its neighbours:

- did-it-take and any recipe with a question in the row: `type="button"` on every button does not stop Enter. A form with exactly one text field and no submit button is still sent, without an answer (observed in three engines; the HTML section on implicit submission says the same). The page must stop the key.
- Any recipe whose script marks what the person changed: a script that arrives late must compare the control with what was served, and must not undo a box she has already cleared. `defaultChecked` tells the two apart (observed).
- did-it-take and one-and-a-half: a figure typed but not agreed to must not be dropped by Save in silence; the specimen's Save asks about it. Enter in a one-line field presses the form's first submit button, so in the form served without script No stands first (observed in three engines).
- refused-and-corrected: an emptied font size is a refusal with a reason. In the specimen the row says so and `required` stops Save.
- put-me-back: a reset that disables itself drops the focus to body (observed). The specimen sends it to the value, or to the mark when the value is hidden. Disabling a control to hold it drops the focus as well, though the next Tab still reached Go on.
- let-me-have-it-back: clearing the mark discards the typed value, and nothing in this recipe brings it back.
- tell-me-what-happened: `output` suits 'Copied', which is the result of a user's action, and not a value read from a file (HTML specification, read). Its live status comes from the accessibility mapping, https://www.w3.org/TR/html-aam-1.0/#el-output, not from the HTML section. Whether a redrawn `output` is spoken is unknown.
- map/working.md, 'Is it written here': the statement that the studio does not say where a resting value comes from holds for src/amendments-pane.js only. src/components/store-inspector.js writes 'from X', 'overrides X' and 'computed' (read, BelType studio-app at e744bef), with the longer explanation in a `title` and no `aria-describedby` that I saw. The scout found no act there that takes one's own value off again.
- map/working.md proposes 'compose; an example with the words' for the source. The evidence asks for a small repair of properties.css instead.
- dev/page.js line 87 throws 'getElementById is not a function' after Take theirs on dev/properties.html (observed again in three engines). Probable cause, reasoned: the page's own listener runs first and removes the notice, so the button is detached and getRootNode() no longer returns the document.
- For the session that runs the study: the agents share one scratchpad. My probe output and another agent's (the probe for what-else) were written to the same file, lead.txt, so that agent may have read a mixed log. I then used a folder of my own and reran my probe.
