# Card: read-work-or-write

A reader's card of [the recipe](../../../006-next-key/recipes/read-work-or-write.md), 1 January 2027. Line numbers are that file's.

**Question.** When should an HTML table be a plain table, role=grid, or a table of inputs, and who should get the arrow keys?

**Answer.** Keep a plain table for reading and for fields (the field needs the arrows), and use a grid only when each row has several things to press and people go down many rows.

**Advice.** split: a short page and a longer one. 'Who owns the arrow keys' with the read and written tables is a complete short page; grid, reordering and wide tables are three longer matters, and reordering is hardly about tables.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 26 | 9 | table with caption, scope, data and time values and tfoot total | no | no | probes/recipe-read-work-or-write-lead.mjs, css:false, block from the .md |
| 47 | 1 | sortable column heading with a button | works only with it | no | lead.mjs and -repairs.mjs insert it into the first block and load table.js and the stylesheet |
| 61 | 24 | orders form in insufferable-table grid | works only with it | yes | lead.mjs and repairs.mjs, block from the .md, with the kit's CSS and table.js (without the script it is a plain form) |
| 102 | 19 | table of inputs named by row and column header | no | yes | lead.mjs, css:false; repairs.mjs adds Remove buttons |
| 134 | 26 | reorder a list with radios and Move up or down | no | no | lead.mjs (css:false) and repairs.mjs; as printed the script prevents sending and sends nothing itself |
| 175 | 2 | CSS for sticky row headers | works only with it | no | lead.mjs and repairs.mjs, extracted from the .md, with the kit's CSS and table.js |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 14 | Here she ticks orders 2, 5 and 9 of twelve and leaves (observed) | reword |
| 21 | So I leave a single column of checkboxes plain. | reword |
| 44 | If all the rows are here, the kit sorts them. | move to the kit |
| 50 | The kit adds it, but until the script arrives a title without it sends the form. | move to the kit |
| 50 | Before the script these buttons do nothing; the links above work. | reword |
| 52 | The kit reads the value of a data and the datetime of a time. | move to the kit |
| 52 | A name spanning two rows with rowspan loses its second row at the first press (both observed). | move to the kit |
| 56 | An app that sorts elsewhere listens for command on the document, with { capture: true } | move to the kit |
| 87 | The kit adds role="grid" and keeps one tabindex="0" | move to the kit |
| 91 | With no button above this table, Enter on order 43's box finished order 41 (observed | reword |
| 95 | the grid puts the focus on the next Finish. So a second Enter finishes the next order | move to the kit |
| 123 | Do not offer sorting here: the kit finds no text in a field, moves nothing | move to the kit |
| 125 | I choose by the cost of guessing wrong. | reword |
| 164 | Do not take its waiting guard here. | reword |
| 168 | Three presses moved the row three places by keyboard, mouse and emulated tap | move to the evidence |
| 168 | even when the page drew the whole list again, as practical-pig does | drop |
| 172 | The kit's box scrolls by itself. What the app adds is to hold every row header | move to the kit |
| 179 | at 390 px a long one took 28% of the width, and 88% on one line (observed) | move to the evidence |
| 181 | A grid moves its Tab stop out of a hidden column only when it notices | move to the kit |
| 198 | The specimen has the five parts on one page. | move to the evidence |
| 198 | The trial runs it ... The lead's probe counts the keys (probe list and engines) | move to the evidence |
| 200 | Do this \| Expect \| The control (table, lines 200-206) | move to the evidence |
| 208 | Unknown: what a screen reader says in a grid, or after a move | reword |
| 210 | The kit writes none on the others ... I would keep it until a screen reader shows harm. | move to the kit |
| 218 | One observed afternoon would change my mind about writing | drop |
| 218 | The BelType studio already has the keys for her: Enter goes down | drop |
| 218 | That is an editor, and a different table from this one. | drop |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 12 | A checkbox has no use for arrow keys so a grid may take them; a text field needs them for its caret, so one field in a row makes it a written table. | reasoned |
| 14 | Ticking 2, 5 and 9 of twelve rows: with a lone checkbox 16 keys plain and 14 in a grid; with three controls per row 40 against 14. | observed |
| 37 | Without scope=row, a td elsewhere in the column can stop a th heading its row (HTML's row header rule). | read, with a source |
| 38 | A total in tbody gets sorted with the data; under a colspan cell, hiding a column puts the total under the wrong heading. | observed |
| 42 | A server-sorted column can be a link in the th with aria-sort, needing no script. | stated bare |
| 91 | Enter on a checkbox in a form presses the first submit button. | observed |
| 123 | In a number input Down silently changes the figure, so use a text field with inputmode=decimal for measures in a column. | stated bare |
| 123 | Name each cell field from its row and column headers with aria-labelledby; ids must be unique across tables. | observed |
| 125 | Data grids disagree on Enter while editing: Handsontable moves down, AG Grid stays. | read, with a source |
| 127 | A Remove button in each row becomes what Enter presses unless Save precedes the table; Enter in a textarea submits nothing. | observed |
| 131 | WCAG 2.5.7 (AA): dragging needs a single-pointer alternative. | read, with a source |
| 162 | When reordering by script, move the neighbour rather than the focused row, or focus falls to the page. | observed |
| 164 | Send the resulting position, not 'up one', so a duplicated request is harmless; serialise requests. | observed |
| 166 | A Move up button in every row moves from under the pointer, so a second click undoes the first; one button beside the list does not. | observed |
| 210 | ARIA 1.2 says authors should set aria-sort on one header at a time. | read, with a source |
| 216 | In a grid a screen reader leaves its reading mode (APG). | read, with a source |

## Said elsewhere

- src/components/table.md:44-60 fields in a plain table, no grid, no sorting: same sample, agrees
- src/components/table.md:39 and 112+ (States, Keyboard): plain table for reading, grid for working, one control per column, held Enter: agrees
- src/components/table.md:104 'one command listener at its root' omits capture; manual.md:62-73 and specs.md:41-48 require capture, which agrees with the recipe
- src/components/table.md:108-110 mark not watched, data and time keys, no sorting of fields: agrees

## Missing for a stranger

- How to sort or run a grid without the kit: the grid and sort keyboard behaviour is not given
- That native command events do not bubble (line 56 says only that the element hears too late)
- The Move example's server side: the send is only a comment
- The held-Enter guard code (line 95 links elsewhere)
- Any screen reader result

## No longer true of the kit

Nothing found.
