# Marks tried: divider and avatar

## The answer

Both plans can be built as written: each repairs its failing case, its controls hold, and the patch hunks apply cleanly to a copy where the build and all 108 tests pass. Two things are missing from them: a bare `hr` in a row stops working as a spacer, and `dev/index.html` keeps an avatar group that names its three people twice.

## What I saw

Probe: [`tried-marks-1.mjs`](../../probes/tried-marks-1.mjs). It applies the two `git apply` commands to a fresh copy, builds it, and serves the built sheet and pages in place of the shipped ones. "All three" is Chromium 153, Firefox 155 and WebKit 26.6 under Playwright.

**Divider**, all **observed**, all three:

- The case as written (the grid), and a column with a gap: length 0 today, 400 of 400 px after.
- Controls: block flow stays 400. The upright rule quoted in the new `divider.md` stays 1 by 24 px.
- Neighbour, the menu: 11 px of room and a whole line, before and after.
- `dev/demo.html`: the pantry line is 610 px before and after, with the page's own `hr` rule removed. With today's sheet and the new page it is 0, so the removal does depend on the new rule.
- `dev/divider.html`: the new column does show the fault (0 px) before the rule is written, and is whole after.
- The plan's own probe with `--built`, run inside the copy, holds every divider and avatar line. Its count lines fail there, as they should, because count was not applied.
- In a `select` with `size`, two `hr` in a row now take the room of one in Chromium and Firefox. WebKit is unchanged.

**Avatar**:

- **observed** (all three, Playwright's reading of the page): the button is named "Paola Esempio Paola Esempio" today, "Paola Esempio" with `aria-hidden` or `alt=""`. In the shipped group the last item is empty; in the planned one every item has a name. The manual's markup without script reads "PE" and "GR" today, and no letters after.
- **observed** (Chromium's own tree) agrees on each of these.
- Neighbour, the manual's listbox option: named "Paola Esempio Owner" before and after (all three).
- **observed** (all three): screenshots of old and new markup are identical.
- `aria-label=""` is found nowhere in `manual.md`, `dev` or `src` of the patched copy.

## What surprised me

- **A bare `hr` in a row was a spacer.** In a 400 px flex row, or a toolbar stretched to 400 px, the button after it starts at 363 px today, pushed to the far end by the auto margins. After the change it starts at 37 px (47 in the toolbar). **observed**, all three. The plan's "Who pays" and the new `divider.md` speak only of a short line moving. I did not search the author's apps for an `hr` used this way. Smallest repair: one sentence in "Who pays" and in the `CHANGELOG.md` line.
- **`dev/index.html`, the Avatar section,** has `aria-label="Editors: Paola Esempio, Giulio Rossi and Anna Verdi"` over three items with those names. The patch does not touch it, though the new `avatar.md` says the label says what the group is. **read**. Repair: `aria-label="Editors"`, added to the avatar's edits.

## What I had to guess

- "A column with a gap" has no markup in the case; I used a flex column with an 8 px gap.
- `dependencies.md` gives the avatar no neighbour ("alone"). I took the manual's listbox option, which holds one.
- The `CHANGELOG.md` line is "by hand" and has no wording; I did not write it.
- For the avatar's "three engines" only Chromium exposes its own tree; for Firefox and WebKit the names are Playwright's computation.

## What I could not settle

A screen reader, installed browsers, and whether any app relies on the spacer.
