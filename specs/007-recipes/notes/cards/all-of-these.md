# Card: all-of-these

A reader's card of [the recipe](../../../006-next-key/recipes/all-of-these.md), 1 January 2027. Line numbers are that file's.

**Question.** With checkboxes in a filtered table, are hidden checked rows still submitted, and what should 'select all' select?

**Answer.** A hidden ticked checkbox is still submitted and a disabled one is not, so when a filter narrows the choice hide the row and disable its box, say the count in words, and make 'all on every page' a separate explicit act.

**Advice.** split: a short page and a longer one. 'hidden rows are still submitted' plus the choice-or-view table is a sharp short page; the script, the all-pages act and bulk edit are a longer one.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 17 | 89 | orders table with filter, header checkbox, count and buttons | no | yes | probes/recipe-all-of-these-lead.mjs, block read from the .md, also with its disabled line removed; blank() adds the kit stylesheet |
| 160 | 2 | 'Select all 40' button with a scope field | no | yes | none found as printed; the .html specimen holds the script and is tried by lead and trial probes |
| 171 | 18 | bulk edit form where empty means leave unchanged | no | yes | none found as printed; lead.mjs runs the twin recipes/all-of-these-change.html |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 12 | I recommend the first, always with a count in words. | reword |
| 12 | the rest must be ticked again on the page that comes back (reasoned) | reword |
| 109 | and “Select all” then sends the order (observed) | reword |
| 127 | order 41 is ticked, “vranja” is typed in Find, and the header's box is pressed (observed) | reword |
| 127 | The specimen has six orders, a second filter, and a switch between the two meanings. | move to the evidence |
| 151 | All four faults and their cures were observed, in all three engines but for Back. | move to the evidence |
| 164 | The specimen has the script (observed). | reword |
| 164 | Of the systems we read, Gmail, Polaris and PatternFly also make this second “all” a separate act | reword |
| 191 | In its specimen, left alone, changed and emptied arrived as three different things | move to the evidence |
| 196 | when people start from everything or nothing, as in the testbench | drop |
| 201 | Wrap the table in <insufferable-table> and drop header(), its calls | move to the kit |
| 202 | The element counts again by itself after Back or a Reset. | move to the kit |
| 203 | as the map defines it | drop |
| 203 | With no row showing, it leaves the header's box enabled and a press does nothing | move to the kit |
| 207 | Trial, about the kit before ... a stranger's build (probe list) | move to the evidence |
| 209 | What should break it: delete the disabled line, and the hidden tick is sent. | move to the evidence |
| 210 | a row added and followed by filter(), a row with no box ... (observed) | move to the evidence |
| 211 | the script cannot tell a box the server disabled from one it disabled itself | keep |
| 213 | Carbon takes the filtered rows, while the Ministry of Justice's script takes every box | keep |
| 213 | We found no published test of whether people notice the count. | reword |
| 215 | Unknown: Back in installed Chrome, Safari and Firefox. To settle it, tick a row | move to the evidence |
| 215 | how a screen reader speaks the count, which an output may announce at every tick | reword |
| 221 | I would narrow only the view on a page whose whole purpose is gathering | reword |
| 221 | I keep it there for now ... and the kit's element looks for it there. | move to the kit |
| 221 | If a hearing confirms his report, it moves above the table | move to the evidence |
| 221 | If people were seen to print too little because they missed “set aside by the filter” | move to the evidence |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 5 | Form submission leaves out disabled and unticked checkboxes; a ticked checkbox in a hidden row is still sent. | read, with a source |
| 111 | Enter on a checkbox does not tick it: it presses the form's first submit button, so put the harmless button first. | observed |
| 111 | A submit button inside a row comes earlier in order; point its form attribute at its own form. | observed |
| 118 | A destructive request with nothing selected must do nothing; 'all' needs an explicit value. | reasoned |
| 123 | Disabling data checkboxes with filtered rows makes a server that reads absence as 'no' clear them; move them to another form instead. | observed |
| 138 | indeterminate can only be set by script and is never submitted. | read, with a source |
| 148 | Chromium restores ticks and field text after Back late; recount on pageshow. | observed |
| 149 | The reset event fires before checkboxes change, indeterminate survives reset, and reset empties a script-filled output: recount in setTimeout. | observed |
| 155 | 'All N' across pages needs its own control stating the number, since rows on other pages have no box. | reasoned |
| 191 | In bulk edit, a checkbox cannot express 'leave as is', and an untouched and an emptied text field both submit name=; use a select option and a separate 'remove' box. | observed |
| 221 | Adrian Roselli advises putting 'select all' outside the table, because in the header it names the column for screen readers. | read, with a source |

## Said elsewhere

- src/components/table.md:91-97 row box is the first cell's enabled box in a row without hidden; app disables the header box itself; send change after setting checked: agrees
- manual.md:138 All and none passes over disabled and invisible boxes: agrees; the recipe advises two buttons only when people start from everything or nothing
- specs/006-next-key/map/working.md:47 and the near miss after it: same hidden-plus-disabled distinction, agrees

## Missing for a stranger

- The script for 'Select all 40 orders' (only in the .html specimen)
- Server code for the four rules
- Any pattern for framework-rendered or virtualised rows
- A screen reader result for the count in an output
- CSS is none: say the sample is unstyled

## No longer true of the kit

Nothing found.
