# Phase 3, then · The parallel refactor

Take the working arrangement from [Ultramarine](../../specs/004-ultramarine/plan.md#how-the-work-runs). One integrator holds the whole design. A group of mid-capability implementation agents gets small, complete assignments. A fresh reader checks the integrated result. Start only after the [theme work](3-theme.md) has settled the choices they would otherwise make independently.

## The technical creed to ratify

The [eleven principles](../../specs.md#principles) and [element contract](../../specs.md#the-element-contract) govern. These are proposed instructions for applying them. Incorporate the actual Phase 2 rulings before distributing this page.

1. Write the passage, question or action first. Prefer the native content model, the name a visible label already gives and the behaviour the browser already owns. Check implicit roles in context. A custom role earns its keyboard, focus and state on the same day.
2. Remove an anonymous wrapper if its job goes away. A remaining neutral group must have a reason someone can point to, such as a row on a subgrid. Give a repeated distinction one intelligible name at the narrowest useful boundary. Keep the kit's existing scoped variants. No utility strings, state classes, encoded attribute languages or kit claims on the app's `data-*`.
3. Let selectors express facts and relationships. State the content change that would break them. Bound an element's reach in a nested example. Verify stylesheet, token spelling and script agree on which descendants belong to it.
4. Keep one authority for each fact. The browser keeps form values, focus and the top layer. The app supplies content, language and policy. Attributes express choices, and the element derives consequences. Keep ARIA visible in the DOM. Private bookkeeping needs a reason and a lifetime.
5. Keep the light DOM in the app's tree. Resolve references there. A non-bubbling `command` can be heard in capture at that root. Exercise the default and cancellation, including from the keyboard. Leave value interactions their established `input` and `change` paths. Check [the command vocabulary](../../src/commands.ts) before proposing a new verb.
6. Make the unenhanced result and the moment of upgrade deliberate. Preserve typed values and author-supplied relationships. Show what survives a disconnected element, a missing target and a re-render. Use the approved answer to each of the essay's proposals.
7. Keep structure in the sheet, choices in the tokens and exceptions to the house style in the app. Follow the [token rules](../../specs/002-token-refinement/contracts/rules.md), logical direction, app prefix and layer order. Check actual generated selectors, computed states and drawings.
8. Change the specimen, element document and checks with the code. Give the integrator the exact shared prose or shared edit needed in the same round. Leave the smallest working change. Preserve what the plan marked out of scope.

## Prepare a common starting point

The integrator records the base revision, relevant local changes, dependency versions, the three command results and the control specimens. Put a link to each approved component plan beside its owner, dependencies, exact files, independent reviewer and status. Include files reached indirectly, such as paired drawings and shared token groups. Only one writer per file at a time.

The integrator owns the root documents and archive, resolver, vocabulary, scales, roles, contrast pairs, shared helpers and tests, registry and exports, build, base and import order, demo frame, integration pages and FigCraft library. A worker can own a specifically assigned edit to one of these while other work on that file waits. An unexpected shared requirement goes back with a reproduction, suggested change and affected neighbours.

Use separate worktrees for independent workers. A worktree starts at a commit. If the agreed foundation is still uncommitted, supply its reviewed diff and new files explicitly to each dependent checkout and verify the same inputs before starting, or run dependent edits serially on the integrated tree. Do not have a worker infer missing decisions. Collect each worker's own changes separately from the foundation. Keep the work uncommitted for the author, as in the Ultramarine plan and the local Spec Kit constitution.

## Proposed order

Reorder from the actual Phase 2 dependencies. Each wave includes only approved changes. Leave sound elements alone.

| Wave | Independent assignments where files allow | What to see before proceeding |
| --- | --- | --- |
| Common ground | Integrator settles cross-cutting changes. Pilot one native case such as the long button and one composite such as table membership | Reproduce, implement, review and integrate both. Test the scope limits together. Adjust the assignment size if the workers had to guess |
| Native controls and small parts | Field and listbox, choices and segmented groups, links and navigation, icon and count, kbd and tags, readings of progress and capacity | Ordinary form, narrow label, long translation, real submission and reset, compact toolbar. Keep spinner and progress together |
| Composites | Tabs, tree, combobox, calendar, table, menu and toolbar in separate assignments as dependencies permit | No shared keyboard edit in flight. Test controlled refusal, mutation, child key ownership and a second instance. Serialize related edits to the table |
| Compositions | Shell with splitter, properties with conflict, dialog with drawer, popover and tooltip, messages and loading, document surfaces and lists | Narrow studio, notebook entry and correction, nested overlays, disappearing focus targets and delayed content |
| Missing work | One assignment for each accepted gap that now has its prerequisites | Show why composition alone failed, then demonstrate the smallest shared answer in the original task and an independent use |

## Give each worker this brief

> At revision … implement only the agreed change to … . The user is trying to … . Read the linked recipe, earlier ruling, component plan, approved creed and theme contract. You own … . Your neighbouring cases are … . Reproduce … first. The markup and behaviours that must survive are … . The decision already taken is … . Leave … untouched. If the case fails for a different reason, send evidence to the integrator before widening the edit. Return the patch including new files, the user-visible difference, checks run with results, what you could not check, and any shared edit needed. Leave history and publication alone.

Fill in every blank. For example, the [row membership plan](2-elements.md#which-box-selects-the-row) can be assigned after the ambiguity about the first column is resolved. “Improve table accessibility” cannot.

Integrate in dependency order. Inspect the patch, include the matching shared edits, run `pnpm build`, `pnpm typecheck` and `pnpm test`, and repeat the composition check after each wave. A false assumption affecting several workers stops the affected assignments. Correct it once, update their plans and repeat the failed case. Hand [Phase 4](4-consolidation.md) the integrated diff, per-task evidence and unresolved risks. The independent reviewer starts from the tasks and the running result before reading the workers' explanations.
