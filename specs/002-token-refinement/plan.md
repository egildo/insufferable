# Implementation Plan: The tokens, refined

**Branch**: `002-token-refinement` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/002-token-refinement/spec.md`

## Summary

One breaking round over the tokens, released as 0.3.0. The sub-elements and the variants take one form, nested
under their element. The roles named after one element become generic, and five are added. The element tokens stop
breaking the written rules, and a test holds the rules from then on. The stylesheets stop reading roles directly.
Every group says what it is. The library, the documents and the changelog follow, and two maps tell the studio
where each of its values goes.

Most of the renames change no custom property: the stylesheet writer spells a name from the path, and a nested
group gives the spelling its sibling gave. The built stylesheet is therefore the round's own check: it may differ
from today's only on the lines the rename table names.

## Technical Context

**Language/Version**: W3C design tokens in JSON; CSS written by `@toghen/postcss`; plain ES modules for the build
scripts; TypeScript 7 for the elements and the tests; Node 24 or later.

**Primary Dependencies**: `@toghen/lib` and `@toghen/postcss` (0.1.1 installed, to be moved to the current release
as the first step), `@toghen/figma` 0.1.16 with `figcraft-cli` 0.20.0, `gosfuig` 0.2.0. No new dependency.

**Storage**: the token files; the tracked FigCraft library `figcraft/insufferable.figcraft`.

**Testing**: `node --test` over `test/*.test.ts`; the built stylesheet compared with the one built before the
round; the built-in browser for the demo index, light and dark.

**Target Platform**: the browser, through the built stylesheet; the FigCraft library.

**Project Type**: library.

**Performance Goals**: none new.

**Constraints**: the vocabulary's words cannot name a sub-element. Old and new spellings of one group cannot stand
together, so a family moves in one step. The FigCraft dry run needs a wrapper until `@toghen/figma` is fixed.

**Scale/Scope**: 40 element token files with 618 leaves and 259 groups; 4 files of scales, type and theme; 39
stylesheets; 53 component files with 297 references by path; 5 documents; 2 new tests; 2 maps.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Platform and W3C first**: nesting is the token format's own grouping; the easing is a W3C `cubicBezier`;
  logical keys replace physical ones. PASS.
- **II. Shortest working change**: variants as plain subgroups, which change nothing in the sheet or the library,
  over vocabulary variants, which change both. No shared option group. One test file, no fixtures. PASS, with one
  entry below.
- **III. Fail loud, by name**: a missed rename stops the build; the names it cannot see get a test; the app's
  palette override stops by name. PASS.
- **IV. One check per piece of logic**: one test per rule, each proved by a token that breaks it. PASS.
- **V. Names, not numbers**: the lanes carry a letter for the tooling, beside a name. PASS.
- **Working rules**: the letter-spacing fix belongs in the neighbour and is made there by the author's word. The
  agents commit nothing. The documents change in the same round. PASS.

Post-design re-check: unchanged.

## Project Structure

### Documentation (this feature)

```text
specs/002-token-refinement/
├── plan.md
├── research.md
├── data-model.md            # the rename table, whole
├── quickstart.md            # how the round is checked
├── contracts/rules.md       # the rules the test holds; where the lanes meet
├── recount.md               # the measurement of 18 December 2026, by file and line
├── studio-values.md         # delivered by lane G
├── studio-icons.md          # delivered by lane G
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
tokens/
├── scales.tokens.json, type.tokens.json, theme.light.tokens.json, theme.dark.tokens.json   # the roles
├── vocabulary.tokens.json                                                                  # unchanged
├── palette.config.json, palette.tokens.json                                               # descriptions
└── <element>.tokens.json × 40                                                              # nested, re-pointed, described
src/
├── color.ts                         # the new pairs of the contrast gate
└── components/<element>.css, <element>*.component.kdl
scripts/
├── check.mjs                        # the palette step of an app's override
├── theme.mjs                        # descriptions on an app's palette
└── palette.mjs                      # NEW, a few lines: descriptions after the generator
test/
├── rules.test.ts                    # NEW
└── check.test.ts, theme.test.ts     # extended
dev/density.html                     # NEW: the index under the studio's two values
specs.md, manual.md, guide.md, README.md, decisions.md, CHANGELOG.md, package.json
figcraft/insufferable.figcraft
```

**Structure Decision**: the existing layout. An element's family is three files with one name, its tokens, its
stylesheet and its component files, so a lane that owns a set of elements owns a set of files nobody else opens.
The roles and the documents are shared by all, so they belong to the integrator, before and after the lanes.

## Phase 0: Research

See [research.md](./research.md). Every unknown the specification left to the plan is resolved or named as open.

## Phase 1: Design

See [data-model.md](./data-model.md), [contracts/rules.md](./contracts/rules.md) and [quickstart.md](./quickstart.md).

## Lanes for parallel implementation

Three stages. The first and the last are the integrator's, alone. Between them seven lanes run at once, each on
its own files, in a worktree of its own cut from the ground's commit; each ends with the build and the tests it
can run green, and hands back a patch and a list of the document lines its changes make stale.

### Before the lanes: the ground

The integrator, in order:

1. Moves `@toghen/postcss` and `@toghen/lib` to the current release; builds; compares the sheet.
2. Keeps a copy of the built stylesheet and two pictures of the demo index, light and dark: the baseline.
3. Adds the new roles beside the old ones: the measures, the three durations and the easing, the two type styles
   under their new names, `text.disabled`, `fillDeep`, `sunk`, `okTint`, `pasteboard`, `radius.0`, `border.0`,
   `size.icon`, the `ring` group, `typography.code`. Moves the two readers of `size.measure`, which becomes a
   group. Adds the new pairs to the contrast gate and passes it in both schemes.

### The lanes

| Lane | Owns | Delivers |
|---|---|---|
| A, controls | the token file, the stylesheet and the component files of button, field, choice, segmented, listbox, link, slider, count, tag, chips | their groups nested and re-pointed to the new roles; their violations fixed; no role read from a stylesheet; every group described; the ring read from `ring` |
| B, overlays | the same three for dialog, drawer, popover, tooltip, toast, menu, combobox, callout | the same; the dialog's four variants as plain subgroups; the easing on the drawer and the toast; the three option groups reading the same padding and ring |
| C, structure and data | the same three for shell, tree, tabs, table, toolbar, properties, choices, log, status, disclosure, divider | the same; the logical keys; the pane head at the control height; the shell's four kept roles given their reason |
| D, the occasional | the same three for calendar, pagination, breadcrumb, card, avatar, skeleton, empty, progress, spinner, meter, icon | the same; `breadcrumb.page`; the skeleton's second rule removed |
| E, the rules | `test/rules.test.ts` (new), `scripts/check.mjs`, `test/check.test.ts` | the eleven rules of the contract, each proved by a token that breaks it; the palette step of an app's override |
| F, the palette's words | `scripts/palette.mjs` (new), the `palette` line of `package.json`, `tokens/palette.config.json`, `tokens/palette.tokens.json`, `scripts/theme.mjs` | a description on every family and step of the palette, and on an app's generated one |
| G, the studio's maps | `specs/002-token-refinement/studio-values.md`, `studio-icons.md` | each of the studio's custom properties and raw values beside a token, an override or "dropped"; each of its icon names beside Tabler's or "the studio's own SVG". It reads the studio and writes nothing there. |

Lane E's test fails on today's tokens: that is expected, and it is green only after the integration. Lanes A to D
each build the whole stylesheet, so each sees the others' files but opens none.

### An adversarial check, per lane

A second agent, given only the lane's diff, the rename table and the baseline, tries to prove the lane wrong: it
builds, compares the sheet with the baseline and lists every line that differs and is not in the table; it looks
for a group named a vocabulary word, a component file that still names an old path, a description that repeats
its path. Its findings go back to the lane once.

### After the lanes: the integration

The integrator, in order:

1. Removes the old roles. The build names any reader left.
2. Runs the rules test without an exception; reads the list of what is declared and never read, and for each
   entry reads it, removes it or leaves it as a step of the ladder.
3. Writes `dev/density.html` and looks at it.
4. Compares the built sheet with the baseline against the rename table, and the demo index with the two pictures,
   light and dark, and right to left.
5. Builds the example app from its config.
6. Writes the documents: the token tables and the vocabulary's rules in `specs.md`, the override lists in the
   guide and the manual, the ruling in `decisions.md` with what was checked and what was not, the changelog's
   table under 0.3.0.
7. Runs the FigCraft dry run, then the sync once, counts the variables made and left behind, and deletes the
   leftovers.
8. Sets the version to 0.3.0. Reports to the author. Commits nothing.

## Open at this plan's gate

1. **The platform's parts nest too**, against the letter of ruling 3.
2. **A description per group, not per leaf**, against FR-013.
3. **`breadcrumb.page`, `button.icon`, `toast.region`, `avatar.stacked`, `ring`, `motion.medium`**: six names not
   in the table ruled at the specification's gate.
4. **The placeholder moves to `text.2`**: the one visible change no ruling names.
5. **Two fixes in the neighbours, the author's**: the letter spacing in Toghen's stylesheet writer; the headless
   start in `@toghen/figma`.

## Complexity Tracking

| Deviation | Why | Simpler alternative rejected because |
|---|---|---|
| A wrapper named by `FIGCRAFT_CLI`, kept outside the repository, to run the sync | the sync does not start against the current `figcraft-cli` | waiting for the neighbour's fix would leave the library a release behind the tokens |
