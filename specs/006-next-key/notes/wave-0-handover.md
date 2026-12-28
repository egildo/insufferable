# Wave 0, the handover

## 0.1 Keys that are not ours

**Received.** The section "Keys that are not ours" in `elements/shared.md` and `shared-keys.patch`: one function, `notOurs`, in `src/keys.ts`, its test, and the call in the manual's sample list box. The five modules call it in later waves.

**Done.** `git apply specs/006-next-key/elements/shared-keys.patch`, which applied cleanly. By hand, the paragraph "The oldest browser" in `specs.md` and one bullet in `CHANGELOG.md` under "Unreleased".

**Checked.**

- `pnpm build && pnpm typecheck && pnpm test`: all passed, 109 tests.
- Each of the six words taken out of `notOurs` in turn, then `pnpm test`: 108 passed and 1 failed each time, on the new test, naming that word. Restored with git.
- `shiftKey` added to `notOurs`, then `pnpm test`: the new test failed. Restored with git.

**Left.** `keys --built` was not run, as no module calls `notOurs` yet. An input method composing: not tried. The manual's sample list box was not compiled or run.

## 0.2 The manual's small jobs, and its corrections

**Received.** The section "Small jobs with no element" in `elements/shared.md`, two rulings in `decisions.md`, and `shared-manual.patch`: the small jobs in section 5 of `manual.md`, its corrections in sections 6, 8 and 10, and `manual.md` and `guide.md` in the published files.

**Done.** `git apply specs/006-next-key/elements/shared-manual.patch`, which applied cleanly. By hand, the paragraph "Read it as a letter." in `manual.md` and one bullet in `CHANGELOG.md` under "Unreleased".

**Checked.**

- `npm pack --dry-run --json --ignore-scripts`, after `pnpm build`: before the patch 285 files, neither `manual.md` nor `guide.md`; after it 287, both. The list before is the failing case.
- A script read the relative links of the two files against the packed list. `manual.md`: 7 of 10 are not in the package (`specs.md` six times, `decisions.md` once). `guide.md`: 4 of 5 (`specs.md`, `dev/shadow.html`, `dev/demo.html`, `examples/app`). It was given a link to a file that does not exist, and reported it. Not changed.
- `pnpm build && pnpm typecheck && pnpm test`: all passed, 109 tests. No test was broken on purpose for this task.

**Left.** The manual's copy sample was not compiled or run, and no probe was run again. The skip link, the menu on a phone and the real clipboard: not tried. `npm pack` with its `prepack` script: not tried.

## 0.3 The frame of our pages

**Received.** The section "The frame of our pages" in `elements/shared.md` and `shared-frame.patch`: `dev/page.js` shows each sample's markup from the page's own file, the observer goes, and two sentences in `specs.md` change. No changelog line, as the frame does not ship.

**Done.** `git apply specs/006-next-key/elements/shared-frame.patch`, which applied cleanly. Nothing was written by hand but this section.

**Checked.**

- `pnpm build && pnpm typecheck && pnpm test`: all passed, 109 tests.
- `node specs/006-next-key/probes/element-shared-lead.mjs frame --built`, Chromium 153: 79 blocks, none with a generated name. With the parent's `dev/page.js` put back it failed: 10 of 79, on `menu`, `status`, `table`, `tabs` and `toolbar`.
- A probe of my own in the scratchpad (`frame3.mjs`, not kept) ran the same test in Chromium 153, Firefox 155 and WebKit 26.6: 79 samples, 79 filled blocks, none with a generated name, each block opening with its own sample's tag. With the parent's `dev/page.js` the generated-name test failed in all three, with the same five pages.
- WebKit printed "Import attribute type "css" is not valid" twice, before and after alike. It is not from this change.

**Left.** The blocks were not compared with the files character by character, and were not looked at by eye. The kept probe did not then fail on an empty block; it does since the repairs, in the three engines. The plan's 82 blocks are on the composed copy, which was not built.

## 0.4 The colours an app ends with

**Received.** [The theme contract](../theme.md), its two rulings and `theme-measured.patch`: the build measures the colours an app ends with and stops on a pair that falls short, six pairs are added, and a pale brand's dark tint may go one step darker.

**Done.** `git apply specs/006-next-key/elements/theme-measured.patch`, which applied cleanly. By hand, one bullet in `CHANGELOG.md`, last under "Unreleased".

**Checked.**

