# Tasks: The basic components, presented and documented

**Input**: Design documents from `specs/003-basic-components/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/standard.md, quickstart.md; and the
token refinement integrated, since a document names tokens by their new paths

**Tests**: requested. Six guardrails, one test each, under `node:test` in `test/standard.test.ts`.

**Organization**: by stage and by lane. The standard is set by the integrator on one element and shown to the
author. Eight lanes then run at once, each in its own worktree cut from the model's commit, each on its own files.
The integration is the integrator's. The story label says which user story a task serves.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel with the other lanes (different files)
- **[Story]**: US1 a page shows an element whole, US2 a document of one shape beside its code, US3 a key drawn as
  a keycap, US4 the index as a map, US5 the standard held by tests, US6 the drawings and the guides, US7 the
  studio benchmark in a shadow root

## Phase 1: Setup

- [X] T001 Confirm the token refinement is integrated in the checkout: `pnpm test` passes with `test/rules.test.ts` in it
- [X] T002 Count the package before: `npm pack --dry-run --ignore-scripts --json`, the files and the packed size. Before: 222 files, 1 184 082 bytes packed, 1 751 597 unpacked

## Phase 2: Foundational — the standard, on one element

**Goal**: the frame, the template and one element brought to both, for every lane to copy. Blocks every lane.

- [X] T003 [US2] Reword principle 10 in `specs.md`: "…then a datasheet per element in the library's own look, its prose the element's own document, a file beside its code." Add the ruling to `decisions.md`, as a new entry that names the October one and does not edit it
- [X] T004 [US2] Move the 41 sections of the Elements chapter of `specs.md` to `src/components/<element>.md`, word for word, named as `data-model.md` says; under each heading leave one line that says what the element is, and a link. Turn the two links inside the chapter into links across files. Rewrite nothing in this step
- [X] T005 [US1] Write `dev/page.css`: the page's body, the header, the classes `row`, `stack`, `light`, `dark`, `narrow`, the state table, the log, the markup block, and the theme under its attribute; every colour from a token but the theme's own
- [X] T006 [US1] Write `dev/page.js`: the header with the link to the index and the three switches; a heading for each section from its id; the log, with `log(text)` exported; the markup under every `data-sample`, read from the element as it stands. Without it a page still shows its sections
- [X] T007 [US1] Write the contract into `specs.md`, under "The element contract", from `contracts/standard.md`: a page, a document, what the frame gives
- [X] T008 [US1] Bring `dev/button.html` to the eight sections on the frame. Prove on it that the anatomy's two boxes draw light beside dark whatever the page's scheme, an inherited colour among them
- [X] T009 [US2] Bring `src/components/button.md` to the twelve headings; correct its figures as the token's name with the value after it; remove the stale comment in `src/components/button.component.kdl`
- [X] T010 Run `pnpm build`, `pnpm typecheck`, `pnpm test`; open the button's page light, dark, right to left and themed
- [X] T011 Show the model to the author: the page, the document, the frame. On his word, "Commit", the lanes' worktrees are cut from that commit

**Checkpoint**: one element is the standard, and the author has seen it.

---

## Phase 3: Lane A — the controls (US1, US2)

**Owns**: `dev/<element>.html` and `src/components/<element>.md` of link, field, choice, listbox, segmented, count.

**Independent Test**: each page has the seven written sections in order and no colour by hand; each document the
twelve headings; opened light, dark and right to left.

- [X] T020 [P] [US1] Rewrite the five pages to the eight sections on the frame, as the button's: no style element, no log of their own, every variant a row of the state table, a long label and a right-to-left sample on each
- [X] T021 [P] [US1] Write `dev/count.html`, new, to the same standard
- [X] T022 [P] [US2] Bring the six documents to the twelve headings. Read each element's stylesheet and tokens for what it reads; write "None." where a heading has nothing; write a "Not built" list for each
- [X] T023 [P] [US2] Correct every figure with a unit: the token's path, the value after it in brackets
- [X] T024 [P] Report: what a page could not show and why; any place the contract did not fit the element

---

## Phase 4: Lane B — surfaces and marks (US1, US2)

**Owns**: the page and the document of disclosure, dialog, popover, tooltip, divider, callout, tag, status, chips.

**Independent Test**: as lane A's; the dialog, the popover and the tooltip are opened by their own commands.

- [X] T030 [P] [US1] Rewrite the nine pages, as T020. An open dialog, popover or tooltip is reached by the element's own command or interest, never by a class or an attribute set to imitate it
- [X] T031 [P] [US2] Bring the nine documents to the twelve headings, as T022; the dialog's figures, its width and its two variants, as T023
- [X] T032 [P] Report, as T024

---

## Phase 5: Lane C — the custom elements and the table (US1, US2)

**Owns**: the page and the document of tabs, toolbar, menu, icon, table.

**Independent Test**: as lane A's; every attribute, event and key a document names is in the element's script, and
none the script has is missing.

- [X] T040 [P] [US1] Rewrite the five pages, as T020. The tabs page loses both of its `id="log"`
- [X] T041 [P] [US2] Bring the five documents to the twelve headings. Check "Writes", "Reads", "Sends" and "Keyboard" against `src/components/<element>.ts`, line by line
- [X] T042 [P] [US2] Correct the icon's figure, as T023; write in the icon's document that its drawing is generated on each sync and why no file is kept
- [X] T043 [P] Report, as T024

---

## Phase 6: Lane D — the keycap (US3)

**Owns**: `tokens/kbd.tokens.json`, `src/components/kbd.css`, `kbd.md`, `kbd.component.kdl`, `dev/kbd.html`,
`src/base.css`, `src/index.css`, `tokens/insufferable.resolver.json`, `src/color.ts`.

**Independent Test**: `pnpm test` passes with the keycap's pairs in the contrast gate; `dev/kbd.html` shows one key
as a cap and a chord as caps, the outer element undrawn, in both schemes.

- [X] T050 [P] [US3] Write `tokens/kbd.tokens.json`, the group `kbd` as `data-model.md` proposes, every token an alias, every group described; name it in the resolver
- [X] T051 [P] [US3] Write `src/components/kbd.css`: `kbd` by its element name, and a `kbd` that holds a `kbd` undrawn; import it in `src/index.css`; take `kbd` out of the monospace rule of `src/base.css`
- [X] T052 [P] [US3] Add its two pairs to `src/color.ts`: its text on its ground, its edge on the surface. Done without a change: both pairs, the first text on the fill and the strong line on the surface, were in the gate already, and a second copy would print each failure twice
- [X] T053 [P] [US3] Write `dev/kbd.html` and `src/components/kbd.md` to the standard. Set the cap beside the studio's three drawings and fix the proposed values by eye
- [X] T054 [P] [US6] Write `src/components/kbd.component.kdl`
- [X] T055 [P] Report: the four pages that use `kbd` today and how each changed

---

## Phase 7: Lane E — the guardrails (US5)

**Owns**: `test/standard.test.ts`.

**Independent Test**: each of the six tests fails on a page or a document made to break it, naming the element and
the file. The run is red until the other lanes are in, and that is expected.

- [X] T060 [P] [US5] Write the tests for pages: every stylesheet of `src/components` has a page of its name; a basic element's page has the seven written sections in order; no page holds a colour by hand or a style element
- [X] T061 [P] [US5] Write the tests for documents: every basic element has one; the twelve headings in order; every figure with a unit follows a token's path and agrees with the resolved token
- [X] T062 [P] [US5] Write the test for variants: every class the element's stylesheet names, and every subgroup of its tokens the vocabulary reads as a variant, is a row of the page's state table
- [X] T063 [P] [US5] For each test, one case that breaks it in memory and asserts the failure names the element and the file

---

## Phase 8: Lane F — structure and occasional (US1, US2)

**Owns**: the page and the document of shell, tree, properties, choices, log, avatar, breadcrumb, calendar, card,
combobox, drawer, empty, meter, pagination, progress, skeleton, slider, toast; the documents `splitter.md` and
`spinner.md`.

**Independent Test**: no page of the eighteen has a frame of its own or a colour by hand; each opens as it did.

- [X] T070 [P] [US1] Give the sixteen existing pages the frame: link `page.css` and `page.js`, remove the rules the frame now holds, the hex colours and each page's own log. Keep the page's content and order as they are
- [X] T071 [P] [US1] Write `dev/log.html` and `dev/meter.html`, new, on the frame
- [X] T072 [P] [US2] In the twenty documents: correct every figure, as T023; add a "Not built" list where there is none; give the drawer's sample its header. Change nothing else
- [X] T073 [P] Report: any page whose own layout needed a style element, and why

---

## Phase 9: Lane G — the drawings (US6)

**Owns**: `src/components/count.component.kdl`, `src/components/field.component.kdl`.

**Independent Test**: the FigCraft dry run, through the wrapper, accepts both files.

- [X] T080 [P] [US6] Write `src/components/count.component.kdl`, after the tag's
- [X] T081 [P] [US6] Draw the select and the textarea in `src/components/field.component.kdl`
- [X] T082 [P] [US6] Run the dry run and report what it would create

---

## Phase 10: Lane H — the studio benchmark (US7)

**Owns**: `dev/studio.html`.

**Independent Test**: the page's content is inside one shadow root; the scheme button turns it dark and back.

- [X] T090 [P] [US7] Draw the page inside one shadow root, as `dev/shadow.html` does: the stylesheet adopted there, the fonts linked in the document
- [X] T091 [P] [US7] Make the scheme button set `color-scheme` on the host
- [X] T092 [P] [US7] Name, on each of the eight blocks, the studio piece it stands for; list on the page what is inert
- [X] T093 [P] [US7] Replace the page's hex colours and its seven rules by tokens and the frame, where the frame holds them

---

## Phase 11: The adversarial check

One agent per lane, given only the lane's patch and `contracts/standard.md`.

- [X] T100 Lanes A, B, C, F: open each page light, dark and right to left; look for a section that shows nothing and does not say so, a state that is imitated, a variant missing from the table, a label that breaks its box
- [X] T101 Lanes A, B, C: read each element's script and stylesheet; look for an attribute, an event or a key its document does not name, and for one it names that the code does not have
- [X] T102 Lane D: a chord, a long key name, a key inside a button and inside a tooltip, in dark; lane E: a page or a document that breaks the contract and passes; lane H: an id the shell's script looks up that the shadow root hides
- [X] T103 Each finding goes back to its lane once; what the lane does not fix is in the integrator's report

---

## Phase 12: Integration

The integrator, in order, after every lane.

- [X] T110 Apply the eight patches to the checkout; build
- [X] T111 [US5] Run `test/standard.test.ts`; break each guardrail once, as the quickstart's third step
- [X] T112 [US4] Rewrite `dev/index.html` as a map: the navigation in three groups, each section linked to its page, on the frame; keep the ids the shadow proof names
- [X] T113 [US4] Change `dev/shadow.html` with it: load the frame's stylesheet where it took the index's inline one; run it until every check passes as today
- [X] T114 [US4] Give `dev/demo.html` the frame, and with it the theme and the scheme; remove `dev/theme.html`; correct the line that names it in `dev/index.html`, `guide.md`, `specs.md` and `manual.md`
- [X] T115 [US6] In `manual.md` and `guide.md`: teach toolbar, divider, tag, count, status and `kbd`; correct `scripts/color.ts` to `src/color.ts` and "Four things do"; say where an element's document and page are
- [X] T116 [US6] In `README.md`, `guide.md`, `manual.md`, `specs.md` and the repository's `CLAUDE.md`: leave no promise the tests do not hold, "every element has a page" and "Not built at the end of each section" among them
- [X] T117 Write what was checked and what was not into the ruling's entry in `decisions.md`; write the changelog
- [X] T118 Count the package after, as T002, and report both
- [ ] T118a [US6] The library's one sync, moved here from the token refinement by the author's word of 19 December 2026: the dry run through the wrapper, then the sync, once; count the variables made and the ones left behind; delete the leftovers on his word; write the counts into the token refinement's entry in `decisions.md`, as its status line
- [X] T119 Run `pnpm build`, `pnpm typecheck`, `pnpm test` and the quickstart's seven steps
- [ ] T120 Report to the author. Commit nothing

## Dependencies & Execution Order

- **The token refinement** comes first, whole.
- **Setup, then the standard**: in order, the integrator alone. It ends with the author's "Commit".
- **Lanes A to H**: all eight start together from the model's commit. None opens another's file. Lane D alone
  opens the shared stylesheets and the resolver. Lane E's tests are red until the integration.
- **The adversarial check**: each as its lane ends.
- **Integration**: after all eight. The index and the shadow proof change together, last among the pages.

## Parallel Example

```text
Lane A: T020–T024   6 elements: page and document
Lane B: T030–T032   9 elements
Lane C: T040–T043   5 elements
Lane D: T050–T055   the keycap, whole
Lane E: T060–T063   test/standard.test.ts
Lane F: T070–T073   18 pages, 20 documents
Lane G: T080–T082   two component files
Lane H: T090–T093   dev/studio.html
```

## Phase 9: The second pass, from the rulings of 19 December 2026

Six rulings followed the integration: the library is synced once, the log line's time drawn in the sans; the version
is 0.4.0; the keycap gains air round the sign of a chord, and nothing else of its look changes; a basic element's
page holds no style element, and another page on the frame may hold one for a layout of its own, never a colour;
the frame's five gaps are closed; the kit's faults are fixed and its additions wait for the give-back. Six lanes,
each in its own worktree, each checked by an adversary and fixed once; no two touch one file.

- [X] T121 [P] Lane frame: a scroll region for a state table wider than the measure; the column class `fill`, in place of the rule four pages repeat; the header under a long title; the frame's rules kept off a page's own header and sections; the index's title; the rule on the style element, in the contract and in `specs.md`
- [X] T122 [P] Lane keycap: the gap round the sign of a chord, by a token of the keycap's own; the log line's drawing with its time in the sans; the wrapper that starts `figcraft-cli` headless; the sync's dry run to its end
- [X] T123 [P] Lane forms: the checkbox and the radio beside a label that wraps; the field's height against the button's; the options of a list disabled by `aria-disabled`; a disabled field's placeholder
- [X] T124 [P] Lane overlays: the menu item under the pointer in dark, and the menu's separator; what the menu misses when an item's attributes change; the tooltip's width against its token; a pane's header under what wraps; the icon's warning, once
- [X] T125 [P] Lane scripts: `commandfor` as the app wrote it, in the toolbar, the tabs and the table; the toolbar's `aria-controls` when it changes; the table's box checked by script
- [X] T126 [P] Lane gate: the callout's and the chips' pairs, and the menu item's ring, in `src/color.ts`
- [X] T127 The integrator's pass: the lanes' files into the checkout, the pairs a lane asked of the gate, the three commands, every guardrail, the shadow proof
- [X] T128 The version, 0.4.0, in `package.json` and the changelog; the record in `decisions.md`
- [X] T129 The library's one sync, `pnpm figcraft --allow-breaking`, after everything else
- [ ] T130 Report to the author. Commit nothing

## Implementation Strategy

The standard on the button is the minimum, and the thing to get right: everything after it is a copy. Lanes A, B
and C are the feature. D adds the one new element. E makes the standard hold after the session ends. F, G and H
are small and touch nothing the others read.

## Notes

- A lane works in its own worktree and commits nothing; its work comes back as a patch.
- A lane that must touch another lane's file, or a shared one, stops and says so in its report.
- A lane that finds the contract wrong for its element says so and does not bend the page to pass.
- Identifiers above are Spec Kit's, for its tooling; in prose, name the task.
