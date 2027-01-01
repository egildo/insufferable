# After the pilot

1 January 2027. Steps 1 and 2 of [the plan](../plan.md) are done. Nothing is committed.

## What is there

- **Nine files in `docs/recipes/`:** the index, [decimal numbers](../../../docs/recipes/decimal-numbers.md), [link, tab or radio button](../../../docs/recipes/link-tab-or-radio.md), [refused by the server](../../../docs/recipes/refused-by-the-server.md), [what a refused form keeps](../../../docs/recipes/what-a-refused-form-keeps.md), the three ground pages, and [how it was tried](../../../docs/recipes/how-it-was-tried.md). `LICENSE-samples` puts the code under 0BSD.
- **Seven checks** in `probes/`, one for each page with code, and `lib.mjs`, which they share from now on. All hold in the three engines.
- **`test/recipes.test.ts`**, eight rules on the form of a page, each seen to fail. `test/standard.test.ts` reads the recipes too, for what is copied.
- **Links back** from the field and the tabs, by their Codeberg address, since those pages ship to npm and the recipes do not.

## How it went

Eleven Sonnet agents: three writers, three checkers, two outsiders, then two more checkers and one outsider for the mends. [What they reported](./pilot-reports.md).

- **The writers were good, and the checkers found some twenty things false in their pages.** Most were true in the sample and false beside it: another kind of field, a reset button, a page kept alive for Back.
- **The outsiders found what no checker did**, because they had to build something. Advice with no code. A file field that no link could reach. A second press on a slow server, which saves the batch and then refuses it as already there.
- **My own mends had faults too.** Four of the second checkers' findings were in sentences I had written.

## What it teaches

1. **One checker to a writer.** The plan had one for six pages. Here each had one, two or three, and filled the time. The plan now has eight.
2. **Checking adds words.** Pages grew by 50 to 250. A writer stops near 1,000.
3. **Every row of a table owes its code.** This is now in the brief, with the other faults of the pilot.
4. **An outsider builds, and does not only read.** Step 5 should ask for a page that runs.

## For the next step

Eight writers, three pages each, grouped so that pages which share a script have one hand:

| Writer | Pages |
| --- | --- |
| 1 | `sent-twice`, `changed-by-somebody-else`, `where-a-message-goes` |
| 2 | `errors-under-the-field`, `help-beside-a-field`, `suggestions` |
| 3 | `read-only-or-disabled`, `inherited-values`, `one-answer-changes-the-next` |
| 4 | `radio-select-checkbox-or-switch`, `picking-a-day`, `select-all` |
| 5 | `sidebar-drawer-or-dialog`, `filters-beside-a-list`, `a-page-changed-by-script` |
| 6 | `menu-or-links`, `tree-or-nested-links`, `one-element-alone` |
| 7 | `tabs-folds-or-headings`, `table-or-grid`, `reordering-rows` |
| 8 | `late-empty-or-failed`, `delete-or-undo`, `focus-after-removal` |

Three links wait for a page: `refused-by-the-server` to `sent-twice`, where it speaks of the second press, and to `errors-under-the-field`, beside its script; `link-tab-or-radio` to `a-page-changed-by-script`, where it says what such a script owes.

## Not settled

- No screen reader, no installed Safari or Firefox, no phone. Every page says so.
- The table of what becomes of an uploaded photo is advice. One outsider built a server from it, and it held, but the page's own check has no such server.
- Whether WebKit 26.6 keeps a list a list inside a `nav` was read in its source and its bug tracker, and cannot be seen with this tool.