- `pnpm build && pnpm typecheck && pnpm test`: all passed, 110 tests.
- Each safeguard taken out in turn, then `pnpm test`, then restored with git. The call to `checkContrast`, the see-through refusal, the file names and the step of the palette followed to its file: each turned the new test in `config.test.ts` red (109 passed, 1 failed). The tint's one step: two tests in `theme.test.ts` red, "the generator writes a theme that holds its contrast" and "the generator describes every family and step". The pair `text.2` on `accentTint`, after a rebuild: "the generator writes a theme that holds its contrast" red.
- Our own build prints what it printed before. `dist/insufferable.css` is identical to the build before the patch. `color.js` and `color.d.ts` differ, as they should. The two icon font files differ too, and they also differ between two builds of the same source. `git diff HEAD --stat -- dist tokens` is empty, but `dist` is ignored by git, so for `dist` it says nothing.
- The four examples, built with `scripts/cli.mjs` in folders of the scratchpad: the generated theme builds and nothing moves; the pale brand says the two lines of `theme.md`; the override stops with its ten lines, the first as written, and no stylesheet; a resolver of its own stops with the same form. Without a `theme` in the config the hex figures are `#fdfcfa`, not `#fcfbf9`: the written line is the one with the generated theme.

**Left.** The three real apps were not built. A colour outside sRGB was not tried. No probe was run, `theme-pairs.mjs` among them. Nothing was looked at in a browser.

## The repairs

**Received.** The checkers' findings, as accepted:

- The manual's “All, and none” did not say that it is the header's box of a table that does it, nor that it sends only its own `change`.
- The manual's “Tomorrow” and `elements/shared.md` named London for UTC and did not ask for two digits.
- The changelog said that elements ask `notOurs`, and none does yet.
- `dev/page.js` showed an empty block, with an error, when the file could not be read or held no such sample; its document said that a sample made by a script shows nothing, which is false.
- The frame probe ran in Chromium only and passed on empty blocks.
- A resolver with no name crashed in `checkContrast`.
- The contrast message named files that had not written the colour.
- A ratio a hair under the limit was printed as the limit.
- `theme.md` said that both files are named, and did not say that the pairs probe stays red until task 4.6.
- Task 1.2 did not say what the manual needs at the join.

Declined:

- keys-3: the sentence is a rule for your own element, and the kit follows in later waves.
- frame-3: the documents of feature 003 are dated records.
- words-4: the links that leave the package were already so in `README.md` and in the elements' documents.
- words-5: the anchor in `specs.md` is older and right on Codeberg.

**Done.** All of the above, in `manual.md`, `CHANGELOG.md`, `dev/page.js`, `scripts/check.mjs`, `src/color.ts`, two tests, the frame probe, `elements/shared.md`, `theme.md` and `tasks.md`.

**Checked.**

- `pnpm build && pnpm typecheck && pnpm test`: all passed, 111 tests.
- In `checkContrast`, each repair taken out in turn: the filter of files, the comparison of values, the `catch` and the guard on the name each turned the new test in `config.test.ts` red. The case of the overridden file was also seen to fail on its own. The rounding taken out turned the gate's test in `theme.test.ts` red.
- `element-shared-lead.mjs frame --built`, Chromium 153, Firefox 155 and WebKit 26.6: 79 samples, 79 filled blocks, none with a generated name. With the parent's `dev/page.js` it failed on the five pages in all three; with an empty list it failed with 0 of 79.
- A probe of my own (not kept) refused the second read of `dev/menu.html`: 4 samples, no block, no page error, in the three engines.
- The four examples of `theme.md`, built with `scripts/cli.mjs` in folders of the scratchpad: they say what the earlier section says.
- `theme-pairs.mjs`: red on `on-accent` on `fill` and on `fill-deep`, in light and in dark, and on nothing else.
- `links.mjs`: 2 broken links, both to the practical-pig repository, which is not beside the clone.

**Left.** The manual's two paragraphs were not compiled or run. Task 1.2 does not list `manual.md` under the files of its join.

## What the checkers tried

Four Sonnet agents attacked the wave, each on a copy of its own, and a fifth ran every finding again. Two more checked the repairs. What held, beyond the sections above:

- **The manual's code.** The sample list box, compiled as printed, and the small jobs, written as the manual says and no further, in the three engines. The clipboard and the input method were stand-ins.
- **The frame.** Every page of `dev/`, in the three engines: 138 loads, with the same console messages as before the wave.
- **The three real apps,** on copies: practical-pig, giufa and the BelType studio give the same stylesheet, byte for byte.
- **The package,** packed, unpacked and run: `init` and `build` work from it.
- **The later waves.** Of their 70 commands one is refused, as expected (task 8.1). The joined kit builds, 116 tests pass, and its probes hold.

## The last sweep

Made by the integrator, after the second check.

- `checkContrast`: a colour that cannot be computed, `currentColor` for one, is refused by its scheme, role and file, where the message named none. A file that writes a colour with tokens inside its parts is named.
- The guide says so too. That sentence stands where `notes/elements/icon.patch` finds its place, so the patch was remade, and the later waves replayed.
- Three assertions more in `config.test.ts`, each seen to fail: those two, and a role written in the resolver document itself.
- The manual says that a table's header box takes a hidden row's box too, which is so until task 1.2.
- `theme.md` says when two files are both named, and that a file read by a fragment may be named without cause, or left out. The cure belongs in `@toghen/lib`: `load` knows which file each scheme read, and its `origins` does not say.

**Left.** Nobody has tried a screen reader, an installed Safari, a phone, or a page by eye.
