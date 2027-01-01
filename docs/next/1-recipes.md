# Phase 1 · Semantic recipes

> This is the plan they were made from. The recipes are in [docs/recipes](../recipes/README.md).

A recipe answers a question an author can ask before knowing the name of an element. It should be possible to use the first half on a page that never installs insufferable. The second half says when the kit earns its place. Keep recipes independent of file assignments. “Return to the interrupted work” will be needed by more than one implementer.

These are initial readings and experiments to perform. Complete the list from [the map](1-map.md). A recipe is ready for [Phase 2](2-elements.md) when another reader can choose between the alternatives and predict the result of the experiment without consulting the implementation.

## Read the sources for different purposes

- [HTML](https://html.spec.whatwg.org/multipage/) defines content models, activation, forms, focus and defaults. [ARIA in HTML](https://www.w3.org/TR/aria-in-html/) gives implicit roles and permitted changes **on that host in that context**. [HTML-AAM](https://www.w3.org/TR/html-aam-1.0/) describes accessibility mappings. Check the [accessible name computation](https://www.w3.org/TR/accname-1.2/) before adding a second name.
- [WAI-ARIA](https://www.w3.org/TR/wai-aria/) defines roles, relationships, required states and their values. Read the actual strength of each requirement. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) supplies outcomes to check, including keyboard access, focus order and visibility, reflow, dragging alternatives, target size, status messages and name, role and value.
- [APG](https://www.w3.org/WAI/ARIA/apg/patterns/) gives interaction guidance. Keep [keyboard conventions](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/) and [names and descriptions](https://www.w3.org/WAI/ARIA/apg/practices/names-and-descriptions/) open. Distinguish recommended choices, optional keys and the choices of one example. A reference example is an experiment to study. It confers no conformance on its imitators.
- [MDN](https://developer.mozilla.org/en-US/docs/Web) helps locate APIs, limitations and compatibility evidence. An installed browser and assistive technology answer what happened in a particular environment. Record versions, date and unavailable combinations. When sources disagree, preserve the discrepancy and the smallest reproduction.

For each recipe keep the relevant section links beside the claim they support. Say where no matching APG widget exists. Avoid inventing one for a passage of ordinary HTML.

## Read a little HTML very closely

Before assigning recipes, have two readers predict the following, then check the host-language table and the accessibility tree. Pay attention to what changed in the surrounding document.

| Edit | What to look for |
| --- | --- |
| Remove `href` from [an anchor](https://www.w3.org/TR/aria-in-html/#el-a) | A placeholder loses the implicit link role and ordinary link behaviour. Adding a click listener would leave opening in another tab unresolved |
| Name a [section](https://www.w3.org/TR/aria-in-html/#el-section) with `aria-labelledby` | A generic grouping can become a region landmark. Ask if it belongs in a list of places. A heading inside a section and an accessible name for the section are separate decisions |
| Move a [header](https://www.w3.org/TR/aria-in-html/#el-header) from the page into an article | The page banner and an article's introductory material have different mappings. Reusing the element preserves that distinction without a role on either |
| Give [a select](https://www.w3.org/TR/aria-in-html/#el-select) `size="4"` | A single choice can be exposed as a listbox while still accepting one answer. Adding `multiple` changes the answer too |
| Replace text with a [data element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/data) in a table cell | A machine-readable value need not be numeric. Try a product code. [The numeric rule](../../src/components/table.css) infers an amount from a sole child element, while [the sort](../../src/components/table.ts) looks for the first typed descendant. Check which assumptions the app can honour |

Carry that last test into the notebook. Add a `time` under the variety in the same cell to save space. A date can now become the key by which “Variety” sorts. Keeping one honest piece of markup for the date and saying which fact identifies the column is a better research question than asking how to hide a duplicate on wide screens.

## What to write down

1. **The sentence and its near miss.** Give the task, a similar-looking case with another answer, and the fact which decides.
2. **The document.** Supply the smallest complete HTML in a real context, with label, heading level, id relationships, default button types and form submission where relevant. Include actual words. Read it without CSS. Explain each neutral group, class and structural assumption a selector makes.
3. **The change.** Show the DOM before definition and after enhancement. List implicit and changed roles, accessible names and descriptions, who writes each fact, how it is observed and what to remove on teardown. Check delayed definition, missing targets and replacement while in use. State what survives without script, under Find and in print where meaningful.
4. **The interaction.** Trace entry, movement, activation, refusal, cancellation, exit and return. Distinguish focus, active descendant, selection, committed value and current location. Include a pointer or touch path, direction, disabled behaviour and text editing. A native control can answer most of this with one reference and a check.
5. **The consequences.** Name the platform event or command, what the app may cancel, its default, and how the app writes back. Show what an observer can style, what a user must be told and what stays private. Give one mutation that should leave the recipe intact and a counterexample that breaks it.
6. **The proof.** Include a small specimen, a sequence with expected results, the source for each contested step, results actually observed and outstanding decisions. State what evidence would justify a different solution.

## Choose a place, an answer or a view

Three versions of “Pantry” could sit in much the same strip at the top of a notebook.

**A place** has an address. The browser can open it in a new tab. Back and reload have meaning. For a page within a set, use the [current page](https://www.w3.org/TR/wai-aria/#aria-current).

```html
<nav aria-label="Notebook">
  <a href="/recipes">Recipes</a>
  <a href="/pantry" aria-current="page">Pantry</a>
</nav>
```

**An answer** will be sent with the form. The question is its legend. The checked radio supplies the value, including after a change made with the keyboard. [Radio inputs](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/radio) already know how to do this.

```html
<form action="/export">
  <fieldset class="segmented">
    <legend>Include in the export</legend>
    <label><input type="radio" name="part" value="recipes"> Recipes</label>
    <label><input type="radio" name="part" value="pantry" checked> Pantry</label>
  </fieldset>
  <button>Export</button>
</form>
```

Remove `segmented` and submit again. The same answer must travel. Do not have a tablist impersonate a field.

**A view** brings forward one of several passages already here. First try sending the following under the notebook's own heading.

```html
<section id="recipes">
  <h2>Recipes</h2>
  <p>Allow half a litre of water per kilogram of fruit.</p>
</section>
<section id="pantry">
  <h2>Pantry</h2>
  <p>Five kilograms are ready to cook.</p>
</section>
```

If simultaneous reading is valuable, stop here. If switching in place is the task, the [tabs pattern](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/) gives it a keyboard. [A section can take the panel role](https://www.w3.org/TR/aria-in-html/#el-section). Test inserting this strip immediately before the passages **when the element is ready**, as a trial of the essay's proposal. The [shipped contract](../../src/components/tabs.md) also accepts the strip authored directly.

```html
<insufferable-tabs aria-label="Notebook">
  <button type="button" aria-controls="recipes">Recipes</button>
  <button type="button" aria-controls="pantry">Pantry</button>
</insufferable-tabs>
```

The [module](../../src/components/tabs.ts) makes the strip a tablist, buttons tabs and sections tabpanels. With no marked choice, the tab with the focus, or whose panel has it, is the default, and otherwise the first enabled one. Each panel takes its name from its tab. Inspect the resulting ids, `aria-labelledby`, `hidden` and tab stops. Decide what a repeated heading contributes when entering a panel by heading navigation. A count, icon or inline translation can make blindly copying a heading's text a poor way to name a tab.

| Experiment in a horizontal left-to-right strip | Expected observation or question to settle |
| --- | --- |
| Read before definition, then upgrade while reading Pantry | Both passages readable first. Does selecting the first tab hide the reader's current place? Try focus already inside the second passage |
| Tab in, Right, Tab out of the strip | One stop in the strip. Focus moves to Pantry, the button sends `--select`, selection and the visible panel follow. Check the next stop with plain text and again with a first focusable control |
| Return, press Home while the app cancels `--select` in capture | Focus can reach Recipes. Pantry stays selected and visible. Inspect both marks, leave and re-enter. Repeat by click, by Space and with an app writing the new choice later |
| Add a count and a long name, disable a neighbour, press End in a narrow strip | Preserve the name, skip unavailable choices according to the kit contract and bring the ring into view without scrolling the page. Repeat in RTL |
| Search for the other passage, link to it, print, remove a tab, reconnect | Record what actually survives. A proposed [until-found](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/hidden) path must reconcile `beforematch`, app refusal and the visible selection. Keep the question open until tested |

A selector for the selected tab can read `aria-selected`. A heading is allowed to change level when this example moves deeper into a page. An extra wrapper between the strip and its buttons would break both the direct-child rule and the module. Record that relationship. Slow panels should send the reader back to the pattern's activation choice. Manual activation would require a decision here.

## Other recipes to complete

Give each genuinely different interaction below the same care. Split a family when its examples lead to different obligations. Keep a simple recipe short enough to copy.

### Name and correct a field

```html
<form action="/batches" method="post">
  <label for="weight">Kilograms</label>
  <input id="weight" name="kg" type="number" min="0.1" max="8" step="0.1"
         required aria-describedby="room">
  <small id="room">There is room for 8 kg.</small>
  <button>Add fruit</button>
</form>
```

Try 9, then 1.5, then empty. Keep the label, hint and persistent error distinct. [Constraint validation](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation) handles the bounds. A cross-field rule set with `setCustomValidity` must clear its message on repair. Remove any stale app error and its reference while preserving the hint. Compare disabled, read-only and omitted values in actual form data. Test submit by Enter and reset. The server still validates. See [field](../../src/components/field.md) and [Quince](../../specs/005-quince-notebook/plan.md).

### Choose, switch or press

For one of several answers use the radios above or a labelled select. For independent answers use checkboxes. Compare the [implicit roles of select](https://www.w3.org/TR/aria-in-html/#el-select) with and without `multiple` or a list size greater than one. The kit's [listbox](../../src/components/listbox.md) uses the browser's keyboard. Reserve the [custom listbox pattern](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) for a demonstrated shortfall. Try the manual's teaching example as an actual list before enhancement.

For an on/off setting, consider [switch](https://www.w3.org/WAI/ARIA/apg/patterns/switch/) on the native checkbox. Its checkedness remains native. For a two-state action like Bold, use a [toggle button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) with a stable name and `aria-pressed`. Verify when a setting takes effect, who can refuse it and whether a second activation reverses it. A switch has no mixed state.

### Enter a value with suggestions

```html
<insufferable-combobox results="{n} varieties" empty="No matches">
  <label>Variety <input name="variety" list="varieties"></label>
  <datalist id="varieties"><option value="Champion"><option value="Vranja"></datalist>
</insufferable-combobox>
```

[The native list](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/datalist) suggests and allows other text. Check its documented accessibility limits. Compare [editable combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/) with [the module](../../src/components/combobox.ts). Keep DOM focus in the field. Move the active descendant, filter away that option, accept another with Enter, then try Enter with no active option in a form. Observe `input`, `change`, submitted value, Escape, Tab, composition with an input method and ordinary caret keys. Delay the module, replace the list, disconnect and reattach. Check restoration of `list` and stale ARIA references. The app supplies words and owns network ordering.

### Open a list, a menu or a question

A set of links can remain a [navigation landmark](https://www.w3.org/WAI/ARIA/apg/patterns/landmarks/examples/navigation.html) inside a disclosure or [popover](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API). A passage in the flow can use [details](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/details), with a shared `name` for mutually exclusive openings. Compare [accordion](https://www.w3.org/WAI/ARIA/apg/patterns/accordion/) only if the task needs the extra structure.

For a list of commands, read [menu button](https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/) and [menu](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) together. Inspect what the browser exposes on the actual `commandfor` opener, including popup type and expanded state. [The module](../../src/components/menu.ts) labels the menu from that opener and skips disabled items. Compare APG's focusable disabled items. Try both native and ARIA disabling, including activation by pointer. A skipped item can still have a command. Check Escape, Tab, outside dismissal and return after invoking a dialog. Record differences before prescribing attributes.

For a question that blocks work, start with [dialog](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog), [Invoker Commands](https://developer.mozilla.org/en-US/docs/Web/API/Invoker_Commands_API) and [modal focus guidance](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/). Name the question, choose a safe initial focus, distinguish cancel from accept, and return to the opener or a logical successor if it vanished. Test long content and the [footer repair](../../decisions.md#a-table-that-is-worked). Compare a non-modal inspector, a drawer and an [urgent alert dialog](https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/). Shape alone settles none of these.

### Read, sort, choose or traverse records

Start with [table markup](https://www.w3.org/WAI/tutorials/tables/), caption and scoped headers. Compare [sorting](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) to [grid navigation](https://www.w3.org/WAI/ARIA/apg/patterns/grid/). Sorting can leave ordinary Tab travel intact. Grid travel needs a focus strategy, including when a row vanishes. Check the header, cells with zero, one and several controls, a field editing text, page movement, RTL and removal of the grid attribute.

[ARIA recommends one header with aria-sort at a time](https://www.w3.org/TR/wai-aria/#aria-sort). Today `th[aria-sort]` also marks capability, including `none` on other sortable columns. Trace the effect of separating capability from current order on the authored buttons, event delegation, scope and icons. Test equal values, typed amounts, a date added under a name, a refused sort and an append after sorting. Use the [membership experiment](2-elements.md#which-box-selects-the-row) independently.

### Explore a structure or a set of tools

Compare a nested list of links with the [tree view](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/). In the latter, try a leaf, a closed parent and a current choice elsewhere. Preserve names without reading a whole subtree. Search by visible name past a tag. Moving must leave the document caret alone. In a [toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) move without pressing, try a toggle and a disclosure, then add a control which needs the arrows. In a [splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) inspect name, bounds and current value, keyboard and drag, collapse and restore. Check what happens when the same pane becomes a popover. Record the maturity of the guidance and verify the actual device behaviour.

### Choose a date or inspect a month

Start form entry with a [date input](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date). For a visible month compare the [calendar](../../src/components/calendar.md) with the grid inside the [APG date picker example](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/examples/datepicker-dialog/). The example also has a dialog. Keep that responsibility separate. Trace today, focused, chosen, unavailable and displayed month independently. Test leap day, locale and week start, year movement, refusal, and the empty unupgraded element. Decide what content a person browsing a month would need if the calendar never appeared.

### Report, explain or give a way back

Compare a persistent [note](https://www.w3.org/TR/wai-aria/#note), a polite [status](https://www.w3.org/TR/wai-aria/#status), an urgent [alert](https://www.w3.org/WAI/ARIA/apg/patterns/alert/) and a history in an ordered list. A small visual status mark need not create a live region. Test an existing region updated twice, a burst of results, a timeout while focused and a failed operation with retry. Give consequential actions like Undo a durable home. A [tooltip](https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/) supplements an existing name. Test hover across the gap, focus, Escape and touch with the hint absent.

Compare a [meter](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meter) for capacity, [progress](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/progress) for completion, and a [range](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/range) for adjustment. Name each. Compare unknown progress with zero, and busy with disabled. Check the words left when animation, icons and colour disappear.

## Hand over

Group the completed recipes by question and link back to every mapped job. Ask a reader to implement the smallest specimen on paper, including the surrounding form or document. Ask another to falsify one assumption using only the keyboard or a change to the content. Record the results, unresolved alternatives and conflicts with today's rules. A new component proposed solely because an APG page exists goes back to the map.
