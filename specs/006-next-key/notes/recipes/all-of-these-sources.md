# All of these, and only these: what the sources say

## The answer

HTML keeps a box out of the form when it is disabled or unticked; `hidden` is not a reason. I found no requirement anywhere for what a header box should take, and no Practices pattern for a filtered or paged table. The systems read disagree: some take the page, Carbon takes the filtered rows, and the Ministry of Justice script (read, not run) ticks every box in the body.

## What I saw

All **read** unless marked **reasoned**. Short names: [HTML](https://html.spec.whatwg.org/multipage/), APG (Authoring Practices).

| Step | What the source says | Strength | Link |
| --- | --- | --- | --- |
| What is sent | Skipped: disabled fields, unticked boxes. `hidden` is not listed | requirement | [entry list](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-form-data-set) |
| Disabled box | User clicks are not dispatched; `click()` does nothing; not focusable. Script can still change the tick | requirement | [disabled](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#enabling-and-disabling-form-controls:-the-disabled-attribute), [click](https://html.spec.whatwg.org/multipage/interaction.html#dom-click), [focus](https://html.spec.whatwg.org/multipage/interaction.html#focusable-area) |
| `indeterminate` | A script property that obscures the tick, visually and to assistive technology. Separate from checkedness, so not sent (**reasoned**). No effect on a `switch` | definition | [property](https://html.spec.whatwg.org/multipage/input.html#dom-input-indeterminate) |
| Pressing a mixed box | Flips the tick and clears `indeterminate`; a cancelled click restores both | requirement | [activation](https://html.spec.whatwg.org/multipage/input.html#the-input-element:legacy-pre-activation-behavior) |
| Reset | The `reset` event fires first and can cancel. Then the tick returns to the `checked` attribute, with no `input` or `change`. `indeterminate` is not mentioned, so stays (**reasoned**) | requirement | [form](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#resetting-a-form), [input](https://html.spec.whatwg.org/multipage/input.html#the-input-element:concept-form-reset-control) |
| Back | The browser may record and restore form values, silently | optional | [persisted state](https://html.spec.whatwg.org/multipage/browsing-the-web.html#restore-persisted-state) |
| `autocomplete="off"` | Not allowed on a checkbox. The "reset on return" rule belongs to elements the attribute applies to, so a form-level `off` promises nothing for boxes (**reasoned**) | gap | [processing](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#autofill-processing-model) |
| `pageshow` | On first load, right after `load`. Returning from the back/forward cache fires `pageshow` (persisted) only. Restoring is not ordered against either on a rebuilt page (**reasoned**) | requirement; gap | [the end](https://html.spec.whatwg.org/multipage/parsing.html#the-end) |
| Enter on a box | Where the browser offers implicit submission, it clicks the form's first submit button. If that is disabled, nothing is sent. Whether Enter on a checkbox counts is not said | offering it: encouraged; which button: requirement | [implicit](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#implicit-submission) |
| Mixed, exposed | `indeterminate` gives `aria-checked="mixed"` and wins over an authored value | requirement | [HTML-AAM](https://www.w3.org/TR/html-aam-1.0/#att-indeterminate) |
| `aria-checked` on a native box | Authors must not | requirement | [ARIA in HTML](https://www.w3.org/TR/html-aria/#el-input-checkbox) |
| `aria-selected` on a row | Supported on `row`. But a table that keeps a selection should use `grid` or `treegrid` | allowed; *should* | [row](https://www.w3.org/TR/wai-aria-1.2/#row), [table](https://www.w3.org/TR/wai-aria-1.2/#table) |
| `aria-rowcount`, `aria-rowindex` | Total rows and each row's position when some are not in the DOM. Nothing about choice | *must* for the values | [rowcount](https://www.w3.org/TR/wai-aria-1.2/#aria-rowcount) |
| `aria-controls` on the header box | The APG mixed example sets it. I saw no rule asking | one example | [example](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/examples/checkbox-mixed/) |
| Third press | Restoring the earlier mix is something "some implementations" do; the example does it | optional; example | [pattern](https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/) |
| Grid | Selected rows carry `aria-selected`; Shift+Space selects a row, Control+A all cells. No words on a "select all" control, filters or pages | guidance | [grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) |
| Changing count | A status message reports results, waiting, progress or errors without moving focus, and must be programmatically determinable (AA). Changed standing text usually counts as a new message. Nothing decides whether a tick count is one, or how often it is spoken | requirement; open | [4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) |
| Bulk change or deletion | Where stored user data is changed or deleted: reversible, checked, or confirmed. Not meant for every save | requirement, AA | [3.3.4](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html) |
| A box named "Select all" | It needs a name (A) and a label showing purpose (A; descriptive, AA). Nothing I read asks the name to say *which* all | requirement; gap | [4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html), [3.3.2](https://www.w3.org/WAI/WCAG22/Understanding/labels-or-instructions.html), [2.4.6](https://www.w3.org/TR/WCAG22/#headings-and-labels) |

### The systems

| System | Header box takes; words and number | Survives page or filter | Link |
| --- | --- | --- | --- |
| Ministry of Justice | Every body box, hidden ones too (**reasoned** from the script). Hidden label "Select all"; no count, never mixed. Docs: paged tables get the first page only | silent | [page](https://design-patterns.service.justice.gov.uk/components/multi-select/), [script](https://github.com/ministryofjustice/moj-frontend/blob/main/src/moj/components/multi-select/multi-select.mjs) |
| Carbon | Enabled rows passing the filter. Its own state counts all rows, so it then reads mixed (**reasoned**). Bar: "n items selected", "Select all (total)", whose action the app writes | Filtered-out ticks are kept and counted; pages: silent | [source](https://github.com/carbon-design-system/carbon/blob/main/packages/react/src/components/DataTable/DataTable.tsx), [bar](https://github.com/carbon-design-system/carbon/blob/main/packages/react/src/components/DataTable/TableBatchActions.tsx) |
| Polaris | The page. Hidden label "Select all {plural}". A separate action "Select all N+", then "Undo"; "All N+ … are selected" | silent | [source](https://github.com/Shopify/polaris/blob/main/polaris-react/src/components/IndexTable/IndexTable.tsx), [words](https://github.com/Shopify/polaris/blob/main/polaris-react/locales/en.json) |
| PatternFly | All, or the page when paged. Toolbar menu: none, page, all; count across pages | Kept until the person changes it; filter: silent | [pattern](https://www.patternfly.org/patterns/bulk-selection) |
| Helios | All rows on that page; all pages needs an action outside the table | Pages and filtering: kept | [table](https://helios.hashicorp.design/components/table/table) |
| Gmail | The page. A notice says all 50 here are selected and offers "Select all 2,000 conversations in Inbox" | silent | [help](https://support.google.com/mail/answer/7401) |

## What surprised me

- The MoJ script takes hidden rows.
- The form-level `autocomplete="off"` remedy has no footing in the standard for checkboxes.
- ARIA's *should* points a selectable table towards `grid`.
- Adrian Roselli reports that a box in a column header lends its name to the column's other boxes, and suggests putting it outside the table unless testing says otherwise: [write-up](https://adrianroselli.com/2025/07/check-uncheck-all-in-a-table.html), naming NVDA, JAWS and VoiceOver. It is one expert's trial, not a study, and says nothing on filters.

## What I could not settle

- **Do people notice the count, or that "all" was one page?** I found no published test with people. Looked: two web searches, Roselli, and the system pages above; not ACM or Baymard.
- What engines do on Back with these boxes, and on Enter from one: the browser scouts' work.
- Polaris's and Gmail's choice across pages or filters: their pages read do not say. Gmail's help on search results specifically was not read.
- Carbon and MoJ behaviour is from source on the main branch, not from a running demo.
