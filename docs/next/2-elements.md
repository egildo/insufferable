# Phase 2 · One plan per element

Start with the checked [recipes](1-recipes.md) and the disputed answers from [the map](1-map.md). The first question for each element is whether we should change anything. Preserve a solution that already gives the right answer. Say what would break it.

## Count the work again

Use the method of [the token recount](../../specs/002-token-refinement/recount.md). Compare the [groups from the basic components study](../../specs/003-basic-components/data-model.md), [imports](../../src/index.css), [custom element names](../../src/elements.ts), [specifications](../../specs.md#elements), [resolver](../../tokens/insufferable.resolver.json), [components](../../src/components/), [pages](../../dev/) and [package exports](../../package.json). At `cda1976` there are 40 component sheets, 42 element documents, 11 registered names in the prefix list and 55 component drawings. Several drawings describe parts. The splitter shares the shell's page and sheet. The spinner shares progress. The special document and page checks cover 22 basics. Count by name and account for differences.

Divide the following readings among investigators. Each returns a plan for each name, including a reasoned “keep” where appropriate. The questions are leads for investigation. The evidence may dispose of them. A second reader covers gaps with no file to find. The integrator joins shared questions such as form behaviour, membership of nested composites and when to offer an action.

## Questions to take to the source

### Text, actions and choices

Bring [the native elements](../../decisions.md#the-four-native-elements), [variants](../../decisions.md#a-variant-is-a-class), [the standard](../../specs/003-basic-components/contracts/standard.md) and [the Quince failures](../../specs/005-quince-notebook/plan.md#evidence-from-the-study-session).

| Element | Experiment or distinction to settle |
| --- | --- |
| [Link](../../src/components/link.md) | Open in another tab, follow a fragment, copy the address. Can a link made to resemble an action still make those promises? |
| [Button](../../src/components/button.md) | Measure a translation and unbroken word beside icon and count. Submit inside a form. Compare busy, pressed, disabled and ARIA-disabled by keyboard and pointer, including forced colours |
| [Icon](../../src/components/icon.md) | Remove the font. Inspect the name of the containing control, decorative duplication and behaviour under another prefix |
| [Kbd](../../src/components/kbd.md) | Read a chord without styling. Check platform-specific wording and whether the advertised shortcut actually works in the host app |
| [Field](../../src/components/field.md) | Correct the invalid weight in the demo. Separate a native constraint from an app error. Test labels by containment and by reference, long hints and read-only copying |
| [Choice](../../src/components/choice.md) | Submit a checked switch. Compare immediate effect with a deferred setting and a mixed checkbox. Check the name stays stable |
| [Segmented](../../src/components/segmented.md) | Submit and reset the group. Try a long translated label with a hidden legend. Check that the question survives |
| [Choices](../../src/components/choices.md) | Separate the answer's name from its explanation. Click the explanation, read the label and inspect the submitted value |
| [Listbox](../../src/components/listbox.md) | Repeat the narrow Firefox and WebKit case from Quince with long options. Keep the requested native row count, ring and selection |
| [Combobox](../../src/components/combobox.md) | Replace options during typing and composition. Inspect the active reference, announcements, free entry and the native field after disconnect. Read [the original decision](../../decisions.md#the-combobox) |
| [Slider](../../src/components/slider.md) | Compare exact numeric entry with approximate adjustment. Test step, bounds, direction, displayed units and commit events |
| [Calendar](../../src/components/calendar.md) | Compare an inline month and a form field. Trace month and year keys through cancellation. Decide how to represent useful content before upgrade |

### Documents, navigation and records

Read [the first tabs](../../decisions.md#the-first-element-tabs), [the earlier line around tables](../../decisions.md#the-rest-of-the-common-components-the-third-slice), [the later change](../../decisions.md#a-table-that-is-worked) and [the notebook](../../specs/005-quince-notebook/plan.md).

| Element | Experiment or distinction to settle |
| --- | --- |
| [Breadcrumb](../../src/components/breadcrumb.md) | Put two navigation landmarks on the page. Verify names, current location, order and what the separators contribute to speech |
| [Pagination](../../src/components/pagination.md) | Try the unavailable previous link on page one by keyboard, mouse and context menu. What does its `href` still do? |
| [Disclosure](../../src/components/disclosure.md) | Compare an independent passage to a named exclusive group. Test Find, fragment travel and paper with a closed passage |
| [Tabs](../../src/components/tabs.md) | Run [the three versions of Pantry](1-recipes.md#choose-a-place-an-answer-or-a-view). Preserve remote panels in the same root, counts, app refusal and the scrolled strip |
| [Table](../../src/components/table.md) | Separate membership, sort capability and grid travel. Use the worked plan below. Retain the plain table proof |
| [Card](../../src/components/card.md) | Move the same content between list and grid and under a different heading level. Decide whether it warrants an article, section or neutral group. Preserve opt-in joining |
| [Divider](../../src/components/divider.md) | Distinguish a change of topic, a menu separator and a hairline between rows. Remove the stylesheet and read again |
| [Empty](../../src/components/empty.md) | Distinguish first use, filtered results and failed load. Check heading level and whether the proposed next action can actually work |
| [Avatar](../../src/components/avatar.md) | Compare initials and a missing image, alone and beside a written name. Count how often the person is announced |
| [Tag](../../src/components/tag.md) | Read a kind beside a tree node. Decide when a passive label has become an action. Verify type-ahead by the node's own name |
| [Count](../../src/components/count.md) | Try zero, plural and changing counts in a narrow button and tab. Compare name changes with a separate announcement |
| [Chips](../../src/components/chips.md) | Remove a middle item and the last item, then refuse removal. Who chooses the next focus when the app rewrites the list? |

### Editing and interruption

Bring [the rows](../../decisions.md#the-rows), [the tree](../../decisions.md#the-tree), [the narrow shell](../../decisions.md#the-narrow-shell), [the studio](../../decisions.md#the-conflict-notice-and-the-studio-benchmark) and [the general dialog](../../decisions.md#the-general-dialog).

| Element | Experiment or distinction to settle |
| --- | --- |
| [Shell](../../src/components/shell.md) | Narrow the window with focus in a pane. Reconcile dock state, hidden panes, light dismissal, widening and reading order |
| [Splitter](../../src/components/splitter.md) | Resize from each side by pointer and keyboard. Collapse, restore, remove the pane and cross the narrow breakpoint. Compare value and measured size |
| [Tree](../../src/components/tree.md) | Collapse an ancestor, filter away the focused child and refuse selection. Preserve the document caret, meaningful names and distinction between looking and choosing |
| [Properties](../../src/components/properties.md) | Add and remove a unit, reset, hint and conflict. Check the label relation, shared columns and the difference between clearing a value and omitting a declaration |
| [Toolbar](../../src/components/toolbar.md) | Compare dock and editing toolbar. Verify one entry, movement without activation, the pressed or expanded attribute after refusal and arrows needed by children |
| [Menu](../../src/components/menu.md) | Compare opener exposure, disabled items and focus return with [the menu recipe](1-recipes.md#open-a-list-a-menu-or-a-question). Follow an action into a dialog |
| [Popover](../../src/components/popover.md) | Compare a glance with a task. Test opening and dismissal without script, source order, anchor placement, nested popovers and return |
| [Dialog](../../src/components/dialog.md) | Submit, cancel, remove the opener, and scroll the longest form. Verify the repaired footer with and without a wrapping form |
| [Drawer](../../src/components/drawer.md) | Compare modal and non-modal use, both edges in RTL and a last focused field under the footer. Check whether the background is truly available |
| [Tooltip](../../src/components/tooltip.md) | Compare native interest and the temporary fallback. Keep any existing description. Test Escape, hover continuity, zoom and operation without a hint |

### Feedback and time

Read [the small parts](../../decisions.md#the-small-parts), [the second slice](../../decisions.md#the-element-prefix-declared-once-and-the-second-slice) and [Ultramarine](../../decisions.md#ultramarine). Map each to [the reporting recipe](1-recipes.md#report-explain-or-give-a-way-back).

| Element | Experiment or distinction to settle |
| --- | --- |
| [Callout](../../src/components/callout.md) | Compare a note present at load and a conflict arriving during editing. Verify urgency and association with the field |
| [Status](../../src/components/status.md) | Compare the mark alone with one beside its word. Check duplicate speech and distinguish kinds with colour removed |
| [Toast](../../src/components/toast.md) | Deliver two messages while typing. Find Undo by keyboard. Pause, dismiss and recover after the transient message goes |
| [Log](../../src/components/log.md) | Read history in order, then append lines while inspecting an old entry. Decide what merits a live announcement |
| [Progress](../../src/components/progress.md) | Compare zero to absent value, completion and failure. Verify name, numeric equivalent and what is announced |
| [Spinner](../../src/components/spinner.md) | Compare decoration and the sole cue of pending work. Stop motion and keep the button's name and width |
| [Meter](../../src/components/meter.md) | Compare capacity, remaining amount and progress. Check bounds, units, labels and what remains legible at either limit |
| [Skeleton](../../src/components/skeleton.md) | Replace placeholders with real lines, then simulate failure. Verify geometry, busy state cleared and no focus inside hidden decoration |

## The plan a worker needs

For each change, supply the following in the numbered study. Link common material once and identify the particular rule it supplies. A worker should be able to quote the reason for an edit and demonstrate it.

- **Case and evidence.** Name the user, the task, recipe, dated ruling, live specimen, measured failure or cost and smallest reproduction. Cite specific sources from Phase 1. Mark a hypothesis as such.
- **Before and after.** Give copyable HTML, DOM after upgrade, focus and event trace, relevant selector and token paths, and an alternative considered. Separate what the app writes from what the element derives. Record compatibility for existing markup, omissions and migration if necessary.
- **Edit order and ownership.** Name the exact files and shared dependencies. Include CSS scopes elsewhere, token spellings, KDL parts, page, element document, relevant root documents and checks. State what stays alone. Indicate the upstream decision that would invalidate the plan.
- **Proof and exit.** Give a failing case first, the expected result, a negative control and a composition test. Include environment requirements, remaining risk, a way to back out the change, and the decision still needed, if any. Mark the work ready, waiting on a named decision, keep, compose, app-owned or deferred with a reason.

## Which box selects the row?

**Scope proposed for one worker.** Reproduce the [notebook finding](../../specs/005-quince-notebook/plan.md#evidence-from-the-study-session) against the current [table page](../../dev/table.html). Use two rows like this in a table with a labelled header checkbox. Give the second row a different name.

```html
<tr>
  <td><input type="checkbox" aria-label="Select Champion"></td>
  <th scope="row">Champion</th>
  <td><label><input type="checkbox"> Reserved</label></td>
</tr>
```

**Before.** [The module](../../src/components/table.ts) collects enabled boxes throughout the bodies, and any checkbox change in a header can trigger bulk work. [The tint](../../tokens/table.tokens.json) and [the bar](../../src/components/table.css) look in the first cell. A nested table in that cell can satisfy a descendant selector. The new grid logic also searches for controls. Reproduce each issue separately. A failure of selection does not authorise a rewrite of navigation.

**Proposed after.** Keep the markup above. Define the row box by its first cell and owning table, and the bulk control by its own header boundary. Define how a label around an input is treated. Compare that convention with explicit opt-in for a table whose first column already contains independent flags. Inspect existing consumers before narrowing what counts. Do not silently commandeer the first of several boxes. Have the author settle ambiguity and compatibility. Use native checkedness for the mark and native indeterminacy on the bulk box. The app owns the meaning of Reserved.

**Order.** First add the counterexample to the specimen. Then align membership in the header lookup, collection and change handler. Check the selection spelling and marker against that definition, including nested tables. Check what happens when the app sets the property without a change event. Preserve sorting and controlled commands. Update [the document](../../src/components/table.md), compare [table](../../src/components/table.component.kdl) and [cell](../../src/components/tablecell.component.kdl) if the drawing changes. Keep this diff separable from any sort or grid decision.

**Expected results to agree before implementation.** With two eligible rows, one checked gives mixed, both give checked, neither gives clear. Toggling Reserved changes none of those results and never paints a row. Select all leaves Reserved, disabled choices and inner tables alone. A disabled checked row can remain visibly chosen. Decide the empty eligible set explicitly. Repeat with two bodies, a second header box, a row replacement and a sort, with and without grid. Leave a runnable check for new logic and a browser trace of checked properties, tint, marker, header and focus. Revert the isolated change if an existing selection convention cannot be migrated safely.

## Decisions for the integrator

Revisit all [five suggestions](../essays/the-page-that-is-already-finished.md#five-ideas-worth-taking) explicitly. Record adopt, amend, decline or investigate further, and why.

1. Compare generating dependent controls with a useful authored action and with hiding until ready. Include sort, bulk selection and tabs. A CSS-only guard has a revealing failure when CSS is absent. The essay's `data-sort` sketch conflicts with the kit reserving `data-*` for apps.
2. Trial headed panels separately from search and reveal. The latter can change the controlled contract.
3. Keep the form question and the inline month question apart. A native date input answers only one of them.
4. Try the letter and paper tests before extending [the standard](../../test/standard.test.ts). Decide which results have to hold for an editor, which for a document.
5. Check heading guidance in card, dialog and empty, and switch guidance in choice. Start with copyable examples in their page context.

Bring the [built but unsettled grid choices](../../decisions.md#a-table-that-is-worked) separately, especially multi-control cells, disabled navigation, selection announcements and header travel. Add gaps with no existing element to the same decision list. Require a native or composed counterproposal, demand evidence and an owner for any new behaviour. Hand [Phase 3](3-theme.md) a dependency order, shared decisions and an explicit list of which plans can run together. No unassigned gap should disappear merely because it has no stylesheet.
