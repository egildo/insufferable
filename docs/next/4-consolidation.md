# Phase 4 · Repairs and the documents

The unit of review is now the task. Two excellent components can disagree about who handles Escape. A perfectly readable example can become a dead end when copied into a form. Give the first pass to someone who wrote none of the changes.

## Look for disagreements

| Start here | Try to break it | Preserve as evidence |
| --- | --- | --- |
| [Quince study](../../specs/005-quince-notebook/study.html) and [demo](../../dev/demo.html) | Start with 5 kg selected, select all 12 kg, reject 9 kg, add 1.5 kg, check 13.5 kg in store and 12 kg still selected. Sort, cancel and return to the note | The totals, corrected error, selected rows, truthful sort, focus and retained note. Identify which behaviour the integrated demo actually implements |
| [Studio](../../dev/studio.html) | Follow the selected paragraph while exploring a sibling, change a declaration, encounter a conflict, narrow a pane, open another and return | Focus versus selection, the words heard with the field, visibility of the reset and work that remains illustrative |
| [Records](../../dev/table.html#worked) | Sort with a row chosen, traverse the header, remove a focused row, replace a control and remove all rows. Repeat after moving focus outside | A short event and focus trace. Check the grid never takes focus back from another task |
| [Form and dialog](../../dev/dialog.html) | Submit by Enter, refuse, correct, cancel, discard the opener. Try a menu opening a dialog, and a field with suggestions inside one | The single owner of each key, next focus, scroll position and accessible name. Inspect the last ring under the footer |
| [Prefixed app](../../examples/app/index.html) and [shadow proof](../../dev/shadow.html) | Build in a clean consumer directory. Exercise commands in capture, cancellation, ids, icons, native controls, colours and fonts | The author HTML that worked, registered names, command target and source, computed values, and any leaked styling |

Also copy the smallest example from each changed document into a plain page with only its documented imports. Try it twice in the same tree with unique ids. Delay the module, omit it, remove CSS separately, enlarge text and print the passages meant to be kept. A page inside the demo frame can be borrowing help the reader will never receive.

## Check the limits of the claim

Run `pnpm build`, `pnpm typecheck` and `pnpm test` from the root. Preserve the smallest failing check for each repaired piece of logic. Use [the existing tests](../../test/) for their actual scope. A pure movement test cannot see a clipped ring. A DOM snapshot cannot attest to an announcement.

- Run changed pages and the compositions above in Chromium, Firefox and WebKit. Begin with ordinary desktop use. Repeat the narrow cases at 320 and 390 CSS pixels in both directions. Check long translated text, 200% zoom and reflow at the equivalent of 320 CSS pixels. Measure page overflow separately from intentional local scrolling.
- Exercise the risky combinations, including compact plus RTL, dark plus terracotta, large text plus sticky footer, busy plus reduced motion, selection plus forced colours and delayed script plus typing. Compare real keyboard and pointer actions. Test a touch path and a non-drag path for dragging.
- Inspect computed name, role, description, relationships and state before and after the key step. Seek real assistive technology coverage for the changed composites, for example VoiceOver with Safari and NVDA with Firefox. Record the task, what was announced and whether it could be completed. Separate installed Safari from a WebKit run, physical touch from emulation and a real high contrast environment from a simulation.

Keep one evidence table with task, revision, environment and version, steps, expected, observed, disposition and link to reproduction. Mark untested cases explicitly. Prioritise loss of work, inaccessible tasks and untrue state, then failures under composition, then documentation drift. Reduce a defect to a specimen, repair the owning layer, rerun both specimen and original task, then recheck its neighbours. Return a faulty premise to [the recipe](1-recipes.md). Record any accepted limitation and who made that decision.

## Give each fact one home

The workers already changed the documents beside their code. Read across them now.

| Reader's question | Home and check |
| --- | --- |
| Can I use this today? | [README](../../README.md), installation, working first example, precise browser status. Distinguish study coverage from package coverage |
| What HTML should I write? | [Manual](../../manual.md), including the alternatives in section 5, teaching listbox in section 6 and subtraction checks in section 10. Publish the useful recipe choices here or link to a maintained recipe. Keep a single authoritative version |
| How do I make it mine? | [Guide](../../guide.md), [schema](../../contracts/config.schema.json), example config and actual CLI. Confirm the scope of contrast checking and named failure cases |
| What can this particular element do? | Its document and specimen. For basics preserve the twelve headings, seven written sections, frame-derived markup, real states and token-backed measurements under [the standard](../../test/standard.test.ts). Decide separately whether to extend that standard |
| Why does the kit require it? | [Specifications](../../specs.md) hold current rules. [Decisions](../../decisions.md) keep dated alternatives, checks and limits. Preserve earlier anchors and add a status note when a ruling supersedes one |
| What changed for an existing app? | [Changelog](../../CHANGELOG.md) and migration examples for changed markup, tokens, events or behaviour. Keep [the document index](../README.md) navigable |

Compare KDL bindings and computed browser results. Use the [FigCraft script](../../scripts/figcraft.mjs) with `pnpm figcraft --dry-run` and inspect drift, fonts, skipped styles and generated icons. Keep a single integrator for the library. Verify any authorised sync on a copy first and ask the next plan what remains to change. Record deliberate differences between a drawing and a browser. Keep the distinction between the existing library and the [planned datasheets](../../decisions.md#the-figcraft-datasheets).

Hand [Phase 5](5-ultramarine.md) stable tasks, comparison states, known limitations and the evidence table. An unresolved loss of focus belongs here even if a different border would make the screenshot nicer.
