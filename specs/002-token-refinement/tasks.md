# Tasks: The tokens, refined

**Input**: Design documents from `specs/002-token-refinement/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/rules.md, quickstart.md, and recount.md,
the measurement of 18 December 2026 whose file and line references are those of the 0.2.0 commit

**Tests**: requested. One test per rule of the contract, under `node:test` in `test/*.test.ts`.

**Organization**: by stage and by lane. The ground is the integrator's and blocks everything. Seven lanes then run
at once, each in its own worktree cut from the ground's commit, each on its own files. The integration is the
integrator's. The story label says which user story a task serves.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel with the other lanes (different files)
- **[Story]**: US1 the rules hold, US2 one vocabulary, US3 the roles a tool needs, US4 an override reaches every
  element, US5 a token says what it is, US6 the studio's values have a home

## Phase 1: Setup

- [X] T001 Move `@toghen/postcss` to 0.2.0 and `@toghen/lib` to 0.2.2 in `package.json` and the lockfile; build; compare `dist/insufferable.css` with the sheet built before the move. Any difference is reported before anything else is done
- [X] T002 Keep the baseline in `.baseline/`, named in `.git/info/exclude` so that no tracked file changes: the built `insufferable.css`, and two pictures of `dev/index.html`, light and dark, from the built-in browser

## Phase 2: Foundational — the ground

**Goal**: every new role exists beside the old ones, so that a lane re-points its elements without opening a shared
file. Blocks every lane.

- [X] T003 [US3] In `tokens/scales.tokens.json`: turn `size.measure` into a group of `1` to `4` (199, 322, 521, 610 px) and move its two readers, `tokens/dialog.tokens.json` and `tokens/popover.tokens.json`, to `size.measure.3`; add `size.icon`, `radius.0`, `border.0`, `motion.fast`, `motion.medium`, `motion.slow`, `motion.ease` as a `cubicBezier`, and the group `ring` with `color`, `width`, `inset`, `outset`; give each a description
- [X] T004 [US3] In `tokens/scales.tokens.json`, write the reason into the description of each role that stays: `size.dock`, `size.sideMin`, `size.shellNarrow`, `size.shellPhone`, `motion.spin`, `motion.sweep`
- [X] T005 [US3] In `tokens/type.tokens.json`: add `typography.caps` and `typography.caption`, holding what `tag` and `dock` hold, and `typography.code`; describe each
- [X] T006 [US3] In `tokens/theme.light.tokens.json` and `tokens/theme.dark.tokens.json`: add `color.text.disabled`, `color.fillDeep`, `color.sunk`, `color.okTint`, `color.pasteboard`, as `data-model.md` section 5 proposes, each described
- [X] T007 [US3] In `src/color.ts`, add the pairs the new colours owe; run the contrast gate in both schemes; where a colour falls short, move it along its ramp; note each measured ratio for the ruling's record
- [X] T008 Run `pnpm build`, `pnpm typecheck`, `pnpm test`; compare the sheet with the baseline: only additions, and `size-measure` respelled
- [ ] T009 Show the ground to the author. On his word, "Commit", the lanes' worktrees are cut from that commit

**Checkpoint**: the demo index looks as the baseline pictures do.

---

## Phase 3: Lane A — the controls (US1, US2, US4, US5)

**Owns**: the token file, the stylesheet and the component files of button, field, choice, segmented, listbox,
link, slider, count, tag, chips.

**Independent Test**: `pnpm build` passes; the sheet differs from the baseline only on lines `data-model.md` names.

- [ ] T010 [P] [US2] Nest `iconButton` as `button.icon`, and `sliderTrack`, `sliderThumb` as `slider.track`, `slider.thumb`, each family in one step: the token file, the `@apply` in the stylesheet, the paths in the component files; build after each
- [ ] T011 [P] [US4] Re-point to the new roles: `typography.tag` to `typography.caps` in the tag; every `color.text.3` to `color.text.disabled`; `field.placeholder.color` to `color.text.2`; every outline's width, offset and colour to `ring`; the pressed grounds of button, the plain button and the segmented option, and the chip's remove under the pointer, from `color.line` to `color.fillDeep`
- [ ] T012 [P] [US1] Fix the violations: the chip's remove takes `size.icon` for its inline and block size. Report, without changing it, the chip's remove while pressed, which reads an edge's colour as its ground
- [ ] T013 [P] [US4] Replace each `t(insufferable.…)` in these stylesheets that reads a role or a scale by a token of the element that aliases it; `recount.md` section G lists them by file and line
- [ ] T014 [P] [US5] Describe every group of these elements, its states and variants among them: what it is and why it is so, never its path again. Drop a `$type` repeated on an alias
- [ ] T015 [P] Report: the lines of the sheet that differ from the baseline, each beside its row of `data-model.md`; every line of `specs.md`, `manual.md` and `guide.md` the lane's changes make stale

---

## Phase 4: Lane B — the overlays (US1, US2, US4, US5)

**Owns**: the token file, the stylesheet and the component files of dialog, drawer, popover, tooltip, toast, menu,
combobox, callout.

**Independent Test**: as lane A's.

- [ ] T020 [P] [US2] Nest, each family in one step: `dialogHeader`, `dialogFooter`, `dialogSmall`, `dialogLarge`, `dialogAlert`, `dialogFloating` under `dialog`, as plain subgroups, the stylesheet's four variant rules kept; `tooltipTrigger` as `tooltip.trigger`; `comboboxOption`, `comboboxEmpty` under `combobox`; `toasts` as `toast.region`
- [ ] T021 [P] [US4] Re-point the measures: the tooltip to `size.measure.1`; the toast region, the combobox's list, the small dialog and the drawer to `size.measure.2`; the large dialog to `size.measure.4`. Re-point the durations: the tooltip's two delays to `motion.slow` and `motion.fast`, the drawer and its backdrop to `motion.slow`, the toast to `motion.medium`. Re-point `color.text.3`, the rings, and the menu item's pressed ground as lane A does
- [ ] T022 [P] [US4] Give the drawer and the toast a timing-function token that reads `motion.ease`, applied where each declares its transition; check by eye that neither moves differently
- [ ] T023 [P] [US1] Fix the violations: the drawer's literal zero becomes `border.0`; in `drawer.css` the square corner reads `radius.0` and the two `transparent` read `color.clear`, each through a token of the drawer
- [ ] T024 [P] [US4] Set the options of the menu and the combobox to the padding and the ring the listbox's option reads, or write the difference into the group's description; `recount.md` section M lays the three side by side. Tell lane A's report what the listbox would have to change, and change nothing there
- [ ] T025 [P] [US4] Replace the direct reads in these stylesheets, as T013
- [ ] T026 [P] [US5] Describe every group, as T014
- [ ] T027 [P] Report, as T015

---

## Phase 5: Lane C — structure and data (US1, US2, US4, US5)

**Owns**: the token file, the stylesheet and the component files of shell, tree, tabs, table, toolbar, properties,
choices, log, status, disclosure, divider.

**Independent Test**: as lane A's; `dev/shell.html` narrows and widens at the two widths it does today.

- [ ] T030 [P] [US2] Nest `tableSort`, `tableRow` as `table.sort`, `table.row`, in one step each
- [ ] T031 [P] [US1] Turn the physical keys logical: `borderBottomColor`, `borderBottomWidth` to `borderBlockEndColor`, `borderBlockEndWidth` in `table.cell`, `table.header`, `tabs`, `tabs.tab`, `tabs.tab.selected`, with the declarations that read them
- [ ] T032 [P] [US4] Re-point: `typography.tag` to `typography.caps` and `typography.dock` to `typography.caption` in the shell; `size.side` to `size.measure.2` and `size.sideMax` to `size.measure.3`; `color.text.3`; the rings. Leave the two names the shell's script reads as they are
- [ ] T033 [P] [US4] Set the pane's head to `size.control`; list every other height and font size in these elements that does not follow `size.control` and the text size
- [ ] T034 [P] [US1] Fix the violations: the status's two square corners read `radius.0`. Try `typography.code` on the property's name and the log's time: measure the computed font before and after, keep it only if nothing changes, and say which
- [ ] T035 [P] [US4] Replace the direct reads, as T013, and the raw values: line height 1 in `table.css` and `tree.css` reads `font.lineHeight.tight`; the square corners in `shell.css` read `radius.0`; the round one in `properties.css` reads `radius.round`. List `25%` and `85dvh` in `shell.css` as geometry, with the reason
- [ ] T036 [P] [US5] Describe every group, as T014
- [ ] T037 [P] Report, as T015

---

## Phase 6: Lane D — the occasional (US1, US2, US4, US5)

**Owns**: the token file, the stylesheet and the component files of calendar, pagination, breadcrumb, card,
avatar, skeleton, empty, progress, spinner, meter, icon.

**Independent Test**: as lane A's; the current page of `dev/breadcrumb.html` keeps its colour and weight.

- [ ] T040 [P] [US2] Nest, each family in one step: `calendarTitle`, `calendarWeekday`, `calendarDay` under `calendar`; `paginationItem` as `pagination.item`; `breadcrumbSeparator` as `breadcrumb.separator`; `emptyHeading` as `empty.heading`; `progressValue`, `progressBusy` under `progress`; `meterOptimum`, `meterSuboptimum`, `meterWorst` under `meter`
- [ ] T041 [P] [US2] Rename with their custom properties: `breadcrumbCurrent` to `breadcrumb.page`, `avatars` to `avatar.stacked`
- [ ] T042 [P] [US1] Turn the spinner's `borderTopColor` into `borderBlockStartColor`. Remove the rule in `skeleton.css` that applies the circle a second time
- [ ] T043 [P] [US4] Re-point: `color.text.3`; the rings; the pressed grounds of the pagination's item and the calendar's day to `color.fillDeep`
- [ ] T044 [P] [US4] Replace the direct reads, as T013, and the raw values: line height 1 in `breadcrumb.css`; `ease-in-out` in `skeleton.css` reads `motion.ease` through a token, checked by eye; the skeleton's opacity becomes a token or is listed as geometry, with the reason
- [ ] T045 [P] [US5] Describe every group, as T014
- [ ] T046 [P] Report, as T015

---

## Phase 7: Lane E — the rules (US1)

**Owns**: `test/rules.test.ts`, `scripts/check.mjs`, `test/check.test.ts`.

**Independent Test**: each of the eleven tests fails on a token made to break its rule, naming the token, the file
and the rule. The run fails on today's tokens, and that is expected.

- [ ] T050 [P] [US1] Write `test/rules.test.ts` against `contracts/rules.md` and not against the tokens as they stand: rules 1 to 6 over the token files the resolver names, the key-and-family table as one object in the test
- [ ] T051 [P] [US1] Add rules 7 and 8 over `src/components/*.css`, and rules 10 and 11 over the built stylesheet and `src/**/*.ts`
- [ ] T052 [P] [US5] Add rule 9: a description on every primitive, scale step, role, palette step and element group; no `$type` repeated on an alias
- [ ] T053 [P] [US1] For each rule, one case that builds a broken token in memory and asserts the failure names it
- [ ] T054 [P] [US3] In `scripts/check.mjs`, stop an app's build on an override of a palette step the generated palette does not hold, naming the path and the steps that exist; one case in `test/check.test.ts`

---

## Phase 8: Lane F — the palette's words (US5)

**Owns**: `scripts/palette.mjs` (new), the `palette` line of `package.json`, `tokens/palette.config.json`,
`tokens/palette.tokens.json`, `scripts/theme.mjs`, `test/theme.test.ts`.

**Independent Test**: `pnpm palette` twice gives the same file, every family and step described, no value changed.

- [ ] T060 [P] [US5] Write the words into `tokens/palette.config.json`, under each family's `$extensions`: what the family is for, and what a step's number means
- [ ] T061 [P] [US5] Write `scripts/palette.mjs`, a few lines run after the generator by the `palette` script: read the generated file and the config, add a `$description` to each family and each step, write it back. Run it; compare the values with the file as it was
- [ ] T062 [P] [US5] Call the same lines from `scripts/theme.mjs` for an app's generated palette; one case in `test/theme.test.ts`

---

## Phase 9: Lane G — the studio's maps (US6)

**Owns**: `specs/002-token-refinement/studio-values.md`, `studio-icons.md`. Reads
`/Volumes/dev/Codeberg/BelType/studio-app`; writes nothing there.

**Independent Test**: every custom property the studio's stylesheets declare and every icon name in its source has
a row with an answer.

- [ ] T070 [P] [US6] Write `studio-values.md`: each of the studio's custom properties, and each raw colour, size and duration in its stylesheets, beside a token of `data-model.md`, an override in the studio's own token file, or "dropped", with the reason
- [ ] T071 [P] [US6] Write `studio-icons.md`: each icon name in the studio's source beside Tabler's name for it, or "the studio's own SVG"; count each kind
- [ ] T072 [P] [US6] Write the studio's density as two overrides, the control height at 29 px and the text size at 13 px, each as a step of the ladder, for the integrator's page

---

## Phase 10: The adversarial check

One agent per lane, given only the lane's patch, `data-model.md`, `contracts/rules.md` and the baseline.

- [ ] T080 Lanes A to D: build with the patch; list every line of the sheet that differs from the baseline and is in no row of `data-model.md`; look for a nested group named a word of the vocabulary, a component file that names an old path, a description that says its path again
- [ ] T081 Lane E: write a token that breaks a rule in a way the test does not catch; lane F: change a value and see whether the script hides it; lane G: find a custom property or an icon of the studio with no row
- [ ] T082 Each finding goes back to its lane once; what the lane does not fix is in the integrator's report

---

## Phase 11: Integration

The integrator, in order, after every lane.

- [X] T090 Apply the seven patches to the checkout; build
- [X] T091 [US2] Remove the old roles from the scales, the type and the two themes: `size.hint`, `toast`, `list`, `dialogSmall`, `dialogLarge`, `side`, `sideMax`; `motion.hintShow`, `hintHide`, `drawer`, `toast`; `typography.tag`, `dock`; `color.text.3`; `border.inset`, `outset`. The build names any reader left
- [X] T092 [US1] Run `test/rules.test.ts` with no exception. For each custom property declared and never read: read it, remove it, or leave it as a step of the ladder; `border.icon` and `font.size.lg` among them
- [X] T093 [US5] Describe the groups of `tokens/page.tokens.json` and whatever of the scales, the type and the themes has no description yet
- [X] T094 [US4] Write `dev/density.html`: the index under lane G's two overrides. No control, tab or pane head stands at the old height
- [X] T095 Compare the sheet with the baseline against `data-model.md`, row by row; compare `dev/index.html` with the two pictures, light, dark and right to left; run `dev/shadow.html`
- [X] T096 Build the example app from its config
- [ ] T097 [US4] If a release of `@toghen/postcss` carries the letter-spacing fix, take it and check that the nine properties are read; if none does, report the requirement open
- [X] T098 [US5] Write the documents: the token tables and the vocabulary's rules in `specs.md`; the list of what an app may override, the same in `guide.md` and `manual.md`; the lanes' stale lines; `README.md` where it names a renamed token
- [X] T099 Write the ruling in `decisions.md`, with what was checked and what was not, and the rename table in `CHANGELOG.md` under 0.3.0
- [ ] T100 Run the FigCraft dry run through the wrapper; then the sync, once; count the variables made and the ones left behind; delete the leftovers. **Moved, 19 December 2026, by the author's word "Once, after":** the components feature edits the drawings again, so the library is synced once, at that feature's integration, and not here
- [X] T101 Set the version to 0.3.0 in `package.json`. Run `pnpm build`, `pnpm typecheck`, `pnpm test` and the quickstart's seven steps
- [ ] T102 Report to the author. Commit nothing

## Dependencies & Execution Order

- **Setup, then the ground**: in order, the integrator alone. The ground ends with the author's "Commit".
- **Lanes A to G**: all seven start together from the ground's commit. None opens another's file. Lane E's test
  is red until the integration.
- **The adversarial check**: each as its lane ends.
- **Integration**: after all seven. The sync of the library is last but for the version, since it writes a tracked
  file that cannot be merged.

## Parallel Example

```text
Lane A: T010–T015   10 elements: tokens, stylesheets, component files
Lane B: T020–T027    8 elements
Lane C: T030–T037   11 elements
Lane D: T040–T046   11 elements
Lane E: T050–T054   test/rules.test.ts, scripts/check.mjs, test/check.test.ts
Lane F: T060–T062   scripts/palette.mjs, scripts/theme.mjs, tokens/palette.*, package.json (one line), test/theme.test.ts
Lane G: T070–T072   specs/002-token-refinement/studio-values.md, studio-icons.md
```

## Implementation Strategy

The ground and lane E are the minimum: the roles exist and the rules are held. Lanes A to D are the bulk and are
alike, so the first to finish is read closely and its faults are told to the others. F and G touch nothing the
others read.

## Notes

- A lane works in its own worktree and commits nothing; its work comes back as a patch.
- A lane that must touch another lane's file, or a shared one, stops and says so in its report.
- No lane runs the FigCraft sync, `pnpm palette` but lane F, or anything in the studio's folder.
- Identifiers above are Spec Kit's, for its tooling; in prose, name the task.
