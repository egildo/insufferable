# Phase 1 · What people come to do

First make the map. Only then divide up the [recipes](1-recipes.md). Start from what a person is trying to accomplish, even where we have a very good element already. “Dropdown” could put five readers to work on five different problems.

There is a precedent. The [first survey of common components](../../decisions.md#the-missing-common-components-first-slice) compared Open UI and APG in October. It led to [a second set](../../decisions.md#the-element-prefix-declared-once-and-the-second-slice), [a separate investigation of suggestions](../../decisions.md#the-combobox) and [a third set](../../decisions.md#the-rest-of-the-common-components-the-third-slice). A grid was left open. In December someone arrived with enough records to need the arrows. Start by asking which other assumptions in that survey have acquired a real counterexample.

## Walk three tools

1. **Keep a notebook.** Follow the [Quince walkthrough](../../specs/005-quince-notebook/plan.md#try-one-task-all-the-way-through) in the [study](../../specs/005-quince-notebook/study.html). Weigh a selection, change it, correct a quantity, add a batch, sort, cancel, return to a note. Repeat what you can on [the demo](../../dev/demo.html). Mark which work is being done by study code, by the platform and by the kit. A pretty specimen can quite legitimately be static. A working example has to finish the job.
2. **Edit a document.** Use [the studio benchmark](../../dev/studio.html) and the [study of its values](../../specs/002-token-refinement/studio-values.md). Find a paragraph, explore siblings without selecting, change a declaration, remove the declaration, encounter a conflict, inspect a log. Mark where the benchmark only illustrates the operation. Write what the app would have to do with the document, selection, undo and save.
3. **Work a ledger.** Begin at [the grid](../../dev/table.html#worked) and [the controlled table](../../dev/table.html#ledger). Compare two amounts, follow a link, choose rows, sort, change a value in a hypothetical editable cell, lose a row to a filter. Separate today's behaviour from requests that extend it. Keep a plain reading table alongside.

Add an unfamiliar fourth use as a check on our habits. A settings page with a failed save, a reader following a long document to a footnote and back, or a search with no matches will do. Give it ordinary HTML first. Use the [prefixed app](../../examples/app/index.html) separately to catch assumptions about names and wiring.

## Divide the reading

Give each reader adjacent rows, keeping the near neighbours together. Read the corresponding element documents including **Not built**, the [manual on composing](../../manual.md#5-choosing-and-composing), existing specimens, and the [APG index](https://www.w3.org/WAI/ARIA/apg/patterns/). Check the [HTML index](https://html.spec.whatwg.org/multipage/indices.html#elements-3) for jobs which never appear in a widget catalogue. Other kits can suggest omissions. Their names and anatomy have no authority here.

These are leads. The middle column mixes ordinary HTML and existing kit names. The last column collects questions, including some for which the best possible result is an example in the manual.

| A person wants to… | Begin with | Draw the boundary |
| --- | --- | --- |
| Read, cite, compare, print | Headings, paragraphs, lists, definition lists, figures, captions, quotations, links, code, kbd, divider | Long prose, footnotes, tables of contents, skip links, deep links, print of folded content. Which rules belong in the base layer? |
| Find a place and get back | Landmarks, nav, breadcrumb, pagination, links, search form | Page or local view? History, current step, skip to results, previous and next, mobile navigation, route title and focus |
| Scan a collection | List, article, card, avatar, count, tag, status, empty | One link or several actions per item? Joined cards, duplicates in names, truncation, no access, no data, no matches |
| Reveal or compare passages | Disclosure, named groups of details, tabs | Independent folds, exclusive folds, tabbed views, a carousel, comparison side by side. What survives Find, Back and paper? |
| Issue or repeat a command | Button, icon, toolbar, menu, kbd | Submit, reset, toggle, split action, context menu, shortcuts, command search, disabled reasons, repeated activation while busy |
| Answer a question | Form, fieldset, legend, label, field, textarea, output | Read-only and copyable, required and optional, autofill, password reveal, file selection, help, errors, correction, reset, submission |
| Choose among known answers | Choice, segmented, choices, select, listbox | One or many, immediate switch, mixed selection, long options, select all, choices that change other questions |
| Find or enter a value | Combobox, datalist, chips, search, clear button | Arbitrary entry or strict set? Remote results, delayed replies, accents, composition input, duplicate values, removing the last filter |
| Work with quantity and time | Numeric, date and time inputs, slider, calendar, meter, progress, output, data, time | Units, locale, precision, bounds, stepper, two ends of a range, an inline month, appointments, estimates and elapsed work |
| Read and operate on records | Table, sortable table, checkboxes, grid | Sticky headers, bulk operation, edit, paging, pinned or hidden columns, treegrid, virtualisation, export, reordering without drag |
| Work in several places | Shell, named panes, splitter, drawer, tree, toolbar | Resizing and collapse, narrow windows, returning to a hidden pane, nested scrolling, multiple documents, moving across regions |
| Edit meaning and recover it | Properties, choices, text controls, toolbar, callout, log | Inherit, override, undo, redo, compare versions, discard, retry, rich text, selection restoration and conflict resolution |
| Ask, explain or interrupt | Hint, popover, dialog, drawer, disclosure | Description or essential instruction? Non-modal inspector, confirmation, destructive action, nested overlays, lost trigger, multi-step form |
| Know what happened | Status, toast, note, alert, log, progress, spinner, skeleton, empty | Pending, stale, offline, timeout, retry, cancellation, announcement rate, undo after removal, durable history |
| Use a tool in a different environment | Logical layout, language, icons, type, motion, colour scheme, density | Touch and pointer alternatives, zoom, forced colours, reduced motion, narrow width, bidirectional data, missing fonts, embedded tree |

Check the tools behind those tasks too. Who supplies the words, plural forms and keyboard labels? Where are ids made unique? Which arithmetic is already in [keys](../../src/keys.ts) or [dates](../../src/dates.ts)? How is a command heard, a value reset, an icon added, a short label translated, a contrast pair measured, a specimen drawn in FigCraft? Follow [commands](../../src/commands.ts), [the resolver](../../tokens/insufferable.resolver.json), [the build](../../scripts/build.mjs) and [the proof pages](../../dev/index.html). Record a missing example, test or authoring tool as such. A missing technique can masquerade as a missing element.

## Make the map useful

For each distinct job write a row with a concrete sentence in the user's language, its evidence and revision, the smallest adequate native answer, current kit support, who owns the remaining work, a proposed disposition and the recipe to read next. Mark **observed**, **requested** or **hypothetical**. Retain the alternative that looks similar and the observation that separates them.

| Sentence | Evidence | Adequate answer and limit | Disposition to test |
| --- | --- | --- | --- |
| “I may type a variety you have never stocked.” | [Combobox](../../src/components/combobox.md) permits it | A labelled field with suggestions. A strict choice would reject real fruit | Document the distinction and test [entry with suggestions](1-recipes.md#enter-a-value-with-suggestions) |
| “Select these records for printing. Leave their paid flags alone.” | [Quince](../../specs/005-quince-notebook/plan.md) reproduced the independent checkbox problem. Printing is a transfer of the case | Row checkboxes work individually. The bulk operation needs a definition of membership | Repair candidate for [the table](2-elements.md#which-box-selects-the-row) |
| “Decide which version of this paragraph to keep.” | [Studio conflict](../../decisions.md#the-conflict-notice-and-the-studio-benchmark) | A message, two labelled actions and an app that knows the versions | Compose. Leave merge policy and undo to the editor |

Group rows by the **decision** they share. A native answer, a published composition, a correction, a new capability, an app responsibility and a deliberate deferral are all useful answers. A gap needs a failure someone can describe. A hypothetical feature stays a question until it has a use. Give failures that lose work, exclude a way of operating or misstate a choice priority over convenience, then weigh frequency and reach.

The integrator reconciles names and overlaps before more research. Have a second reader account for each pattern in the APG index, including deliberate omissions, and each current element against the map. Ask which jobs the index misses. Hand the recipe writers the reconciled rows and the cases where two readers chose different answers. Those disagreements are the most valuable part.
