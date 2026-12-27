# Handed over: read-work-or-write

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/read-work-or-write.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/read-work-or-write.md. The rule stands: what the person does inside a row decides who owns the arrow keys. I reran both strangers' probes and everything they reported happened again in all three engines. The recipe grew from about 1,650 words of prose to about 2,030, because most of the repairs are sentences that were missing.

**What the person does decides**
- **Reads, or presses one thing:** a plain table.
- **Presses one of several things, down many rows:** the kit's `grid`.
- **Types:** a plain table of fields named by row and column, in a form saved once.

**Mended in the recipe**
- **Enter on a radio button in the order queue** still presses Move up, but the focus now stays on the chosen order. The script moves the neighbour instead of the chosen row. The specimen has the same change.
- **Held names** now include the total's row header. The caption still scrolls away, and the recipe says so.
- **A script that arrives late** left the arrows dead, and the next Tab left the whole table. I confirmed it with the script two seconds late over the network. The recipe gives one line for the app until the kit is mended. That line and a mended copy of the kit both worked.
- **Finish in a grid:** two presses of Enter finish two orders, and a held Enter finished all four in the test. The recipe now says to ignore the repeats of a held key and to give a finished order a way back. The specimen ignores repeats but has no way back.
- **The harmless button comes first** is now a rule for every form in the recipe. With a Remove button in each written row, Save must stand above the table. I ran this both ways.

**Said plainly as limits**
- A name spanning two rows cannot be sorted by the kit.
- Enter in a `textarea` saves nothing.
- A second table needs its own ids.

**Guesses now answered:** how to load the kit for a sortable table, what removes a finished row, what the queue's script sends, that the box scrolls without extra CSS, and how to choose a column to hide. It also says how an app cancels a sort. It must listen on the document with `capture: true`: my first wording, a listener on the element, failed in all three engines.

**Unchanged choices**
- A lone column of checkboxes stays plain: 16 keys against 14 in the grid.
- Weights are text fields.
- Move up stands beside the list.
- Enter in a written table saves the whole table. Whether people expect it to go down the column is still unknown.

**Checks:** the seven probes that hold the recipe's claims exit 0 in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. One is new, probes/recipe-read-work-or-write-repairs.mjs, and sets most repairs beside the case without them. The stranger's breaking probe still exits 1 by design; its queue case now holds. All local links open, including the one to "I pressed it. Did it take?", which was broken before.

**Not tried:** a screen reader, an installed browser, a real finger, or a double Enter on Finish while the app waits for a server.

For the author:

- In a table of fields saved once, should Enter save the whole table or go down the column? Recommendation: save. It is what HTML does, and the wrong guess costs less: she saves early, and if a script sends the form her focus stays in the field. No study was found, and products disagree. Watching one person correct a long column would settle it.
- Should the recipe for reordering be one Move up and Move down beside the list, after choosing a row, instead of the map's Move up in every row? Recommendation: beside the list. The price is one choice before the first move. It works for repeated clicks and for a page that redraws its list; a button in every row does neither.
- Should a table with a single checkbox in each row be a grid? Recommendation: no, leave it plain. The grid saves 2 keys of 16 in the case tried, and costs one when the last tick is on the last row. This narrows the map's sentence that a column of checkboxes belongs in a grid.
- After Finish removes a row in a grid, should the focus land on the next Finish, as the kit does now, or on the next order's name? Recommendation: keep the next Finish, ignore the repeats of a held Enter, and offer a way back. It agrees with 'Put me back where I was'. The price is that two separate presses finish two orders. If people are seen pressing twice by accident, the name is the better place.
- Should the kit go on writing `aria-sort="none"` on every sortable heading that is not sorted? Recommendation: keep it until a screen reader shows harm. WAI-ARIA says authors should mark one heading at a time, does not say whether `none` counts, and the Authoring Practices' own examples do both.

For the elements:

