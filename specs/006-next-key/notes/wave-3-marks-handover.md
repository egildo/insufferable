# Wave 3, the marks: icon, progress and spinner, count, tag

28 December 2026. Tasks 3.3, 3.6, 3.7 and 3.8 of [the order of work](../tasks.md), one commit each, on `3e5dec1`. "Base" below is a built copy of that commit. "All three" is Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. The edits under "At the join" are not made. After the four: `pnpm build`, `pnpm typecheck` and `pnpm test` pass, 114 tests.

## 3.3 Icon

**Received.** `notes/elements/icon.patch` without `guide.md` and `specs.md`.

**Done.** The patch as it is. No edit by hand.

**Checked.**

- Four checks, each with its own repair taken out, `node --test test/*.test.ts`: no marks added, `selector` dropped from the list, icons not read beside the config, no grid check. Each fails one test, its own.
- `node scripts/cli.mjs build` on apps of our own, base and new. Two icons with `out`: base stops, unable to find `quince-mark`; new builds. A drawing on 512: new stops and names the icon and the file, nothing written. An `icons/arrow-up.svg` not in the list: base ignores it in silence, new draws it (the glyph's box is the circle's, not Tabler's arrow). With a prefix, `quince-icon` rules for the two and the five.
- The same build of copies of practical-pig, giufa and BelType's studio. Apart from the empty spoken text, pig's sheet is the same (30 icons before and after, the same glyphs). Giufa gains five rules (22 icons to 27), the studio four (39 to 43).
- `node scripts/cli.mjs build examples/app/insufferable.config.json` builds.
- `element-actions-lead.mjs icon`. It builds the kit of `cda1976` with the old patch and compares it with the shipped sheet. So in the new kit its first two lines fail: the shipped sheet already has the word. A copy of it in the base clone, with `BUILT` read from the new `dist/`, holds in all three: the name starts with U+EAE5 on base, is "Messages" on new, and no pixel differs.
- Old probes: `element-icon.mjs` fails twice in kind (no private character in a name; the warning's words). `element-icon-build.mjs` fails twice (no mark absent, no warning). Both hold on base, apart from `element-icon.mjs`'s prefix part, which stopped there because the base copy had no built example app.

**Guessed.** Nothing.

**Left.** Nothing. A drawing off the grid is refused with the config, before anything is written, whether the app lists the icon or draws one of our five: the second since the join.

## 3.6 Progress and spinner

**Received.** `elements/waiting.patch`, the progress and spinner files without `dev/index.html`.

**Done.** The patch as it is. The comment in `meter.css` now finds its reasons in `progress.css`.

**Checked.**

- `KIT=../../../dist/insufferable.css PART=progress node element-waiting-lead.mjs`: 34 lines hold. With `KIT` naming the base sheet it fails: forced colours, less motion, the waiting bar in Firefox, the ring in a tight row.
- A bar waiting, given a value, waiting again, in all three, with less motion, and in forced colours where emulated: the same picture at the start and the end, the light moving again. Forced colours off again gives the ordinary bar.
- A busy button, plain, solid and pressed, at rest, busy and back, in ordinary motion, with less motion and in forced colours (Chromium and Firefox): every picture is the base's. It turns, or stands still with less motion, and nothing is left turning. In Chromium with less motion "back" differs from "rest" by 6 bytes of at most 10, on the base too.
- Old probes: `element-progress.mjs` fails 25 lines and `element-spinner.mjs` 8, and the latter stops in all three: the ring inside a button is gone from the page. Both hold on base.

**Guessed.** Nothing.

**Left.** `dev/index.html` still names its ring "Loading" until the join.

## 3.7 Count

**Received.** `elements/marks.patch`, the count's files without `guide.md` and `specs.md`.

**Done.** The patch as it is.

**Checked.**

- `element-marks.mjs --built` passes. On base the same command fails in all three: the count stands before an Arabic name, and a pane's heading keeps the heading's weight.
- `hidden` on a count in a button, a summary, a pane's heading and a legend takes it away, and it comes back with the same widths.
- `dev/shell.html`: the counts in the pane heads are 400, their headings 500.
- Old probe: `element-count.mjs` fails 33 lines and holds on base.

**Guessed.** Nothing.

**Left.** `src/components/count.component.kdl` still says "after a control's name" and does not list the heading.

## 3.8 Tag

**Received.** `elements/marks.patch`, the tag's files.

**Done.** The patch as it is. Words only.

**Checked.** `git grep "spoken as written" -- src dev` finds nothing; at `3e5dec1` it finds three lines. `element-tag.mjs` passes unchanged in all three.

**Guessed.** Nothing.

**Left.** The new row of `tag.md` says that `text.2` on `accentTint` is not gated. Task 0.4 has gated it since (`src/color.ts`). Task 7.2 corrects the row, and its patch still applies.

## Not tried

A screen reader, an installed browser, a phone, a real contrast theme, the three apps opened in a browser, `pnpm figcraft`.

**Repaired.** After the checkers.

- The grid check read an `<svg` inside a comment. Comments are stripped first. With the stripping taken out, the grid test in `icons.test.ts` fails.
- `MARKS` in `scripts/config.mjs` had never been seen to fail. Without it `pnpm test` fails one test, the drawing that takes the place of ours.
- In a right-to-left page a sign inside a count is drawn after its figure. `count.md` says so. Tried on the built sheet in the three engines: `+3` as written is drawn `3+`, and what `Intl.NumberFormat('ar', { signDisplay: 'always' })` writes, a left-to-right mark and `+3`, keeps the sign first. `count.css` is unchanged.

Declined: a progress bar alone in a table column, and the anchor in `specs.md`, which is right on Codeberg.
