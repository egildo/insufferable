# Implementation Plan: The basic components, presented and documented

**Branch**: `003-basic-components` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/003-basic-components/spec.md`

## Summary

The 22 basic elements are brought to one standard, which the agents of the give-back will copy. A page shows an
element whole, in eight sections, inside one frame written once. A document describes it under twelve headings. A
test holds both. `kbd` becomes a keycap. The index becomes a map, the two demos one page, and the studio benchmark
stands in a shadow root.

The standard is written once, by the integrator, on one element, the button, and shown to the author. The lanes
copy it.

An element's document is a file beside its code. The author ruled it twice on 18 December 2026, the second time
with the true premise: it reverses October's "No `.md` per element: one source" in the place, and keeps it in the
rule, since a section that moves is still one text.

## Technical Context

**Language/Version**: HTML and CSS for the pages; one plain ES module for the frame; Markdown for the documents;
TypeScript 7 for the test; W3C design tokens for the keycap; Node 24 or later.

**Primary Dependencies**: none new. The pages load the built stylesheet and the built elements, as today.

**Storage**: files.

**Testing**: `node --test` over `test/*.test.ts`; the built-in browser for the pages, light and dark, left to
right and right to left; `dev/shadow.html` as the proof of the shadow root.

**Target Platform**: the browser, Chrome as the kit is checked today.

**Project Type**: library.

**Performance Goals**: none.

**Constraints**: a page forces no state. The proof of the shadow root reads the index by its structure. Three
element anchors of the specification are linked from the archive and must hold. This feature starts when the token
refinement is integrated.

**Scale/Scope**: 22 basic elements and 18 others; 40 pages, 4 of them new; 42 documents; 2 files of frame; 1 test
file of six tests; 1 new element's tokens and stylesheet; 2 new component files; 5 documents of the repository.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. Platform and W3C first**: `color-scheme` on a box draws light beside dark; `dir` draws right to left; `kbd`
  is the native element with HTML's own form for a chord; no state is imitated. PASS.
- **II. Shortest working change**: two files of frame, no element for it; one test file; the icon's drawing left
  generated; the structure and occasional pages take the frame and are not rewritten. PASS, with one entry below.
- **III. Fail loud, by name**: six guardrails, each naming the element and the file. PASS.
- **IV. One check per piece of logic**: one test per guardrail, each proved by breaking it once. PASS.
- **V. Names, not numbers**: the lanes carry a letter for the tooling, beside a name. PASS.
- **Working rules**: principle 10 changes in `specs.md` first, by the author's ruling; the October entry of the
  archive is not edited; `dev/theme.html` is removed only on his word; the agents commit nothing. PASS.

Post-design re-check: unchanged.

## Project Structure

### Documentation (this feature)

```text
specs/003-basic-components/
├── plan.md
├── research.md
├── data-model.md            # the groups, the files, what moves
├── quickstart.md            # how the standard is checked
├── contracts/standard.md    # a page, a document, the guardrails, the keycap
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
dev/
├── page.css, page.js                 # NEW: the frame
├── <element>.html × 40               # 20 rewritten to the eight sections, 16 given the frame, 4 new
├── index.html                        # a map
├── demo.html                         # the theme as a switch
├── theme.html                        # REMOVED, on the author's word
├── studio.html                       # in one shadow root
└── shadow.html                       # the proof, kept passing
src/
├── base.css                          # kbd leaves the monospace rule
├── index.css                         # imports the keycap
├── color.ts                          # the keycap's pairs
└── components/
    ├── kbd.css, kbd.component.kdl, count.component.kdl     # NEW
    ├── field.component.kdl                                 # the select and the textarea
    └── <element>.md × 42                                   # NEW
tokens/kbd.tokens.json, tokens/insufferable.resolver.json
test/standard.test.ts                 # NEW
specs.md, manual.md, guide.md, README.md, decisions.md, CHANGELOG.md
```

**Structure Decision**: an element's page, its document and its component file are its own, named after its
stylesheet, so a lane that owns a set of elements owns a set of files nobody else opens. What every element
shares, the frame, the template, the index and the repository's documents, is the integrator's, before and after
the lanes.

## Phase 0: Research

See [research.md](./research.md).

## Phase 1: Design

See [data-model.md](./data-model.md), [contracts/standard.md](./contracts/standard.md) and
[quickstart.md](./quickstart.md).

## Lanes for parallel implementation

### Before the lanes: the standard, on one element

The integrator, in order:

1. Rewords principle 10 in `specs.md`, as ruled, and moves the 41 sections of the Elements chapter to their
   files, word for word, leaving each heading with a line and a link. Nothing is rewritten in this step, so its
   diff is a move.
2. Writes the frame, `dev/page.css` and `dev/page.js`.
3. Writes the contract into `specs.md`, under "The element contract".
4. Brings the button to the standard, page and document: the model.
5. **Shows the model to the author.** The lanes start on his word, since every one of them copies it.

### The lanes

| Lane | Owns | Delivers |
|---|---|---|
| A, the controls | the page and the document of link, field, choice, listbox, segmented, count | each to the standard; count's page is new |
| B, surfaces and marks | the page and the document of disclosure, dialog, popover, tooltip, divider, callout, tag, status, chips | each to the standard |
| C, the custom elements and the table | the page and the document of tabs, toolbar, menu, icon, table | each to the standard; the full list of what each writes, reads and sends, checked against its script |
| D, the keycap | `tokens/kbd.tokens.json`, `src/components/kbd.css`, `kbd.md`, `kbd.component.kdl`, `dev/kbd.html`, `src/base.css`, `src/index.css`, the resolver, `src/color.ts` | `kbd` as the contract draws it, to the standard, its pairs in the contrast gate |
| E, the guardrails | `test/standard.test.ts` | the six tests of the contract, each proved by breaking it once in memory |
| F, structure and occasional | the page and the document of the 18 others; new pages for log and meter | each page on the frame, with no frame of its own and no colour by hand; each document with its figures corrected and a "Not built" list. Not brought to the eight sections. |
| G, the drawings | `src/components/count.component.kdl`, `field.component.kdl`, the stale comment in the button's | count drawn; the field's select and textarea drawn |
| H, the studio benchmark | `dev/studio.html` | the page in one shadow root, a scheme button that works, each block naming the studio piece it stands for, what is inert listed |

Lane E's tests fail until the other lanes are in; that is expected.

### An adversarial check, per lane

A second agent, given only the lane's files and the contract, tries to prove the lane wrong. For a page: it opens
it, in light and dark and right to left, and looks for a section that shows nothing and does not say so, a state
that is imitated, a variant missing from the table, a label that breaks its box. For a document: it reads the
element's script and stylesheet and looks for an attribute, an event or a key the document does not name, and for
one it names that the code does not have. Its findings go back to the lane once.

### After the lanes: the integration

The integrator, in order:

1. Runs the six guardrails; breaks each once.
2. Rewrites the index as a map, three groups, each section linked to its page; changes the shadow proof with it,
   and runs the proof until it passes as it does today.
3. Gives the demo the frame; removes `dev/theme.html`; corrects the four lines that name it.
4. Writes the manual and the guide: toolbar, divider, tag, count, status and `kbd` taught; the listed errors
   corrected; no promise left that the tests do not hold.
5. Writes the ruling in `decisions.md`, with what was checked and what was not, and the changelog.
6. Runs the FigCraft dry run and reports it.
7. Measures the package: the count of files and the packed size, before and after.
8. Runs `pnpm build`, `pnpm typecheck` and `pnpm test`. Reports to the author. Commits nothing.

## Open at this plan's gate

1. **The keycap's form**: a line, a heavier lower edge, the interface face; a chord as nested `kbd`.
2. **The icon's drawing stays generated**, against FR-015, which asked for a file.
3. **The structure and occasional pages take the frame only**, and are not brought to the eight sections.
4. **`dev/theme.html` is removed.**

## Complexity Tracking

| Deviation | Why | Simpler alternative rejected because |
|---|---|---|
| A gate inside the feature, the model shown before the lanes | eight lanes copy one pattern, and so will the give-back | finding a flaw in the pattern after 22 pages are written costs 22 corrections |
