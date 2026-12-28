# Wave 3, the handover

Eight tasks, built by three Sonnet agents in three copies, joined, attacked by four more, sifted by one, repaired by one and checked again by one, on 28 December 2026. Each builder has its own: [shell, splitter, toolbar, properties](./wave-3-panes-handover.md); [combobox, listbox](./wave-3-values-handover.md); [icon, progress, spinner, count, tag](./wave-3-marks-handover.md). This one is the join, and what the wave teaches.

## The join

**Laid by the integrator.** The shared lines of the documents and of the dev pages, the lines in `CHANGELOG.md`, a dated line in `decisions.md` under *The narrow shell* and *The combobox*, and the words that the wave made stale: the manual, two recipes, the elements' own index.

**Six small repairs before the checkers.** A splitter's `value` sizes the pane at once, whoever writes it. A search field emptied with its list shut counts nothing aloud. An element that is moved forgets the option that had gone. A drawing of the app's that takes the place of one of our five is held to the grid before anything is written. The tag's document says what gates it. The words above.

**Four later patches had moved.** Our edits to `manual.md` and one builder's import line in `combobox.ts` stood where `news.patch`, `records-chips.patch` and `shared-names.patch` look for their place; `shared-names-made.patch` fell with the last. They carry the new lines.

## What the checkers found

Seventeen findings; three were not taken up, fourteen were. One would have stopped the wave: a dock that scrolls has no least width, so two wide panes squeezed both docks to 12 px. The repairs are told in the three handovers.

**Six lines had no check that would miss them,** all in the combobox. Twenty-five lines were taken out one at a time to learn it. Five have a row now, and the sixth does no harm.

**The last check found the repairs sound,** but for one sentence on `Intl.NumberFormat`, now exact. It also saw that `element-values-lead.mjs` took only the first part it was given and passed over the rest in silence. It takes them all now.

## Left as it is

- **A toolbar's stop can rest on an unavailable button nobody has focused,** when another is available. Task 6.1 rules that the arrows and the stop reach what is unavailable, and its patch rewrites the sentence in `toolbar.md`.
- **`splitter.value` written before the script** is not heard. It was so before, and none of the apps we read does it.
- **A progress bar alone in a table column** has no width in Chromium and WebKit. It was so before. Give the bar a `min-inline-size` there.
- **A list still widens a phone's page in Safari's engine,** by the plan's choice; `dev/listbox.html` does so at 320 px.
- **In a property list 200 px wide,** a long read-only value beside no unit now leaves the next row's field 26 px, as a long field with a reset already did.
- **A select that carries a `<button>` of its own** shows the kit's button look inside the field. It was so before, and the kit offers no such select.
- **The older scouts' probes** of these elements describe the kit before the wave, and fail on it.

**A release is no longer held.** Safari cut a list's long chosen option between wave 2 and the list box; that is cured.

**For task 4.1:** the dashed rule for a refused control in forced colours is in no patch and is written by hand. `element-answers.mjs --ring` fails until it is there.

**Checked on the joined kit.** Build, types and 115 tests. With waves 4 to 8 applied on top, one patch is refused, as expected (8.1), and 117 tests pass. The probes of this wave and of the three before hold in three engines; `before-phase-3.mjs` holds whole only with the later waves in. Copies of the apps build, and their stylesheets differ only in what the wave changes. Every dev page was compared before and after, light and dark.

**Not tried.** A screen reader, installed browsers, a phone, a real contrast theme, a real input method, cut and paste in the combobox by the real keys, the apps opened in a browser, `pnpm figcraft` with the new descriptions.

## What the wave teaches

- **A new property can take away what an old one gave for nothing.** `overflow: auto` was added for the height of a dock and cost it its width. Ask of a new line what the browser did there by itself.
- **Take each new line out and look for red.** The probes were green and six lines were held by nothing.
- **Give a probe two names and see whether it runs two.** One that does less than it was asked says so, or it passes for a check.
