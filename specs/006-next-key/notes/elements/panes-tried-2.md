# Panes, tried: tree and properties

## The answer

The tree patch repairs all its cases in the three engines. The properties patch repairs its five, but one line of its proof is false: short names do move in a narrow pane, where the unit's column now takes room from the name. Forced colours also need the shared ring before the mark is finished.

## What I saw

All **observed** in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. The patched build is a fresh `cda1976` with `notOurs` and the tree, keys, properties and `page.js` parts of `panes-ready.patch`. It builds, type-checks and passes 108 tests. Probes: [tree](../../probes/tried-panes-tree.mjs), [properties](../../probes/tried-panes-properties.mjs), [widths](../../probes/tried-panes-names.mjs).

**Tree**

- Every case in the table fails as built and holds patched. The page scrolls 660 to 668 px today. A thousand rows put before three thousand took 280 to 360 ms.
- The controls hold. `dev/tree.html` is pixel for pixel the same. In Chromium no row name carries the chevron (five do today).
- Neighbours: the count still shows only on a closed row, and typing still skips the tag. `dev/count.html` differs only by a 2 px sliver on a card edge in Chromium.
- A composed Enter no longer chooses. Rows filtered to nothing, a tree inside a `label` and a shadow root behave.

**Properties**

- Words under the value, unmarked rows (off by 77 and 70 px today), both directions, *Take theirs* and *Keep mine*: hold.
- The long name runs 91 to 122 px past a 254 px pane today, with my two long names, and 0 patched. The plan's 185 depends on its name.
- With the document's two rules for names on their own line, the value is 107 px or more. Beside a unit and a reset it is 26 px.
- The `choice`, `field` and `callout` pages are pixel for pixel the same, forced colours included.

## What surprised me

**Short names move.** `overflow-wrap: anywhere` lets the name column shrink to one letter, and the unit's `auto` column takes what it gives up.

| Name column, px (Firefox) | 254 | 220 | 200 |
| --- | --- | --- | --- |
| As built | 87 | 70 | 60 |
| Patched | 87 | 53 | 36 |

At 200 px `font-size` and its neighbours break into three or four lines, against two today. In WebKit it starts at 254. The value stays 26 px throughout, so nothing is bought for it. `break-word` alone does not mend the long name. `overflow-wrap: break-word; max-inline-size: 16ch` leaves short names exactly as built at every width, with the long name 6 px over at 254. The scout measured no overflow with shorter names.

**Forced colours.** The patched mark is the platform's box inside a second ring that never goes away: the mark's `outline-style: solid`. In Chromium the outer ring changes colour on focus. In emulated Firefox a focused mark is identical to a resting one, as it is today. The shared forced-colours rule must cover the mark.

**The click guard reaches further than "a checkbox or a button".** A row whose words are a link or a `label` chose on click before, and now sends nothing. A `span role="button"` or `contenteditable` in a row still chooses.

**Small, and as designed.** Enter straight after a typed letter, then Space within half a second: the Space is swallowed. A slow typist ("quince", pause, " p") still chooses the jelly.

## What I had to guess

- `notOurs` is the text in [places](../../elements/places.md).
- The long names, the pane widths and the markup of the words, where the plan gives none.
- *Neighbour* means count and tag for the tree, and choice, field and callout for properties.

## What I could not settle

- A screen reader, a real input method, installed browsers, a real Windows theme.
- Which rule should replace `anywhere`: a ceiling in `ch`, or a least width for the unit's column that was not tried.
- Practical-pig's own script was not run.
