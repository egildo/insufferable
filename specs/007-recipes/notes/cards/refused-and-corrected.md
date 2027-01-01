# Card: refused-and-corrected

A reader's card of [the recipe](../../../006-next-key/recipes/refused-and-corrected.md), 1 January 2027. Line numbers are that file's.

**Question.** How do I keep a form validation error message visible under its field, with native HTML validation, and handle server-side errors accessibly?

**Answer.** Put the whole rule in a hint, let native constraint validation refuse, and on invalid write the reason on its own line under the field, named after the hint in aria-describedby with aria-invalid, removing both as soon as the answer is good.

**Advice.** split: a short page and a longer one. The recipe itself says a complete hint is enough for two or three fields ('you can stop here'); the persistent-message script and server errors are the longer page.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 20 | 33 | native form with data- messages and a two-date rule | no | yes | probes/recipe-refused-and-corrected-specimen.mjs, block read from the .md, with and without the kit stylesheet |
| 72 | 65 | one script that writes and clears reasons for every form | no | no | recipe-refused-and-corrected-specimen.mjs, -back.mjs and -break.mjs, all from the .md; with and without kit stylesheet |
| 144 | 4 | markup a server returns for a refused name | no | yes | none found as printed; probes build similar markup |
| 157 | 2 | two lines joining the script to a fetch listener | no | yes | recipe-refused-and-corrected-specimen.mjs sets them into the listener printed in did-it-take.md, server stubbed |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 60 | Left empty and refused, it shows no refusal. | move to the kit |
| 65 | it empties a date being typed in Chromium (observed) | reword |
| 65 | I would still keep the rule: min holds one limit | reword |
| 152 | unless something clears it, the corrected name is never sent (observed) | reword |
| 154 | The listener that sends, waits and survives a lost reply is in Did it take? | reword |
| 154 | Do not write another beside it, or each press is sent twice. | reword |
| 167 | says nothing, and nothing moves. The kit turns the edge red | move to the kit |
| 175 | pressing Cancel after a wrong email did nothing in the three engines (observed) | reword |
| 177 | words vanishing above the field would move it under her hands (reasoned) | keep |
| 179 | The printed form has none ... the specimen has one, to show this. | reword |
| 185 | Only the bubble and the kit's red rings remain. | reword |
| 186 | as Which of these? does when a season empties the variety | reword |
| 191 | In a segmented control the words would land inside the row of segments | move to the kit |
| 191 | (both read in the script) | drop |
| 192 | Put a rule of your own on the first box, as for the dates (not tried). | reword |
| 198 | The specimen has every kind of required answer, and the server's reply. | move to the evidence |
| 198 | One probe runs it ... and the cases on which an earlier version failed | move to the evidence |
| 200 | Tried \| Result (table, lines 200-211) | move to the evidence |
| 213 | In Chromium's accessibility tree the hint comes before the reason | move to the evidence |
| 217 | Unknown. (screen readers, lines 217-219) | reword |
| 220 | In headless Chromium it was still there after thirty seconds | move to the evidence |
| 228 | The kit should not draw this yet. | drop |
| 228 | It gives the red edge, and the look of the words is two lines of the app's. | move to the kit |
| 228 | If two of the author's tools copy the script unchanged, it has earned a module. | drop |
| 230 | Two things would change my mind. | drop |
| 230 | If both screen readers read the bubble in full ... the script would be a courtesy | move to the evidence |
| 230 | I would cancel the bubble and take on what it does now | move to the evidence |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 15 | A hint is true before and after answering; an error is true of one answer. Never replace the hint with the error; describe the field with both, hint first. | reasoned |
| 55 | Native validation stops the form, focuses the first invalid field, keeps answers and shows a bubble for the first field only. | observed |
| 59 | ARIA 1.2 supports aria-invalid on radiogroup and deprecates it on a single radio and on a plain group. | read, with a source |
| 61 | The browser's message for a pattern mismatch does not say what the pattern wants. | stated bare |
| 63 | A cross-field rule listens on the whole form, sets setCustomValidity on the second field, and also runs on click so script-set values are judged; requestSubmit() bypasses the click. | reasoned |
| 65 | Rewriting a date input's min at every keystroke empties a date being typed in Chromium. | observed |
| 65 | Setting min on a number input moves the step base, so values on the old steps can be refused. | observed |
| 139 | A hidden element that still has text, referenced by aria-describedby, still describes the field; empty it. | stated bare |
| 152 | Do not use setCustomValidity for a server's reason: unless cleared, the corrected value is never sent. | observed |
| 175 | Showing an error on leaving a field pushes the button down so the click on it does nothing. | observed |
| 179 | The reset event fires before values change, and undo does not bring reset answers back. | stated bare |
| 186 | A value changed by script sends no input event. | stated bare |
| 188 | checkValidity() fires invalid events; use form.matches(':valid') to test silently. | reasoned |
| 190 | An invalid required field in a closed panel blocks submission and the page may say nothing. | read, with a source |
| 215 | WCAG 3.3.1 requires errors described in text, which its Understanding page says native messages usually meet while listing their faults; 3.3.3 can require your own suggestion. | read, with a source |

## Said elsewhere

- src/components/field.md:81 the app writes the message, names it in aria-describedby, removes words and aria-invalid on change: agrees
- src/components/field.md:25 :user-invalid waits until changed and left, or aria-invalid: agrees with line 167
- src/components/segmented.md:13 and 80 a segmented control starts with a choice: agrees
- src/components/choice.md:25 and 43 refused radio group marked once on fieldset role=radiogroup, message is the app's: agrees
- src/components/disclosure.md:16 required field in a closed details stops the form with no sign: agrees
- specs/006-next-key/map/answers.md:49-71 same argument: agrees (study document, outside the four listed)

## Missing for a stranger

- Where the fetch listener is: the sample depends on did-it-take.md for `answer`, `reply`, `words`, `body`
- Server code for the returned page
- How to translate or style the messages beyond two CSS rules
- Framework note: the script inserts nodes that a renderer may overwrite
- Any screen reader result

## No longer true of the kit

Nothing found.
