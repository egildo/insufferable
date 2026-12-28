# Wave 3, values: 3.4 Combobox and 3.5 Listbox

Built on `3e5dec1`, on branch `wave-3-values`. The browsers are Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

## 3.4 Combobox

**Received.** `values.patch` (combobox, `keys.ts` and its test), `values-escape.patch`, `values-reached.patch`. All applied cleanly. `dev/index.html` was left for the join.

**Done.** The three patches, and one edit by hand. The patch's own three lines for keys that are not ours now use `notOurs`. It is given `altKey` as false for Up and Down, which the pattern names with Alt, and Shift with an arrow is still returned to the field. So Alt with Enter, Escape or Tab is now left alone too, where the patch took it. One sentence of `combobox.md` says so.

**Checked.**
- `node --test test/keys.test.ts`, the new tests on the old `keys.ts`: the Enter case failed, 25 others held. The new Escape test holds on the old code too, so Escape is proven by the probe below.
- `before-phase-3.mjs combobox`: 57 rows hold. On the base 48 fail.
- `element-values-lead.mjs combobox --built`: all hold in the three engines, and in forced colours in two. On a copy of the base it fails 12 rows in each engine and both forced-colours rows.
- `answers-suggestions-in-time.mjs`, `recipe-one-you-never-stocked-strict.mjs`, `recipe-which-of-these-trial.mjs`, `recipe-one-and-a-half-trial.mjs`: exit 0. The page errors printed by the last come from its own control.
- `recipe-one-you-never-stocked-printed.mjs`: it describes the kit as it was and now fails, 16 rows, every one a `control, ...` row. On the base it holds all 212. Its owner removes the controls.
- A probe of my own, not kept: Alt+Down opens and Alt+Up closes; Alt+Enter, Alt+Escape, Control+Down and Shift+Up are left to the page. With the Alt exception cut from `dist/`, Alt+Down no longer opens. And back again: a `readonly` field made free, the element moved away and back, the datalist taken away and put back, and the Enter after a reached option has gone all behave.

**Guessed.** The commits name Claude Sonnet 5.6, which did the work, not the model the task text named.

**Left.** The join: the `dev/index.html` hunk and the line in `CHANGELOG.md`. Seen and not repaired:
- In a `type="search"` field, the second Escape in Chromium and Firefox empties the field. The status line announced the count with the list shut; repaired at the join.
- A datalist outside the element is not followed when another takes its place. `combobox.md` says so since the join.
- An element moved after a reached option had gone swallowed the first Enter in Firefox and WebKit, and `dev/combobox.html` showed `results="{n} results"`. Both repaired at the join.

## 3.5 Listbox

**Received.** The listbox hunks of `values.patch`. They applied cleanly.

**Done.** The patch, nothing by hand.

**Checked.**
- `element-values-lead.mjs listbox --built`: all hold. On a copy of the base it fails in Firefox (the page wider at 320 and 390, the list out of its label) and in WebKit (the page not wider, which is the cut).
- `sweep-listbox.mjs`: exit 0 on the base and on the build alike, since it lays its own rules over `dist/`. It shows the fault and the cure, not which of the two is built.
- A check of my own on each build's stylesheet alone, a long chosen option at 320 px, in a list of one and of several: on the base WebKit shows 302 px of about 520 and cannot reach the end; on the build the list is 564 px wide and the option is whole. Chromium and Firefox hold on both. A closed `select` keeps `min-inline-size: 0`, and `size` set to 1 and back gives `0px` and then `auto`.

**Guessed.** Nothing.

**Left.** The line in `CHANGELOG.md`. A list with a long option widens the page in WebKit again, as the plan chose. `CHANGELOG.md` and `field.md` say the exception since the join. **Not tried:** a click in WebKit on a list of several, a real phone, `pnpm figcraft --dry-run`, a real input method, a real contrast theme.

**Repaired.** After the checkers. Each row is in `element-values-lead.mjs combobox --built` unless said otherwise, and each was seen to fail with its line or clause taken out, in a copy.

- In a `type="search"` field with the list shut, deleting all the words opened nothing. The early return now spares a deletion. Without the clause the row with the list shut fails.
- A field made `readonly` while its list was open ignored Escape. Without the clause that row fails.
- Alt with Up on a shut list reached the last option. It now reaches nothing, as Alt with Down. Without the branch the Alt+Up row and the test in `keys.test.ts` fail.
- Rows added for lines that no check missed: `#gone = false` in `#onInput` and for the arrows, `input.readOnly`, `&& !vertical`, `&& !this.#isOpen`. All fail without their line. The two Backspace rows pass without `&& !this.#isOpen`, since a deletion now goes on anyway: a third row, a script that empties the field and says `input`, holds that one.
- A closed `select` with a long word that cannot break widened the page in Chromium and WebKit: 495 px and 489 at 320, and in a `1fr 1fr` grid at 1280. `overflow: clip` on a closed select. Without it both rows of `element-answers.mjs --built field` fail. Tried in a probe of its own: the height is the same, the picker opens, the ring is whole, and disabled, refused, in a segmented row, a pagination, a toolbar, a property row and as a list it looks the same, but for one pixel in Chromium's property row and five in Firefox.
- With `filter="none"` and no `empty` words, a list emptied as the person types is shut in Chromium and WebKit, and filling it does not open it. `combobox.md` and `CHANGELOG.md` say so. One emptied while open with no key pressed does come back.
- Only Chromium wraps a chosen or focused option in a list. In Firefox the wheel moves the list 12 px and the end stays cut, on `3e5dec1` too. `listbox.md`, `CHANGELOG.md` and the plan say so.