- Table, `#syncGrid` in src/components/table.ts: a grid that starts while the focus is already in one of its cells does not notice it. Down scrolls the page and the next Tab leaves the table. The same gap should open when the `grid` attribute is added under the person (reasoned; only the mended copy was run for that case). Smallest repair: when the grid has no cell of its own yet, take the one that contains the active element and count the focus as held. The tree already prefers the focused node in the same way. Evidence: observed with the script two seconds late, in the kit as it is and in a mended copy, probes/recipe-read-work-or-write-repairs.mjs, blocks 1 and 2.
- Table, sort titles without a `type`: src/components/table.md and dev/table.html write `<button>` alone. Inside a form such a title never sorts on a click; before the script it submits the form; in Firefox, after the script, it takes the Enter meant for Save and nothing is saved. Smallest repair: `type="button"` in every example and a sentence in table.md, whose 'Without script' line is untrue inside a form. Whether the element should also write the type is open. Evidence: observed, probes/recipe-read-work-or-write-trap.mjs.
- Menu, `#onOpenerKeydown` in src/components/menu.ts: it does not check `event.defaultPrevented`. In a grid, Down on a menu button moves to the next row and also opens the menu of the row just left, so Enter then acts on the wrong order. An early return cured it in a patched copy. Evidence: observed, probes/recipe-read-work-or-write-arrows.mjs, blocks 4 and 6. The recipe 'What else can I do with this?' reports the same repair.
- Table, `th scope="row"` in the body: table.css draws every `th` as a column header, so a row's name is small and grey, sits higher than its figures, and has a stronger line under it than the rest of its row. The recipe asks for `scope="row"` everywhere, so this will be seen everywhere. Evidence: observed in a Chromium screenshot of the specimen; the rule is `th` in src/components/table.css.
- Table, the grid and a removed row: the focus goes to the same control of the next row, so a held Enter on Finish finished all four orders in the test, and two presses finished two. table.md should tell the app to ignore repeats and offer a way back. Whether the grid should ignore a repeated Enter itself is open. Evidence: observed, the repairs probe, block 5.
- Table, cancelling `--sort`: table.md says an app hears the command with a listener at its root, but not that the listener needs the capture phase. The event does not bubble, and a listener added to the element after the kit's own, without `capture`, cancels too late. manual.md does say it. Smallest repair: the words in table.md. Evidence: observed, the repairs probe, block 6.
- Table, sorting: a name spanning two rows with `rowspan` is torn from its second row while the heading claims an order. Number fields do not move and the heading still claims an order. Bare `1,200` comes before `900`, and `1.5 kg` before `1.25 kg`. table.md should ask for one name in every row and for `data`, and say not to offer sorting on fields. Evidence: observed, the repairs probe, block 6, and probes/recipe-read-work-or-write-stale.mjs.
- Table, the sort mark: it stays after an added row, an edited figure or a hand move, and the next press then turns the order over. The element cannot know, so table.md needs a sentence: the app writes `aria-sort="none"`. Evidence: observed, the stale probe.
- Table, the grid and a cell with a field or several controls: WAI-ARIA says authors should provide a way into such a cell, and the kit has none but Tab; those controls also stay Tab stops (21 for ten orders with two buttons in a cell, against 1 with a column each). Recommend deferring Enter and Escape, and writing 'one control to a column' in table.md. Evidence: read, WAI-ARIA 1.2 grid; observed, the arrows probe.
- Table, `#targetOf` in src/components/table.ts: a link inside a closed `details` counts as a second control, so the cell takes the focus and not the summary. Evidence: observed, the arrows probe, block 2.
- Table, the `grid` attribute removed while the focus is on a bare cell: the focus falls to the page. On a checkbox it stays. Evidence: observed, the arrows probe, block 5.
- Table, documents: show a `tfoot` with one cell for each column (under a `colspan`, hiding a column moves the total beneath the wrong heading), the CSS for a held first column with the total's row header included, and the harmless submit button placed above a worked table. Evidence: observed, the stale, held, lead and repairs probes.

For its neighbours:

- Any form with several buttons, including 'All of these, and only these' and 'What else can I do with this?': Enter on a checkbox, on a radio button or in a one-line field presses the form's first submit button in tree order, in all three engines. A destructive button must never be the first. In the all-of-these specimen Print comes before Delete, which is safe.
- Put me back where I was: this recipe now links to it for ignoring a held Enter and for the focus after a row goes, so its guard for repeated keys must stay.
- Take it away, and let me have it back: this recipe sends a finished order there for its way back.
- I pressed it. Did it take?: the file now exists and the links open. This recipe leaves to it how a script sends a move or a saved table, what happens if it fails, and a second press while the server is still answering.
- One and a half: the written table uses its text field and pattern for weights. The two recipes must change together.
- Any recipe that cancels a kit command: the listener belongs on the document, in the capture phase. The tree is an exception, because it checks after sending the event, so the listener in 'Let me look around before I choose' is sound (read in tree.ts). 'A place, an answer or a view' and 'The day I know' listen on the element, but only to react and not to cancel, so they are not affected (read).
- map/working.md, the row 'This one goes first': moving the neighbour is right by keyboard only. By mouse or emulated tap, three clicks at one point leave the row one place from its start. The recipe recommends buttons beside the list, and its script still moves the neighbour, because Enter on the radio button also presses Move up.
- map/working.md, 'Ticking and weighing': the fact given there says where a grid may take the arrows, not where it pays. The number of controls in each row says that.
- map/working.md, the row on a cell with two buttons: its advice of one menu button fails in a grid as the kit is built. A column for each button works today.
- practical-pig: its list of chosen things is reordered only by dragging and is redrawn whole with innerHTML (app/pick.html, renderPanels), so moving the neighbour would not help it. Buttons beside the list would keep the focus. Worth reporting to that project.
- BelType studio, src/table-cells.js: Enter goes down, Tab goes on, Escape leaves the old value. This is the precedent if a table of the kit's is ever edited cell by cell.
