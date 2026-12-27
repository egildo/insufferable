# Read it, work down it, or write in it: what the sources oblige

## The answer

Little is a *must*, and the kit's grid breaks none that I found; it misses one WAI-ARIA *should* (a way into a cell with a field or several controls). "Enter goes on where each cell saves itself; Enter saves where the table is saved once" fails as a rule about saving: AG Grid and the Practices' data grid save a cell and stay, while Handsontable and spreadsheets go down and save the whole later. No study that watched people was found.

## What I saw

All **read** unless marked **reasoned**. Short names: [HTML](https://html.spec.whatwg.org/multipage/tables.html), [ARIA](https://www.w3.org/TR/wai-aria-1.2/), APG (Authoring Practices).

| Step | Source | Force | What it says |
| --- | --- | --- | --- |
| Caption | [HTML](https://html.spec.whatwg.org/multipage/tables.html#the-caption-element); [WAI](https://www.w3.org/WAI/tutorials/tables/caption-summary/) | definition; advice | The table's title. WAI: works like a heading, "not required in every case" |
| Total | [HTML tfoot](https://html.spec.whatwg.org/multipage/tables.html#the-tfoot-element) | definition | Rows of "column summaries (footers)". The one stated use; no rule names totals |
| Row header | [HTML algorithm](https://html.spec.whatwg.org/multipage/tables.html#algorithm-for-assigning-header-cells) | *must* (user agent's model) | A `th` with no `scope` heads its row only if the columns it covers hold no `td` at all. Otherwise, being no column header either, it heads nothing (**reasoned**). One `td` in that column, in a `tfoot` say, is enough |
| Row header | [WAI two headers](https://www.w3.org/WAI/tutorials/tables/two-headers/) | advice | `th` with `scope="col"` or `scope="row"` |
| Footer on paper | [CSS 2.2](https://www.w3.org/TR/CSS22/tables.html#table-display) | *may* | Print user agents "may repeat footer rows on each page" |
| Footer on paper | [CSS Tables 3](https://www.w3.org/TR/css-tables-3/#repeated-headers), working draft, "Not Ready For Implementation" | *must*, **disagrees** | Repeat header and footer, under conditions (`break-inside: avoid`, each at most a quarter page). So a total may print on every sheet |
| Sort mark | [ARIA aria-sort](https://www.w3.org/TR/wai-aria-1.2/#aria-sort) | *should* | "apply aria-sort to only one header at a time". `none` is the default: "no defined sort" |
| Sort mark | [APG sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) | example | *Removes* the attribute from the other headers |
| Sort mark | [APG data grid script](https://www.w3.org/WAI/content-assets/wai-aria-practices/patterns/grid/examples/js/dataGrid.js) | example, **disagrees** | Writes `none` on every other sortable header, as the kit does |
| Sort mark | [APG properties](https://www.w3.org/WAI/ARIA/apg/practices/grid-and-table-properties/) | advice | "limited value" in a value *other than none* on more than one |
| Sort mark | Issues: [1192](https://github.com/w3c/aria-practices/issues/1192) open, [2376](https://github.com/w3c/aria/issues/2376) open, [724](https://github.com/w3c/aria/issues/724) closed as stale, [283](https://github.com/w3c/aria/issues/283) open | unsettled | Nobody official says whether `none` counts. 2376 calls the sentence usability advice, not a requirement, and reports no screen reader announcing `none` |
| Sort mark, rows changed | ARIA, HTML, APG pages above | nothing | I found no word on it. ARIA only defines `ascending` as "Items are sorted", so a stale mark is untrue (**reasoned**) |
| Grid cell | [ARIA grid](https://www.w3.org/TR/wai-aria-1.2/#grid) | *should* | "provide a mechanism for changing to an interaction or edit mode" for "multiple interactive elements", "editable content", or a widget needing arrows. Enter, Escape, Tab are a "might" |
| Grid cell | ARIA grid | *should* / *may* | The cell takes focus; a single control not using arrows *may* instead. The kit complies |
| Read-only | ARIA grid; [aria-readonly](https://www.w3.org/TR/wai-aria-1.2/#aria-readonly) | **tension** | "An unspecified value for aria-readonly does not imply ... editable content". Yet the property's default `false` reads "The user can set the value" |
| Read-only | [APG grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | advice | "Grids that do not provide editing functions do not include the aria-readonly attribute". The kit is right |
| Inside a cell | [APG](https://www.w3.org/WAI/ARIA/apg/patterns/grid/#gridNav_inside) | "common keyboard conventions" | Enter: into the field; again "may either" return or go to a neighbour. F2: in, and out. Escape: back, "may also undo". Tab: next widget, wrapping optional |
| Tab stop | [APG grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) | description | Only one element of a grid is in the Tab sequence. The kit's cells with fields or several controls are not so |
| Enter, spreadsheet | [Excel](https://support.microsoft.com/en-us/office/keyboard-shortcuts-in-excel-1798d9d5-842a-42b8-9c99-9b7213f0040f) | product | Completes and goes down; direction can be changed (desktop) |
| | [LibreOffice](https://help.libreoffice.org/latest/en-US/text/scalc/04/01020000.html) | product | Direction is a setting. [After Tabs](https://help.libreoffice.org/latest/en-US/text/scalc/guide/cell_enter.html), Enter goes below the first cell of the block |
| | [Google Sheets](https://support.google.com/docs/answer/46973) | product | "When you're done, press Enter". Going down: only third-party pages say it |
| | [Numbers](https://support.apple.com/guide/numbers/tanbc336eea7/mac) | not found | Return accepts a suggestion; where it goes I did not find |
| Enter, web grid | [Handsontable](https://handsontable.com/docs/javascript-data-grid/keyboard-shortcuts/) | product | Completes, goes **down**; [`enterMoves`](https://handsontable.com/docs/javascript-data-grid/api/options/) changes it. Its [saving demo](https://handsontable.com/docs/javascript-data-grid/saving-data/) has Autosave unticked and a Save button sending the **whole data** |
| | [MUI Data Grid](https://mui.com/x/react-data-grid/editing/) | product | Saves and goes down (also has a row mode) |
| | [AG Grid](https://www.ag-grid.com/javascript-data-grid/cell-editing-start-stop/) | product | Stops and **stays**; going down is an option. [Batch editing](https://www.ag-grid.com/javascript-data-grid/cell-editing-batch/) saves all at once |
| | [APG data grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/examples/data-grids/) (script) | example | Saves that cell and **stays** |
| Enter, form | [HTML implicit submission](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission) | "strongly encouraged"; then as specified | Presses the **first submit button in tree order**, unless disabled, and then nothing happens. With no submit button, submits only if there is exactly one text-like or number field. So a Move up or sort button written without `type="button"`, ahead of Save, takes Enter (**reasoned**) |
| Drag | [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) AA | *must* | "can be achieved by a single pointer without dragging, unless dragging is essential" |
| Drag | same page | informative | Up and down controls beside the item are its own example. A keyboard way alone does **not** meet it |
| Moved | [WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) AA | *must*, narrow | Covers messages on results, waiting, progress, errors. A reordered row with no message shown needs none (**reasoned**) |
| Wide table | [WCAG 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) AA | exception | Data tables may scroll two ways; each cell, and what surrounds the table, must still reflow. A scrolling container is its passing example |
| Scrolling box | [HTML focus](https://html.spec.whatwg.org/multipage/interaction.html#focusable-area) | platform's choice | A scrollable region is a focusable area; Tab order follows "platform conventions" |
| Scrolling box | [ACT rule](https://www.w3.org/WAI/standards-guidelines/act/rules/0ssw9k/), under WCAG 2.1.1 (*must*) | informative | It, or something in it, should be reachable by Tab; another keyboard way to scroll can still satisfy 2.1.1 |

## What surprised me

- `aria-sort="none"` is neither forbidden nor blessed, and two Practices examples do opposite things.
- A `th` in a row can head nothing for want of `scope`.
- The counterexample asked for, Enter going down where all is saved once, exists in Handsontable's demo and in spreadsheets. It is not a native `<form>`: there HTML's Enter submits. So (**reasoned**) what decides is who owns the field's Enter, a grid's editor or the form, not how the table is saved.

## What I could not settle

- What a screen reader says for `none` on several headers, for a grid with no `aria-readonly` (announced editable or not), for a `th` without `scope` (browsers may guess), and after a row moves.
- Whether someone correcting a column expects Enter to go down. Vendors assert it ("like Excel"); watching people would tell.
- Which engines repeat a `tfoot` in print today, and what installed Safari does with a scrolling box.
