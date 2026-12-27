# Handed over: records

What the Opus lead of this family left on 27 December, when Sonnet agents took over. Taken from the log of the run, not written from memory.

## What was received

- **The plan**, [`records.md`](../../elements/records.md), by an Opus lead, finished at 12:03.
- **Scouts** (Sonnet) reported on card, chips, empty, table-grid, table-headings, table-membership, table-sort.
- **Patches:** [`records-card.patch`](../../elements/records-card.patch), [`records-chips.patch`](../../elements/records-chips.patch), [`records-empty.patch`](../../elements/records-empty.patch), [`records-table-grid.patch`](../../elements/records-table-grid.patch), [`records-table-headings.patch`](../../elements/records-table-headings.patch), [`records-table-membership.patch`](../../elements/records-table-membership.patch), [`records-table-sorting.patch`](../../elements/records-table-sorting.patch).
- **Trial 1** (Sonnet): finished, [note](./records-tried-1.md).
- **Trial 2** (Sonnet): finished, [note](./records-tried-2.md).
- **A correction begun:** an Opus lead was correcting the plan from the trials, and was stopped at 13:28. The plan and its patches may already hold part of that, and may disagree with each other or with the table below.

The lead's own summary:

> The account is in /Volumes/dev/Codeberg/insufferable/specs/006-next-key/elements/records.md. The edits, documents and pages included, are written out in seven patches beside it, named records-*.patch; four of them are the table's. Sketches for table, chips and empty are in sketches/. Card changes only its document and page, so it has no sketch.
> 
> **Checked:** on a private copy of cda1976 with all seven patches, the build and the 108 tests passed. So did both probes, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Each patch also passed the tests alone. On the shipped kit the table probe fails when asked about membership, and the pages probe fails for all seven names.
> 
> **Where I depart from the scouts and the map:**
> - **Chips:** I rejected the scout's one declaration, `overflow-wrap: anywhere`. Beside a long text it sets "Quince" one letter to a line. Two small rules hold long values and leave short ones whole, but a long value must stand in a `code` or a `span`.
> - **Table grid:** I replaced both observer candidates with one that works only when the Tab stop no longer shows. It raised no error in WebKit.
> - **Sorting:** a sortable table inside another table's cell lost its headings to the outer one. That repair was not in the map, and it is included. I kept `aria-sort="none"` and `keyOf`, and explained both in the document.
> - **Card:** I declined `li.card`, which the map would allow.
> 
> **Not tried:** installed browsers, screen readers and touch.
> 
> **A fault of mine:** at 10:56 to 11:00 I deleted and remade a scratch folder named `kit` that the waiting lead was also using. notes/elements/a-shared-copy.md records it. My final checks come from a new private copy.

| Element | Disposition | The change, or the reason | Waits on |
| --- | --- | --- | --- |
| table: which box selects the row | change | The row's box is the enabled checkbox in the first cell of a row that is not hidden, the header's box is the one in the header's first cell, and the count is made again after reset and pageshow. | Takes the map's recommended answer to what Select all takes; if the author wants hidden rows taken, only the two :not([hidden]) go |
| table: sorting | change | The element writes type="button" where there is none and wires only its own headings. The document says to keep aria-sort="none", to put a data round a name that has a date under it, and that the app clears a mark that is no longer true. | One owner for the type line shared with tabs and toolbar |
| table: the grid | change | It takes the focused cell as its own at each sync, asks the document whether the focus fell, and watches its own size, working only when the stop no longer shows. | nothing |
| table: the grid's seven built choices | waiting | They were built on 26 December and the author has not ruled. I recommend confirming all seven as built. | The author's ruling on: a cell of several controls, an unavailable control, a chosen row, the header as first row, the role by script, bringing back a lost focus, aria-readonly |
| table: headings | change | The header's rule becomes th:not(:where([scope=row])), with no new token, and the three marks gain an empty spoken text after the plain line. | The author's look at the sketch |
| card | change | The document gains the choice of element and one example whose title is the link and whose button is named by it; the page follows. No stylesheet change; li.card and details.card are declined. | nothing |
| empty | change | Two selectors reach h6, and the document gains the four nothings, a link as the action, how the box is announced and where the focus goes. | nothing |
| chips | change | min-inline-size: 0 on the chip and on a code or span in it, with overflow-wrap: break-word there; a typed example with the app's handler; the unsupported sentence on the announced count goes; the manual's tag input is corrected. | The combobox's plan leaves the manual's tag input line to this patch |

