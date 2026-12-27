# Put me back where I was: the next place after a removal

## The answer

With no question asked, only the same control of the next row deletes more than was meant: two Enters removed two rows, a held Enter every row to the end. The next row's name costs one press more over three removals. A dialog with Cancel first removes the difference in rows lost, leaving the cost in presses.

## What I saw

**Observed** in Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6 under Playwright, with [the probe](../../probes/recipe-put-me-back-next-place.mjs): six batches, plain HTML, from the second row's Delete. A held key is four `keydown`s before one `keyup`.

| Focus goes to | Rows lost, two Enters | Rows lost, Enter held | Presses: remove rows 2–4, reach row 5's link | Presses: remove row 2, reach row 3's link | Ring |
| --- | --- | --- | --- | --- | --- |
| next row's Delete | 2 | 4 | 4 | 2 | kit's |
| next row's link | 1; the second follows the link | 1 | 5 | 1 | kit's |
| next row's first cell | 1 | 1 | 8 | 2 (the cell already names it) | browser's |
| the table | 1 | 1 | 14 | 4 | browser's |
| the heading | 1 | 1 | 14 | 4 | browser's |
| nowhere (control) | 1 | 1 | 8 | 2 | none |

- **Space** acts on release: held, it removed one row everywhere. Twice on "next Delete" removed two.
- **The accessibility tree** names each place as expected; nowhere names nothing.
- **Dialog, pressed from the row's Delete:** twice or held Enter removed nothing anywhere, since the second press is Cancel.
- **Dialog, pressed on its own Delete:** one row lost everywhere. A second Enter reopens the dialog (next Delete) or follows the link. **Reasoned:** each confirmed removal adds two presses, in every row alike.
- **Nowhere:** Tab goes on from the gap in all three (WebKit needs Option+Tab for links).
- **The kit's chips,** as their page moves the focus: two Enters removed 2 of 3, held Enter all 3, leaving the focus on the body. **The worked grid,** moved by the element: 2 of 4, then all 4, ending on the header "Action". Held Space removed one.
- **Last row.** "Next" must mean previous, so held Enter would delete upwards (**reasoned**).
- **Only row.** Heading, table and "No old batches." (each `tabindex="-1"`) held the focus, ignored two Enters, and Tab went to the adding field. The field turned both Enters into empty submissions.
- **A focused container:** Tab goes inside, and the browser's ring shows with and without the kit's stylesheet. If `tabindex` stays, a later click on its words focuses it, and in Chromium the next Tab restarts at its first button. Removed at `blur`, the click behaves as if it never was.
- **Back from a server, no script.** `#batch-4` leaves the focus on the body; Tab reaches row 4's link (Firefox: its Delete). With `tabindex="-1"` on the row, the row is focused and ringed. `autofocus` on row 4's Delete focuses it. With both fragment and `autofocus`, `autofocus` is ignored.

## What the author already does (tabularius, read)

In `src/inspect/app.js` the focus is never sent to the body or to a destructive control. One fact decides: **what still stands for the thing that was pressed.**

- A button takes its place: focus it (`presenceBox`, lines 1029–1035).
- Nothing does, but its region stays: `hold` the region (line 1035; `drawPane`, 1555–1561). `hold` adds `tabindex="-1"` and removes it at `blur` (74–78).
- The notice goes, but a lasting control does the same job: that control (`refresh`, 1881; also 750 and 1577).
- The press asked for more: the first of the new rows' links, not the next button (*more*, 947).

None follows a record's removal, so none met the held key.

## What surprised me

- In the kit's own grid, a held Enter empties the table.
- The name is cheaper than nowhere (5 presses against 8).

## What I could not settle

- What a screen reader says at any of these places. VoiceOver and NVDA would settle it.
- How soon a real keyboard repeats Enter, and whether people hold it. Playwright's repeats are not timed.
- Installed Safari's Tab settings.
- A held Enter across page loads with `autofocus` on a Delete.
