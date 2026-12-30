# Wave 7: handover

## 7.1 Names an element makes

**Received.** The kit at `7eef5d2`, clean, `shared-names.patch` and `shared-names-made.patch`.

**Done.** Both patches, with `git apply -C1`. Then by hand:

- The two blank lines left by each counter in `menu.ts`, `table.ts`, `tabs.ts`, `toolbar.ts` and `tree.ts` are one.
- `src/elements.ts`: a line of the head comment names `freeId`.
- `test/elements.test.ts`: one test of `freeId`.
- `calendar.md` says how the heading's `id` is made, and `combobox.md` that the list and each option have one. `tree.md` says nothing of how a row's `id` is made, so it is unchanged.
- `manual.md`: the example `quince-listbox` imports `freeId` and keeps no count.
- `CHANGELOG.md`, the status lines, and this note.

**Checked.** From the root of the kit.

- `pnpm build && pnpm typecheck && pnpm test`: pass, 118 tests.
- With the loop taken out of `freeId`, on a copy, the new test fails.
- A search of `src/`: the one count kept for a name is in `freeId`, and no module looks for a free name by itself.
- `element-shared-lead.mjs names --built` and `before-phase-3.mjs names`: every line holds, in Chromium, Firefox and WebKit.
- Wave 8 replayed on a copy of the finished tree: `shared-standard.patch` is refused in `dev/index.html` and `toast.md` only, and the copy builds, type-checks and passes 119 tests.

**Repaired, after three readers.**

- What the first patch broke: the calendar, menu, table and toolbar threw when they woke after they had been taken out of the document, where the root has no `getElementById`. `freeId` now asks the root only if it can, and its test has such an element.
- The changelog claimed that any saved piece works beside a new one. It now says which does, and what an app gives an `id` of its own. `manual.md` says the same, under `data-*`. Two more readers then did what the two texts said, and the texts were corrected: a calendar's heading and a combobox's options keep no `id` that an app writes, made-up names can change from load to load but do not always, not every element makes one, and an `id` of the app's own must be in the markup.
- A stale script: `recipe-place-answer-or-view-address.mjs` expected a made-up `id`. It names the tab by its words.

**Checked after the repairs.**

- `pnpm build && pnpm typecheck && pnpm test`: pass, 118 tests. `git diff --check`: clean.
- The new line of the test fails without the mend.
- A reader's script that moves an element before it wakes, on a copy, in Chromium, Firefox and WebKit: the calendar (with and without `id`), menu, table, toolbar and tree no longer throw. Tabs and combobox still do.
- `element-shared-lead.mjs names --built` and `before-phase-3.mjs names`: every line holds, in the three.
- `recipe-place-answer-or-view-address.mjs`: holds in the three, on this kit and on the copy from before the wave.
- The other scripts that name a made-up `id`, on both: none holds before the wave and fails after it. `recipe-put-me-back-lead`, `recipe-what-else-after`, `recipe-what-else-button-in-a-row`, `recipe-what-else-break-2`, `recipe-what-else-lead`, `element-commands-and-ids`, `element-menu` and `telling-other-conditions` fail on both, and are left as they are.
- A reader ran the manual's example in the three engines, twice on a page.

**Guessed.** Nothing.

**Left.**

- A copy of an element that is already awake still names the first one's parts. Declined in the plan.
- A combobox saved awake and restored never offers anything: the saved field has lost its `list` attribute and the old list stays beside the new one. The same before the wave.
- Saved markup put back by script beside an awake element with the same number leaves one of the two dead, or a tree's row read out with the other's words. An element woken outside the page, and then put in, may share a name too. The same before the wave, and the plan declines to mend a copy. An `id` of the app's own, in the markup before the element wakes, cures all six elements, in the three engines. One written on a tabs, a toolbar or a table that is awake leaves its buttons' `commandfor` at the old name, and the saved copy answers no press even alone.
- Tabs and combobox still throw when they wake outside the document, from calls of their own. The same before the wave.
- In Firefox and WebKit an opening button drawn again while its menu is open leaves the menu without a name until it opens again. The same before the wave.
- Not tried: the families' own probes for tabs, tree and menu, beyond those named above, and a screen reader.

## 7.2 The contrast tables

**Received.** `theme-words.patch`.

**Done.** The patch, in `button.md`, `listbox.md`, `menu.md` and `segmented.md`. Then by hand, what a reader found:

- `button.md`: the three busy arcs that owe 3 are "gated, at 4.5".
- `progress.md`: the progress bar is 6.0 and 5.0 against its track, not 4.0 and 3.5.
- `chips.md` and `chips.tokens.json`: on the strong line's grey the ring would fall to 2.20:1 and 1.73:1, not 1.47:1 and 1.20:1.
- `manual.md`: the wash is 1.06:1 against the page in light and 1.26:1 in dark, not 1.16:1. `link.css`'s 1.93:1 is true.

**Checked.**

- `pnpm build`, which measures the pairs: passes.
- `theme-pairs.mjs`: holds in light and in dark, in Chromium.
- A reader computed all 100 rows of the contrast tables and the ratios in prose. After the repairs the rows were computed again, and every figure and gate word is true.

**Guessed.** Nothing.

**Left.** Nothing known. `decisions.md`, the archive, keeps its figures.

## Beside the wave: the splitter that woke an app for ever

**Found.** By running Tabularius on a copy with the kit at `7eef5d2`. Its inspector froze as it loaded, in Chromium, Firefox and WebKit, at 1400 and at 390 pixels.

**Why.** Since wave 3 the splitter's `value` sizes the pane at once, and so writes the splitter's `hidden` each time, even when it is there already. The platform reports such a write as a change. Tabularius watches `hidden` inside the shell and gives every splitter its value back in reply, so the two never rested.

**Done.** `splitter.ts` writes `hidden` only when it differs, as `toolbar.ts` does. `element-panes-lead.mjs splitter` has a check with an app that watches and replies.

**Checked.** On copies: the check fails without the mend and holds with it, and Tabularius loads, in the three engines; its tree pane still closes with its splitter and comes back at its width.

A reader then compared the splitter with the one from before the mend, in the three engines: hidden by the app, by the dock's button and by the narrow shell, as a popover from the start, with `aria-controls` changed, removed or pointing at a later pane, right to left, and with no shell. It is hidden exactly when it was. `element-panes-lead.mjs` holds whole, 245 lines, and so do the overlays, the places, the names and `before-phase-3.mjs`. Wave 8 replays as before.

**Left.** Three writes of the same kind, which wake for ever only an app that watches one attribute and replies by writing another of the same element. Each was seen in the three engines, and rested on a copy with the mend named here, which no other check has tried.

- `icon.ts` writes `role` and `aria-hidden` again when they are the same: an app that watches `aria-hidden` and replies with the icon's `name`. The same at 0.5.5. Write each only when it differs.
- `calendar.ts` writes every day's `tabindex` again as the focus comes in: an app that watches `tabindex` and replies with the calendar's `value`, the focus inside. New since 0.5.5. Write it only when it differs.
- `combobox.ts` draws its open list again, with new `id`s, when a choice is written back unchanged: an app that watches `aria-activedescendant` and replies so. New since 0.5.5. Return early when the choices are the same.
