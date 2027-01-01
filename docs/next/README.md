# The next insufferable

A plan for the sessions after [The page that is already finished](../essays/the-page-that-is-already-finished.md). Written against `cda1976`, 26 December 2026. The package says 0.5.5. The [worked table and dialog repair](../../decisions.md#a-table-that-is-worked) came after that release.

**Start with [What the next key means](what-the-next-key-means.md).** It argues for a particular kind of completeness. A person should be able to read an unfamiliar page in the source, operate it by an acquired habit and change its character without learning a second way of writing the page. These are three tests of the same design.

## The order of work

| Phase | Read | Leave for the next person |
| --- | --- | --- |
| 1. Find the work people do | [The map](1-map.md), then [Semantic recipes](1-recipes.md) | A map of tasks, including the ones the kit should decline, and a checked recipe for each distinct interaction |
| 2. Read the kit against the recipes | [One plan per element](2-elements.md) | A disposition for every element and gap, an illustrated change plan where one is needed, and the decisions that affect more than one |
| 3. Settle the technique, then build | [What a theme can change](3-theme.md), then [The parallel refactor](3-refactor.md) | An exercised theme contract and a short technical creed, then the integrated changes with their checks, drawings and documents |
| 4. Put the pieces together | [Repairs and the documents](4-consolidation.md) | Reproduced defects closed or accounted for, examples a stranger can use, and an honest account of where they work |
| 5. Finish the house style | [Ultramarine in use](5-ultramarine.md) | A base theme judged in working tools, and evidence that another app can still make it its own |

The map, recipes and element questions here give the first workers something to challenge. They are a start on the research. A link to a pattern proves neither that the pattern fits nor that the implementation passes. This directory proposes work. It makes no ruling, including on the five suggestions at the end of the earlier essay.

## Where to resume

As of 31 December 2026 the [study](../../specs/006-next-key/README.md) has completed Phases 1 and 2, and Phase 3 is built and not released, nor is the FigCraft library synced. Phase 4, [the consolidation](4-consolidation.md), is done: [its evidence](../../specs/006-next-key/notes/phase-4-evidence.md) says what was tried, what was mended and what nobody has tried. [Phase 5](5-ultramarine.md) is next. Read the [fifteen rulings](../../decisions.md#the-next-key-fifteen-rulings) and [the review before Phase 3](../../specs/006-next-key/reviews/5-before-phase-3.md). The [theme contract](3-theme.md) came first in Phase 3: it is [written for colours](../../specs/006-next-key/theme.md), with [two rulings of its own](../../decisions.md#the-colours-an-app-ends-with-two-rulings), and built with [the rest of wave 0](../../specs/006-next-key/notes/wave-0-handover.md). [The pilots](../../specs/006-next-key/notes/wave-1-handover.md), the slider and the table, are built too, and so are [wave 2](../../specs/006-next-key/notes/wave-2-handover.md), the native controls, the button and the tree, and [wave 3](../../specs/006-next-key/notes/wave-3-handover.md), what stood on them: the shell, the property rows, the icons, the combobox and the list box, and [wave 4](../../specs/006-next-key/notes/wave-4-handover.md): `hidden`, the ring in forced colours, the layers, the news and the places. [Wave 5](../../specs/006-next-key/notes/wave-5-handover.md) brings the tabs, code that folds, the chips, and a toast with nothing to press. [Wave 6](../../specs/006-next-key/notes/wave-6-handover.md) lets the arrows find what is unavailable. [Wave 7](../../specs/006-next-key/notes/wave-7-handover.md) gives every made-up name a free one and marks the contrast pairs that are now gated. [Wave 8](../../specs/006-next-key/notes/wave-8-handover.md), the close, adds a test for what a reader copies, reads the recipes against the finished kit and says what is left. [The study’s tasks](../../specs/006-next-key/tasks.md) hold the actual pilots and waves.

## The original brief for Phase 1

> Read the essay and the first phase in this folder, the [principles and contract](../../specs.md#principles) and, where present, the local Spec Kit constitution in `.specify/memory/constitution.md`. Record the revision you find and what changed since this plan. Take the integrator's seat. Begin with the map. Give separate readers the families in the map, then have another reader try to get by with less. Return one account of the tasks, the recipes, the evidence and the questions that would change public HTML. Stay in research until that account stands up. Do not start a component rewrite from a row in a table here.

Keep the resulting work together in the next available numbered [Spec Kit folder](../../specs/) (`006` is free at this writing). Use its research, contracts, plan and tasks to hold the findings, with relative links to the studies and the revision checked. A recipe has a name in ordinary language. Link to it wherever it is needed. A component plan can be a section with a stable heading. A small decision can take a line. Avoid generating forty copies of the same preamble.

At each handoff leave the revision, the work accepted, evidence and its limits, outstanding choices with a recommendation and the next task that can be picked up independently. If a later observation disproves a recipe, go back and correct that recipe and find every plan that used it. The integrator keeps this index. The author rules on changes to the principles and public contracts. Record rulings in [decisions](../../decisions.md) and keep the [specifications](../../specs.md) current. Leave commits, publication and changes in neighbouring projects to their own instructions.

## What to bring forward

| Earlier work | What it gave us | What to read with it |
| --- | --- | --- |
| [An app's wiring](../../specs/001-app-wiring/research.md) | Why the app gets a readable resolver, an ordered overlay and a prefix | [The guide](../../guide.md), [the prefixed app](../../examples/app/index.html) and [the shadow proof](../../dev/shadow.html) |
| [Refining the tokens](../../specs/002-token-refinement/recount.md) | A count made before changing the vocabulary, and a way to make the findings executable | [Eleven rules](../../specs/002-token-refinement/contracts/rules.md), [studio values](../../specs/002-token-refinement/studio-values.md) and [icons](../../specs/002-token-refinement/studio-icons.md) |
| [The basic components](../../specs/003-basic-components/contracts/standard.md) | A page to try, a document to copy from, and tests for their agreement | [Button](../../src/components/button.md), [its page](../../dev/button.html) and [the tests](../../test/standard.test.ts) |
| [Ultramarine](../../specs/004-ultramarine/plan.md) | A design position and a precedent for parallel work | [What actually shipped](../../decisions.md#ultramarine), including the attractive ideas that failed on a real page |
| [Quince notebook](../../specs/005-quince-notebook/plan.md) | A whole task, measured failures and temporary trials | [The study](../../specs/005-quince-notebook/study.html), [the existing demo](../../dev/demo.html) and [the studio](../../dev/studio.html). Keep the three distinct |
| [The worked table](../../decisions.md#a-table-that-is-worked) and [the essay](../essays/the-page-that-is-already-finished.md#what-this-means-for-insufferable) | A real application forced a keyboard decision. A writer asked what the page says before that keyboard arrives | [The element contract](../../decisions.md#the-element-contract) and [the manual](../../manual.md). Some choices in the table are built and still await a ruling |

Older plans describe their own ground. A dated measurement belongs to the revision, engine and task it measured. In particular, a three-engine trial of one study cannot answer for the entire catalogue.
