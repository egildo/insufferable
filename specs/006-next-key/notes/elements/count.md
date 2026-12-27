# count

## The answer

The count stands on the right side of its name, except in a tab, a pill tab, a legend or a pane's heading that holds a name from the other writing direction. There it is drawn on the wrong side, and `unicode-bidi: isolate` on the count alone mends it with no markup from the writer. The name a person gets is "Messages 3", provided the writer leaves a space in those same four hosts; nothing moves but the control's own end and what follows it.

## What I saw

**Observed** unless marked: [probe](../../probes/element-count.mjs), Playwright's Chromium 153, Firefox 155, WebKit 26.6, alike in all three.

### Direction

"Inline" hosts are tab, pill tab, legend and pane heading, where name and count share a line of text. "Boxed" hosts are button, summary, checkbox label, choices row, segmented label and tree row (its name in a `span` or bare). The box as the cause is **reasoned**. The table is for a name from the other direction; a name in the page's own is always right.

| Name ends in | Repair | Boxed: count / name | Inline: count / name |
| --- | --- | --- | --- |
| nothing, or "(B)" | none | right / right | **wrong** / right |
| nothing, or "(B)" | `bdi`, CSS, or both | right / right | right / right |
| full stop | none | right / **wrong** | **wrong** / right |
| full stop | CSS on the count | right / **wrong** | right / **wrong** |
| full stop | `bdi`, or both | right / right | right / right |

- A full stop is misdrawn with no count at all. Only `bdi` mends that.
- With Arabic-Indic figures, a Latin name in a right-to-left page is already right. An Arabic name in a left-to-right page is still wrong inline; the CSS rule mends it.

### The name

Chromium's own tree; for the others, Playwright's computation, which agreed.

- With a space in the source, every host gives "Messages 3". A choices row gives "Messages d 3": the description comes between.
- Without it, tab, pill, legend and heading give "Messages3". The boxed hosts still give "Messages 3".
- Icon button with `aria-label="Messages"`: the count is **not** in the name. Without the label the name is "3" and the button is not square.
- The 34 px square holds one digit. "1,284" spills 4 px on each side.

### Zero, one, many, none

- Zero is drawn and named everywhere. Nothing treats it as nothing.
- An empty `<data value="">` adds 8 px at the end of a button, summary, label or segment, and 5 px in a tree row. It adds nothing in tab, pill, legend, choices or heading. The name does not shift.
- "3 unread" is named "Messages 3 unread" and costs 43 to 53 px more than a bare figure.

### It changes

- 3 to 4 moves nothing. 9 to 10 widens the control by 7.4 px and pushes what follows; what precedes stays.
- Focus stays, on the tab or elsewhere. The tab's name and its panel's name both become "Inbox 4".
- No live region surrounds the count.
- **Reasoned:** a bare count serves someone who comes to look; a sentence in `role="status"` serves a change that reports a result or a wait, as in [status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) (**read**).

### Narrow, 320 px

- The count is never cut or wrapped alone. It is pushed out with its unbroken name.
- The long German button is 394 px, and 353 px without its count. The tab scrolls inside its strip and focus brings it into view. A choices row ran 4 px over, or 136 px with one very long word.
- `dev/count.html` scrolls to 373 px because of its long-text section, not the table of states: without that section it is 320. Without any count it is still 332.

### Reach

| Where a person sees it | What differs from a count in a button | The app's own rule |
| --- | --- | --- |
| practical-pig, pane heading, `app/pick.html` 253 and 271 | heading's weight, no tabular figures | none |
| tabularius, `span` in a button, `src/inspect/page.html` 34 | button's weight, no tabular figures | none |
| giufa, beside an `h2`, `src/viewer/score.ts` 61 | no tabular figures | colour, `page.css` 195 |

No app has a link with a count.

## What surprised me

- The CSS rule alone mends every misplaced count and moves none. With a full stop in an inline host, though, the stop then jumps as it already does in a button.
- A pane's heading is not in `count.css`'s selector, so a repair written there would not reach it.
- practical-pig's `data` elements have no `value`, which [HTML requires](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-data-element) (**read**).

## What I could not settle

- What a screen reader says of a focused button whose name changes (**unknown**), or of the icon button.
- Whether `data:empty { display: none }` is the right answer to the gap: not tried.
- Installed browsers, and Arabic-Indic figures with `bdi`: not tried.