Left for the author:

- Should a row's own name look like the cells beside it? I recommend yes. The price is that a list of keys or properties loses its quiet labels, because its markup is the same as a table of records. The sketch shows both.
- Should Select all take only the first-cell box of each row that is not hidden? I recommend yes. A page whose choosing box is not in the first cell then has a header box that does nothing; none was found in the tools searched.
- Will you confirm the grid's seven choices as built? The one to reopen first is Enter to go into a cell of several controls: ARIA says authors should offer a way in. It costs some twenty lines, and Tab then no longer goes from field to field.
- Do you want a cell with aria-disabled to be reached and the app to refuse the press? That is what the grid does now, and it matches the map's recommended answer for toolbars.
- Do you want one quiet grey line for empty places in panes? Five of your tools each draw their own. I would leave it a plain paragraph, or make it a small shared class, but not a smaller empty box.
- An hour with VoiceOver would settle three things here: whether chips are counted with and without role="list", whether a chosen row in a grid needs aria-selected, and whether aria-sort="none" is read out at every heading.

Handed to other families:

- overflow-wrap: anywhere squeezes a short word beside a long text, one letter to a line in a narrow row (probes/element-records-chips.mjs). empty.css and breadcrumb.css use it, and the plan for choices in elements/answers.md adds it. Those should be tried beside a long text; I did not run them.
- type="button" where an element writes a command: the same line is wanted in tabs.ts, toolbar.ts and table.ts. If one worker takes all three, drop that hunk from records-table-sorting.patch.
- An empty spoken text for icon glyphs: the table's three marks take it after a plain content line, so older browsers keep the mark. The breadcrumb's chevron has no plain line, so an older browser would drop it. The oldest supported browser, still unruled, decides whether the plain line is needed.
- A generated commandfor can be taken over by an outer element of the same kind. It is repaired for the table; the tabs and the toolbar have the same aim function and were not checked for nesting.
- WebKit's current source makes a list without bullets a plain group unless it stands in a nav or has role="list". This may touch cards in a list, avatars and any other bulletless list outside a nav.
- dev/demo.html and examples/app/index.html are also edited by the field's plan in elements/answers.md, on other lines; I did not apply the two patches together. manual.md is edited by the plans for chips, avatar and choices.
- specs/006-next-key/map/working.md is wrong that the author's tools have only plain tables: tabularius wraps its tables in insufferable-table. I did not edit it.
- recipes/read-work-or-write.md suggests that only the app can know when the sort mark is false. The element could check, for about 25 lines, but with named wrong and silent cases; I declined it. In recipes/all-of-these.md the paragraph 'Not yet, though' goes once the membership part ships.
- The recipe for choosing rows disables the header's box when no row shows; the element will leave it clear and enabled. The two differ on purpose, and an app may still write disabled.

## What was done with it

A Sonnet agent, after the two trials. The correction begun at 13:28 had reached the patches and the probes but not the plan. Proof: [`tried-records.mjs`](../../probes/tried-records.mjs).

- **table, which box selects the row:** kept as received. The plan now says that the inner Select all ticked every outer row, and that Reset leaves only a partly ticked header stale.
- **table, sorting:** kept as received.
- **table, the grid:** corrected, the plan's words only: the last column and Shift+Tab, a column hidden without a change of size, the second `const active`. The patch was already right.
- **table, the seven built choices:** left open, the author's ruling.
- **table, headings:** kept as received.
- **card:** corrected, the plan's words only: bullets and `role="list"` for a counted list.
- **empty:** corrected, the plan's words only: the heading needs `tabindex="-1"`.
- **chips:** corrected. The patch as left failed two of the kit's 108 tests: `.card` in `chips.css` read as a variant of chips, and a `12rem` in the document with no token. The card rule moved to `card.css` and the figure went. The last chip on `card.html` now hands the focus to the rule's name; a sentence on `chips.html` no longer claims every list does. The chips' probe's override was raised to beat the rule in its new place. The plan was rewritten from "Before and after" down.

## The last sweep, 27 December 2026

- No change to the plan. The held Enter in a grid is in [the gaps](../../elements/README.md#gaps-and-their-owners), with a sentence owed to `table.md`.
