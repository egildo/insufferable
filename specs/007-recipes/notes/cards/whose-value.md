# Card: whose-value

A reader's card of [the recipe](../../../006-next-key/recipes/whose-value.md), 1 January 2027. Line numbers are that file's.

**Question.** How should a form show a value that is read-only, temporarily locked, not applicable, or inherited unless the user overrides it (readonly vs disabled vs a checkbox)?

**Answer.** Show a value nobody may change as text, hold one that must still be sent with readonly and say why, disable one that is not relevant, and give an optional override its own checkbox with a constant sentence saying what applies otherwise.

**Advice.** split: a short page and a longer one. readonly, disabled or text is a short and much-searched answer; the declare-or-inherit rows with their script and reset rules are a separate, longer subject.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 20 | 63 | declare-or-inherit rows with a checkbox mark and script | no | yes | probes/recipe-whose-value-lead.mjs runs the block from the .md with css:false; also -break.mjs reads it |
| 106 | 7 | readonly amount held while a server asks a question | no | yes | recipe-whose-value-lead.mjs, css:false, with and without JavaScript |
| 149 | 12 | one property row in the kit's fieldset.properties | looks only | no | recipe-whose-value-lead.mjs and -break-kit.mjs; load the kit stylesheet, no kit script |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 91 | as practical-pig's “From the type X” does (fromType() in its app/pick.html, read) | drop |
| 93 | A size with a unit beside it needs the longer script of the specimen. | move to the evidence |
| 93 | a word typed in alt, saved, and deleted on returning leaves the box ticked ... (observed) | reword |
| 97 | output looks like the element for this, and practical-pig uses it (fixed(), in the same file). | reword |
| 115 | Stop Enter in the field with preventDefault, as the specimen does. | reword |
| 122 | either put the old figure back, as the specimen does, or keep hers ... as practical-pig does | reword |
| 134 | empties a font size, in the specimen | reword |
| 136 | the specimen makes the field required while its box is ticked | reword |
| 138 | Both panes of the BelType studio make a value one's own when it is changed | drop |
| 142 | A button for one row is the app's to write, as in the specimen. | reword |
| 146 | The same row. The stylesheet draws it ... no script of the kit's is needed (observed). | move to the kit |
| 163 | The kit gives it a line of its own under the value | move to the kit |
| 165 | Before the reset, they squeezed the value from 144 to 26 px in a 320 px window. | move to the evidence |
| 165 | With it they stand under the value, and nothing overflowed from 280 to 480 px. | move to the evidence |
| 165 | beside text-decoration-thickness it keeps 35 px of the 144 | move to the kit |
| 167 | A value that is only read is an output in a row with no mark | drop |
| 169 | When the notice of a conflict joins the source, aria-describedby holds two ids | move to the kit |
| 169 | The one in dev/properties.html takes out the notice's id alone. | drop |
| 173 | The specimen has all of this on the kit's stylesheet | move to the evidence |
| 173 | All runs are in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. | move to the evidence |
| 175 | Checked \| Result \| Probe (table, lines 175-180) | move to the evidence |
| 179 | The same, on dev/properties.html \| fails: 400 stays on show with the mark cleared | move to the kit |
| 182 | In Chromium the computed description of each value carries its source. The other two were not read. | move to the evidence |
| 182 | What the studio and practical-pig do was read in their code, not run. | drop |
| 182 | the returned page with its hidden input was not built | move to the evidence |
| 184 | Unknown: what a screen reader says for any of it, whether a redrawn output is spoken | reword |
| 190 | Three things would change my mind. | drop |
| 190 | If people often declare by accident, the control should wait for the tick | move to the evidence |
| 190 | If read values must stand between editable ones, a read row in the kit is worth having. | drop |
| 190 | If a screen reader makes the sentence tiresome ... move to the group's heading. | reword |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 15 | A readonly field's value is submitted with the form; a disabled one's is not. | observed |
| 15 | alt="" declares an image decorative; a missing alt says nothing was declared. | stated bare |
| 91 | A title attribute shows nothing until a pointer rests on it; tie explanatory text to the control with aria-describedby. | stated bare |
| 93 | Setting a select's value to something that is not an option leaves it blank. | observed |
| 97 | HTML keeps <output> for the result of a calculation or user action, and the accessibility mapping makes it a live status, so it does not suit static read-only values. | read, with a source |
| 99 | Select all inside a textarea selects its text only; in a pre it selects the whole page. | stated bare |
| 115 | A form with a single text field is submitted by Enter even when all its buttons are type=button. | observed |
| 117 | readonly applies to typed fields (text, number, date) and not to select, checkbox, range or colour. | read, with a source |
| 117 | Disabling a control to lock it removes its value from the submission and drops focus. | stated bare |
| 122 | A ticked-or-not companion checkbox lets a native form say whether a value is declared; the server reads it first. | reasoned |
| 136 | CSSOM setProperty(name, '') removes a declaration silently, and an unparsable value such as '11 pt' changes nothing silently. | observed |
| 138 | A single typed digit on a closed select changes its value (4 chose 400). | stated bare |
| 29 | A colour input cannot be empty, so an undeclared colour must be hidden or it claims black. | stated bare |

## Said elsewhere

- src/components/properties.md:20 a value only read is an <output>: agrees with recipe line 167, disagrees with line 97
- src/components/properties.md:21 source words in a <p> after the reset, constant in both states: agrees
- src/components/properties.md:19 the mark is a real checkbox: agrees
- src/components/properties.md:23 long names squeeze the value and gives CSS to stack them: agrees on the fault, adds the cure the recipe lacks
- src/components/field.md:47 readonly is held, a select has none: agrees
- manual.md:120 inspector rows with mark, reset and source words: agrees

## Missing for a stranger

- What the server does with declare and the values, in code
- The longer script for a value with a unit (only in the .html specimen)
- The reset button's enabling logic
- Styling for the rows without the kit
- Any screen reader result
- A short statement of the subject in search words: override versus inherit; the opening lines about a bill do not say it

## No longer true of the kit

- Line 97 argues <output> is wrong for a value read from a file (it is a live status), while line 167 and src/components/properties.md:20 say a read-only row's value is an <output>.
