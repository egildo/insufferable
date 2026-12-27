# Whose value: one row, four states

## The answer

Yes. One ordinary row carries all four states through a round trip, and the form keeps them apart with no script. The kit's row lacks a place for the source, a stand-in for an undeclared colour, and the habit of showing the value in force when the mark is cleared.

[Specimen](../../recipes/whose-value.html), [probe](../../probes/recipe-whose-value-row.mjs).

## What I saw

Playwright's Chromium 153, Firefox 155 and WebKit 26.6 unless named.

| What | Result | Evidence |
| --- | --- | --- |
| Round trip, four rows | Holds, "declared, the same as inherited" included | observed |
| Control: `dev/properties.html`, mark cleared | Typed `400` stays: fails, as it must | observed |
| Form, no script | Empty is `declare=alt&alt=`, absent is `alt=`. Unmarked values are sent too (`font-weight=700`, `color=#000000`), so the server must read `declare` first | observed |
| Row loaded inherited | Clear the mark and *reset* end alike | observed |
| Row loaded written here | They differ: clear gives 9 pt unmarked, *reset* gives 11 pt marked | observed |
| Declared as inherited, saved, then cleared | *Reset* is offered. "Disabled while inherited" (`dev/properties.html`) would withhold it; `properties.md`'s reading survives if "value" includes the mark | observed, reasoned |
| Keys on the closed `select` | Arrow opens the list, nothing changes. Typing `4` sets 400 and ticks: one stray key declares | observed |
| `alt`: type a letter, delete it | `alt=""`, "decorative", which nobody meant | observed |
| Emptied `font-size` | Row says so; `required` refuses Save | observed |
| Tick `color` by Space | Focus stays on the mark; the input takes the words' place. Next stop is the input; in WebKit (Option-Tab) it is *reset* | observed |
| *Reset*, Go on, No | A button that disables itself drops focus to `body`; the page moves it to the value, and after Go on or No to `amount` | observed |
| Script off | Colour input appears (CSS only), *Load again* is the native reset, resets stay disabled. Source words go stale; the document box is empty | observed |

**Source words**, measured in all three:

| Placement | At 280 to 480 px, also right to left |
| --- | --- |
| `small` last child, no CSS | Lands in the mark's column, widens the names (24 to 83 px at 320). Long source at 280 overflows by 18 px |
| `small` where the unit stands | Value shrinks (144 to 26 px at 320). Long source at 280 overflows by 16 px |
| `title` | Nothing to see |
| `small` last child, `grid-column: 3 / -1` | Under the value; wraps; no overflow |

**Description.** The colour mark carries it too, since the input may be hidden. In Chromium (DevTools protocol) each value carries its source, and two ids in `aria-describedby` read one after the other. Firefox and WebKit: not read. The script of `dev/properties.html` looks the whole attribute up as one id, so with two ids *Take theirs* does nothing (all three).

## The page's own CSS, each line something the kit lacks

1. `div.property > small { grid-column: 3 / -1 }`: a line for the source.
2. `div.property > .stands { grid-column: 3 / -2 }`: words in the value's place. They break the kit's `label + input` selector, so the colour input takes one column.
3. `div.property > label:first-child { grid-column: 2 }`: a row with no mark.
4. Two `:has()` selectors showing the words or the colour input, by the mark.

Also lacking: any look for `readonly` (the held field looks editable; observed in Chromium).

## What surprised me

- `Enter` in any one-line field presses Save.
- `amount` typed but not committed with `Enter` stays on show while the document and Save keep the old figure. So `Enter` alone is a poor commit.
- At 280 px the `font-size` input is 26 to 38 px wide, too narrow to trust with a figure.
- Fault outside my files: `dev/page.js` line 87 throws `getRootNode().getElementById is not a function` after *Take theirs*.

## What I could not settle

- Whether touching should tick. A keystroke does declare; the price of the alternative is a typed value that is silently not written.
- What screen readers say.
- Installed browsers, their arrow keys above all.
- Copy failed in headless Chromium only, probably a permission.
