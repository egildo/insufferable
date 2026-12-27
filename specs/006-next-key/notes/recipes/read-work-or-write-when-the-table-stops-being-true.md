# When the table stops being true

## The answer

The sort mark goes false after an appended row, an edit or a hand move, and the next press turns the order over. A total goes under the wrong heading when a column under a spanning cell is hidden. A Move up that moves the neighbour is right by keyboard; three clicks of a still pointer leave the row one place from its start.

## What I saw

All **observed** in Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6. Probes: [mark, refusal, sorting, hidden column](../../probes/recipe-read-work-or-write-stale.mjs); [held column, Move up](../../probes/recipe-read-work-or-write-held.mjs).

**The mark**, after sorting by kilograms, ascending

| Then | Mark still true | Presses to ascending | If the page writes `none` |
| --- | --- | --- | --- |
| a row appended that belongs in the middle | no | 2 (first gives descending) | 1 |
| a `<data>` changed in that column | no | 2 | 1 |
| a row moved up by hand | no | 2 | 1 |
| a row removed (control) | yes | 0 | 1, for nothing |
| another column's cell changed | yes | 0 | 1, for nothing |

**A refused sort.** With `--sort` cancelled, the mark stays `none` and the rows stay.

**Sorting** (`lang="en"`)

- Right: equal values keep their order, both ways; bare `2 kg`, `9 kg`, `12 kg`.
- Wrong: bare `1.5 kg` comes before `1.25 kg`; `1,000`, `1,200` come before `900`; a bare `5 March 2026` is not placed by date among `<time>` cells.
- An empty cell is first ascending, last descending.
- Number fields do not move, yet the mark says ascending, then descending.
- A `<data value>` beside each field sorts. After the field changes from 2 to 50, it still sorts as 2.

**A hidden third column**, at 390 px, `tfoot` compared by cell edges

| Markup | Totals under their headings |
| --- | --- |
| spanning cell, `:nth-child(3)` | no: kilograms under Value, value under no heading |
| spanning cell, class on the cells | no, the same: the span still counts three |
| one cell per column, either selector | yes |

At 800 px all are right, and sorting past the hidden column is right.

**A held first column.** [The smallest CSS](../../probes/recipe-read-work-or-write-held.css) is three declarations on the row headers (sticky, start, ground) and two on the corner (start, `z-index: 1`), in a box with a height or without, and in `rtl`. Removing any of the corner's two or the ground fails.

**The box and the keyboard**

| | Bare | `tabindex="0" role="region" aria-labelledby` |
| --- | --- | --- |
| Chromium, Firefox | Tab reaches the box, arrows scroll it | the same, and the tree has a region named by the caption |
| WebKit | Tab and Option+Tab pass it by | focus and ring arrive; whether arrows scroll is unknown |

At 390 px (box 374 px) the long name wraps: the column takes 91 px, 24%, and the row is 95 px tall. With `white-space: nowrap` it takes 276 px, 74%. `rtl` wraps the same.

**Move up, three times on the fourth row of A to E**

| How | Order after each |
| --- | --- |
| keyboard | ABDCE, ADBCE, DABCE |
| mouse, unmoved, or emulated tap at one point | ABDCE, ABCDE, ABDCE |

Two small things gave the keyboard's result, mouse and tap. Neither is recommended.

- The page scrolls by as far as the button moved. It fails on a page too short to scroll.
- A click within 4 px of the last, with no pointer movement since, repeats the last row. The person cannot see that rule.

**The top row**, reached by keyboard

| Its Move up | Focus on arrival |
| --- | --- |
| `disabled` | lost to the page; Tab (Option+Tab in WebKit) goes on to the next row's button |
| left pressable | stays; a press changes nothing |
| `aria-disabled="true"` | stays; the tree says disabled; the page must refuse the press |

## What surprised me

- Under a spanning cell a class is no better: the span is the fault.
- A click in the bare box lets arrows scroll it (Chromium, Firefox), focus still on the page.

## What I could not settle

- **Unknown:** arrows in a focused box in Safari. Playwright's WebKit would not scroll even the page. Try Safari.
- **Unknown:** a real finger. It rarely lands within 4 px twice, and only emulated taps were run.
- **Unknown:** whether collapsed borders travel with the held cells; not measured.
- **Unknown:** screen readers, and sorting in other languages.
