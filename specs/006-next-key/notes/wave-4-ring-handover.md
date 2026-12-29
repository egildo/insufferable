# Wave 4: `hidden`, the ring in forced colours, and the calendar

Built on `d68c6de`, on the branch `wave-4-ring`. The case before is a copy of `d68c6de`, built. The engines are Playwright's Chromium 153, Firefox 155 and WebKit 26.6. Forced colours are emulated, in the first two only. No screen reader, installed browser or real Windows theme was used.

## 4.1 `hidden`, and the ring in forced colours

**Received.** `shared-last.patch`, without `manual.md` and `specs.md`, and the dashed rule of "A refused control in that mode", which is in no patch.

**Done.** `src/last.css` in a fourth layer, `ins.last`. The first forced rule lost `:user-invalid` and `[aria-invalid='true']`, and the dashed rule follows it. The file's opening words and its comment were made true. One more line in `test/build.test.ts`.

**Checked.**

- `pnpm build && pnpm typecheck && pnpm test`: 116 pass. The new test fails with the dashed rule taken out, with the `hidden` rule taken out, and on the built kit before.
- `element-shared-lead.mjs hidden ring --built`: nothing of the 37 shows, in three engines; no control of 256 (Chromium) and 260 (Firefox) changes fewer than 60 pixels on focus. One line fails, "outlined with nobody on it: choice: input": it is the two radio buttons of a refused group, dashed by design, and the probe's filter does not know the group. Before, 70 and more controls change nothing and 27 kinds stay on the page.
- A script of my own, three engines: each kind of element on the pages goes with `hidden` and comes back with the same `display`; the tabs' panels, the toolbar's and the shell's panes, the shell narrowed and widened, a table's row, a tree's node, a toolbar's button, a menu's item and a closed menu; `until-found` in either case keeps its box; an app's unlayered `display` wins. It left out `.row`, `.stack` and `.specimen`, which are unlayered layout classes of our pages and so outrank `hidden`. Before, the kinds fail. WebKit reports `flex` for `inline-flex` on one `select` after a toggle, with the same box.
- Marks in forced colours, marked against unmarked, at rest and focused, before and after: toggle on, busy button, unavailable button, chosen row, property's mark, current link, current crumb, chosen segment, chosen option of a list, selected tree row, progress ring. None is lost. The current page number and the selected tab are told in neither (4.6 and 5.1). A focused tree row that is selected looks like one that is not, before and after.
- `element-answers.mjs --built --ring`, `element-marks.mjs --built`, `element-panes-lead.mjs properties`, `element-overlays-lead.mjs --built toolbar tooltip`, `element-waiting-lead.mjs` with `KIT`: all hold. `element-values-lead.mjs combobox slider calendar --built`: all hold but one line of the calendar in one run, 25 pixels in ordinary colours in Chromium; 0 in four runs after it, and 0 between the old strokes and the new.
- `element-records-table.mjs membership grid`: the same sorting lines fail before and after.
- `element-forced-colours.mjs` describes the kit before the rule and fails on both.
- `node scripts/cli.mjs build` in a copy of the pig: the sheet declares and holds `ins.last`. `dev/shadow.html?fallback`: no line fails in Chromium and Firefox; in a shadow root `hidden` hides and a button has no outline at rest, neither of which held before. In WebKit the page stops at the CSS module import, before and after.

**Guessed.** The words of the two comments. The test's new line looks for the selector's end and `outline-style: dashed`.

**Left.** `manual.md` and `specs.md`, for the join. The `[hidden]` lines of `button.css`, `menu.css` and `shell.css` have no more work. A busy button's bare words show under its ring in Firefox while it has the focus, as the plan says; `button.md` names Chrome alone.

**Repaired, after the join.** The rule that clears the outlines at rest matched every element, so it took the ring that an app's component draws on its `:host`, and a control with the focus lit whatever held it. It now names the controls, and only a segmented control answers for the focus inside it. A test holds the names against the sheets.

## 4.7 Calendar

**Received.** `values.patch`, the calendar's files.

**Done.** The patch, as it is.

**Checked.**

- `element-values-lead.mjs calendar --built`: the two rows, the other keys and the marks hold. Before, Enter and Space twice choose 27 December, the walk out and back lands on the 12th, and in forced colours the chosen day and today are not told in Chromium.
- `recipe-the-day-month.mjs`: exit 0.
- `dev/calendar.html`, three engines: a day pressed writes the field, the field written moves the month, the field emptied clears the mark; a second Enter on a month button chooses nothing.
- `element-calendar.mjs` applies the scout's old patch, which no longer applies: it describes the kit before.

**Guessed.** Nothing.

**Left.** A line in `CHANGELOG.md`, and the sentence in `specs.md` that the ruling on the date field asks for. The document's example was not run by itself after its sentence about `reset`; the same script on `dev/calendar.html` was.
