# Wave 2, answers: 2.2, 2.7, 2.8 and 2.9

Built on 5f688c3, one commit for each task. `pnpm build && pnpm typecheck && pnpm test` passed at the last of them, 111 tests. "Base" below is a fresh built copy of 5f688c3. The probes ran in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright; forced colours are emulated, in the first two. The scripts named "of my own" were for this run and are not kept.

## 2.2 Field, choice, segmented, choices

**Received.** `elements/answers.md` and `answers.patch`.

**Done.** The patch, without `dev/demo.html`, `examples/app/index.html`, `manual.md` and `specs.md`. It applied cleanly. No hand edit.

**Checked.**

- `node specs/006-next-key/probes/element-answers.mjs --built field choice segmented choices`: exit 0. On base: exit 1, failing for all four parts.
- The same probe with `--pages`, on base: exit 0, and `field.html` and `segmented.html` change, in WebKit `listbox.html` too. On the build: exit 1, nothing changes, because the kit's sheet already holds what the probe would add. `--pages` does not read `--built`, so it proves nothing on a built copy. WebKit prints `Import attribute type "css" is not valid` on both.
- And back again, a script of my own: a group marked and unmarked, a select narrowed and widened, segments wrapped and back on one row, a disabled row enabled and disabled, the switch and a segment turned and turned back in forced colours, and forced colours left. All held. One case failed first in Chromium, because my first picture was taken before the pointer had moved; with the pointer moved first it held. On base the group, the rows, the disabled row and the switch failed.
- `element-choice-refused`, `element-choice`, `element-field`, `element-field-drawn` and `element-segmented` describe the kit as it was, and now fail. `element-choices` still passes. My 90 second limit cut off the Firefox run of `element-choice-refused`.

**Guessed.** Nothing.

**Left.** The join: `dev/demo.html`, the example app, `manual.md`, `specs.md`, and four lines for `CHANGELOG.md`, written out in `answers.md`. The ring in forced colours (`--ring`) is 4.1's: not tried. Until 3.5, Safari cuts a list's long chosen option.

**Repaired.**

- Beside a long heading in a flex row the segmented group gives up a few pixels and stacks, with room to spare. `flex-shrink: 0` was tried and taken out again: six segments then ran 65 to 159 px past a 320 px row, where the choices cannot be reached. `segmented.md` says it, and says that a header of a few short segments may set it on its own group. `element-answers.mjs --built segmented` holds both rows; with `flex-shrink: 0` in the sheet the first two cases fail.
- The first paragraph of `dev/choices.html` spoke of radio buttons alone. It now says what `choices.md` says. No check reads it.

## 2.7 Avatar

**Received.** `elements/marks.md`, Avatar.

**Done.** `dev/avatar.html`, `avatar.md` and the comment in `avatar.css`. Words only.

**Checked.**

- `node specs/006-next-key/probes/element-marks.mjs --built`: the avatar lines hold. They hold on base too, since the probe tests markup of its own and not our pages.
- Chromium's tree of `dev/avatar.html`, a script of my own: every item of the group has a name, and the label repeats none. Both failed on base.
- A search of `manual.md`, `dev` and `src` for `aria-label=""` and `Editors:`: what remains is in `manual.md` (lines 153 to 155) and `dev/index.html` (line 318), both the join's. On base `dev/avatar.html` and `avatar.md` matched as well.

**Guessed.** Nothing.

**Left.** The join: `dev/index.html`, `manual.md`.

## 2.8 Divider

**Received.** `elements/marks.md`, Divider.

**Done.** The sheet, the tokens, the page, the document. `ins.divider.adjoined` and its two custom properties are gone.

**Checked.**

- `element-marks.mjs --built`: every divider line holds. On base they fail: no length in a grid or a column, two lines for two. The count lines of the same probe fail on both, as they must until 3.7.
- And back again, a script of my own: the first of two lines hidden draws the second, shown again hides it. Failed on base.
- `element-divider` describes the kit as it was, and now fails.

**Guessed.** Nothing.

**Left.** The join: `dev/demo.html` and the example app lose their own `hr` rule; then see the line across the pantry (not tried). The `CHANGELOG.md` line is in `marks.md`.

## 2.9 Meter and skeleton

**Received.** `elements/waiting.md`, Meter and Skeleton.

**Done.** `meter.css`, `meter.md`, `skeleton.md`, the comment in `skeleton.css`, `dev/skeleton.html`.

**Checked.**

- From `probes/`, `KIT=../../../dist/insufferable.css PART=meter node element-waiting-lead.mjs`: exit 0. On base: exit 1, the three parts in Firefox and the empty meter in Chromium's forced colours.
- `COPY=<this copy> node specs/006-next-key/probes/tried-waiting.mjs`: exit 0. It tests the document's advice against itself, and was not run on base.
- The page, a script of my own, by keyboard: load, read again, fail, read again, load. The card stays 133.2 px at 1280, no card after a failure, the focus stays on the button. On base it stops: there is no such button.
- The meter in forced colours and back again: the ordinary picture returns. It holds on base too, so it only guards the way back.
- `element-meter` and `element-skeleton` describe the kit as it was, and now fail or stop.

**Guessed.** Nothing.

**Left.** A line for `CHANGELOG.md`, which `waiting.md` asks for and does not write: **A meter keeps its colours and its track.** In Firefox our three colours show, and in Chromium's forced colours an empty meter is no longer nothing. The comment in `meter.css` sends the reader to `progress.css` for reasons that arrive with 3.6.
