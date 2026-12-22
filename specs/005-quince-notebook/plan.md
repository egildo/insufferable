# Quince notebook

**Proposed on 22 December 2026 against insufferable 0.5.5, `61190c7`.** The author asked for a design study and a plan. Implementation belongs to a later session. No change to a shipped element has been approved here.

## See the study

[Open the interactive study](./study.html) from the repository served over HTTP, as for the development pages. It reads the local build. From the repository root, run `pnpm build` if needed, then `python3 -m http.server` and open [the notebook](http://localhost:8000/specs/005-quince-notebook/study.html). Reloading restores the four original batches and the note.

These two reference images preserve the original composition as the shared stylesheet changes.

![Light scheme. Four varieties in the pantry, two selected, with the amount in storage below the table.](./light.png)

![Dark scheme on a phone. Each picking date sits below the variety, leaving room for the condition and weight.](./dark.png)

### Try one task all the way through

1. Champion and Bereczki start selected. **Scale recipe** takes their 5 kg into the recipe, which calls for 2,500 ml of water and 1,000 g of sugar. Use the arrow keys to return to the pantry. Select all four batches and check the recipe again. The fruit now weighs 12 kg.
2. Open **Add fruit**. Give the variety a name and enter 9 kg. Only 8 kg will fit. Submit, correct the amount to 1.5 kg and submit again. The pantry now holds five batches, totalling 13.5 kg, with 6.5 kg free. The earlier selection still weighs 12 kg.
3. Sort by weight, open **Add fruit** again and press Escape. The order and selection should hold. Edit the note and switch tabs. It stays for the life of the page.

## The design decision to make

Judge the system by how little work the app needs to do to complete that task. A second app should get the same alignment, legibility, focus treatment and behaviour from the same HTML. The [studio](../../dev/studio.html) is the second check. Its dense editor and the notebook should both look intentional.

Keep the [Ultramarine decisions](../004-ultramarine/plan.md). Warm paper carries the page. A serif title gives the notebook its hierarchy. Archivo keeps the controls and rows legible. The main action uses ink. Selection and focus use the accent, with the row marker and the checkbox carrying meaning when colour drops away. Use a single rule between rows and align amounts at the end in tabular figures. Let the date move under its variety on a phone.

The [botanical drawing](./quince.svg), seasonal heading, breakpoints, recipe, capacity and copy belong to this app. Shared controls should work equally well without them. The study is a reference for the effect. Its page selectors, duplicate date text, seed row cloning and fixed season are shortcuts to revisit when building the example.

## What stays in place

Read the [principles and element contract](../../specs.md#principles), [manual](../../manual.md), and [token rules](../002-token-refinement/contracts/rules.md) before implementation.

- Let native elements own form values, validation, focus and the top layer. Use semantic HTML, logical properties, light DOM and the existing TypeScript elements. States come from native pseudo-classes or real ARIA attributes. Classes name variants.
- Keep the existing contract of attributes in and cancelable commands out. The app supplies words, calculation and policy. Keep the platform's input and change events where a value is involved.
- Keep W3C tokens resolved by Toghen. Element tokens alias roles or scales. Read them through the element's mixins and token references. Preserve the cascade layers, theme contrast checks, app prefix and FigCraft bindings. The app can style its composition in its own sheet.
- Use the existing page and document standard. A change to a shared control earns a specimen outside this notebook. Add a new shared treatment only when an independent use demonstrates the need.

## Work for the implementation session

Start with the notebook. Reproduce each shared issue independently before changing the kit. The first pass is complete when the following tasks and checks are satisfied.

### 1. A working demonstration

- [ ] Use [the existing demo](../../dev/demo.html) as the integration point. Retain the development frame's scheme, theme and direction switches. Keep the prefixed [example app](../../examples/app/index.html) as a separate consumer check. Preserve useful existing demonstrations when moving a sample to a more appropriate element page.
- [ ] Compose the native table, field, dialog, meter and output with the existing tabs, table and icon scripts. Use one source for batch weights, dates and the capacity. Keep readable HTML when enhancement is unavailable. Use the native date input and form constraints. Link available room to the weight field with `aria-describedby`.
- [ ] Cover no selection, partial selection, all selected, an excessive weight, correction, a full pantry, cancellation and keyboard focus return. After sorting, adding a batch must leave the announced order truthful. Keep dates available at narrow widths without changing the variety sort key.
- [ ] Keep sample data local to the page. The notebook requires no new package dependency, global store or custom element.

### 2. Shared controls exposed by the study and audit

| Before | Proposed treatment | Acceptance check |
| --- | --- | --- |
| [Select all](../../src/components/table.ts) reads every enabled checkbox in the body. The [row marker](../../src/components/table.css) reads only the first cell. | Use the same row selection boundary for the header, body, change handler and visual rule. | Add an independent checkbox in a later cell on the [table page](../../dev/table.html). Select all must leave it untouched. Changing it must leave the header's mixed state alone. Check disabled rows and nested tables. |
| A long [button](../../src/components/button.css) can widen both the [count](../../dev/count.html) and [popover](../../dev/popover.html) pages. | Let an ordinary button wrap only when constrained. Keep the count together and the icon aligned. Preserve the existing scope exclusions. | Test a long translation and an unbroken word, with and without a count. Short controls keep their height. Tabs, menus, calendar days and sort headers keep their own behaviour. |
| A long [listbox](../../src/components/listbox.css) option can widen the [label grid](../../src/components/field.css). | Let the grid track shrink and account for the native list's padding and edge. Keep its content-box row count. | In the [long-text specimen](../../dev/listbox.html#long-text), check the visible rows, selected text, keyboard navigation and focus ring in both directions. |
| The [busy button](../../src/components/button.md) has no example on its [page](../../dev/button.html). Forced colours can reveal the label under the ring. | Add text, icon with text and pressed examples. Preserve the accessible name and stable width. Investigate forced colours within the existing token rules. | Toggle busy on and off, compare widths and inspect the accessible name. Check reduced motion and forced colours. Record any remaining platform limitation. |

### 3. Prove the result

- [ ] Run `pnpm build`, `pnpm typecheck` and `pnpm test`. Leave a runnable check for each new piece of non-trivial logic. Update affected element documents, specimens, token references and FigCraft representations together. Record approved decisions and outstanding checks in [the archive](../../decisions.md).
- [ ] Repeat the walkthrough in Chromium, Firefox and WebKit at 320, 390 and desktop widths. Check both directions, both schemes, the terracotta override, keyboard-only use and 200% zoom. Compare with the two images above. Check horizontal scrolling at the document and control separately.
- [ ] Verify ordinary and dense controls in [density](../../dev/density.html), [studio](../../dev/studio.html) and [the shadow proof](../../dev/shadow.html). Record which physical devices, screen readers and forced-colour environments were actually available.

## Evidence from the study session

Type checking and all 102 tests passed on the baseline. Playwright's Chromium 153, Firefox 155 and WebKit 26.6 measured document width on all 40 component pages, the index and demo at 320 and 390 CSS pixels in both directions. The scan measured layout. The notebook flow received separate interaction checks.

At 320 CSS pixels, the count page reached 373 and the popover page 341 in all three engines. Both offending elements were long buttons. The listbox page reached 333 in Firefox and 579 in WebKit. At 390 it reached 403 and 579 respectively. Temporary CSS trials for wrapping ordinary buttons and constraining the label and list brought all three pages within 320 in both directions. Those trials establish feasibility. The remaining checks above still apply.

In the existing demo, changing 25 kg to a valid 5 kg left `aria-invalid="true"` in place. Add reloaded the original two rows. A separate checkbox inserted in the last cell of a stock row was changed by the header checkbox. All three engines reproduced both issues.

The saved study passed tab navigation, select all, recalculation, sorting, rejecting an excessive weight, adding a batch and cancelling in all three engines. The initial layout was checked at 720, 390 and 320 in both directions. Physical touch devices, screen readers, installed Safari and Windows high contrast remain unverified.

## Later coverage

After the first pass, use the same test of usefulness for each additional example.

- A form can show a hint, a copyable read-only value, a disabled field, correction and native file selection.
- A search can distinguish an empty collection from no matches, show a result count, clear the query and undo a removal.
- An edit in a dialog or narrow drawer can demonstrate discard, retry and focus return.
- A short task index can lead to these compositions from the live catalogue. Keep each element's specimen and derive example markup from what is on the page.
