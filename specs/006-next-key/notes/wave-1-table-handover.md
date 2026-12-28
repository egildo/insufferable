# Table, the handover

**Received.** Task 1.2: [records: table](../elements/records.md#table), its four patches, and three additions to `table.md` by hand.

**Done.** The four patches, which all applied cleanly, one commit each. A fifth commit: the sentences on `aria-rowindex` and on a held Enter, the sample for fields in a table, "her" made "their" in a comment of `table.ts`, and the stale passages in two recipes. For the integrator: the manual's sentence and four changelog lines, in the builder's report.

**Checked.** Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. `T` is `node specs/006-next-key/probes/element-records-table.mjs`, `P` the same with `element-records-pages.mjs`, both after `pnpm build`.

- Before the patches: `T membership`, `T sorting`, `T grid`, `P table-sorting` and `P table-grid` failed. `P table-membership` and `P table-headings` only stopped for lack of their specimen.
- So, with the new pages and the old `table.css`: `P table-headings` failed on the row's header and the mark. With the old `table.ts`: `P table-membership table-sorting table-grid` failed on all three.
- At each of the four commits, `T` and `P` with the names in so far passed. `T` has no name for the headings.
- `pnpm build && pnpm typecheck && pnpm test`: all passed, 111 tests. No test was broken on purpose.
- A throwaway probe: the fields sample as printed is named by row and column, Tab goes to the next field and Enter sends both. With one `id` renamed, the name was lost. A held Enter removed four rows of four without the guard and one with it. "With the kit" in *All of these*, followed as written, ticks and counts as the recipe says.
- `T membership sorting grid` failed once, in Chromium: "the same, in the last column", the focus stayed on the cell instead of falling to the page. Seven runs after it passed.

**Guessed.** The recipes go in the fifth commit and this file in a sixth. In *All of these*, two passages beside "Not yet, though" were also untrue and were rewritten. The `aria-rowindex` advice is to cancel `--sort`, as [shared](../elements/shared.md) has it. The held Enter advice is `preventDefault()` on a repeated `keydown`. The fields sample is the recipe's form, after the grid's sample.

**Left.** `recipe-read-work-or-write-lead.mjs` now fails on its control, "without type nothing is sorted", since the kit writes the type. The probe was not changed. Not tried: installed browsers, a screen reader, a finger, the pages by eye, `pnpm figcraft`, `tried-records.mjs`, the other recipe probes.

**Repaired.** Checkers found these; all were seen on Chromium 153, Firefox 155 and WebKit 26.6 unless said.

- **A column hidden and shown again** had no `tabindex`: the arrows stopped before its plain cells and its links were Tab stops. `#syncGrid` now writes on every cell's target, hidden or not. With `grid.flat()` put back, both column cases of the probe failed.
- **A grid hidden whole by a query, then shown,** had no Tab stop. The observer of the size now counts again when there is no cell. With the old line, the whole-table case failed. The all-rows-hidden variant has no case of its own.
- **A focused cell left partly outside the box:** `#focus` now calls `scrollIntoView`. A throwaway probe in a box with a height: without the line, cells stood 2 to 30 px below it in all three engines, not in Firefox alone; with it, 0. No case was added.
- **The document:** Chromium "may lose" the focus, here and in `records.md`; grouped headers; a `fieldset disabled`; a row removed as the focus leaves; the fields sample has its checks again; a quiet row header. The quiet rule was tried on the page and takes effect.
- **A row removed as the focus leaves:** a `setTimeout` keeps the focus on the other control. It does not after a press on empty page when the app listens inside the element, so the sentence says "moves to another control". A listener on `document` kept it off the row then too.
- **The page:** the anatomy names the first cell's box; every sort button has `type="button"`; the worked list guards a held Enter. One held Enter removed one row of four with the guard and four without.
- **The head comment** of `table.ts` is wrapped.
- **The probes.** The Reset case now has two rows, one ticked: the form's reset clears the header's box by itself, so with one row it passed without the listener. New cases, each failing alone with its line taken out, in a copy each: a Reset in a shadow root (the listener, or `getRootNode`); a hidden body's boxes; a header box in another column; a small table's box in a first cell; a column hidden then shown, and hidden at load; the whole table hidden and shown. Where Chromium's lost focus was expected, either outcome passes. `element-records-pages.mjs` now stops on a name it does not know. `element-records-table.mjs` was left: given its three names as one word it fails, with 40 misses.
- **Declined.** The grid still takes the focus back when a row is removed in the very `focusout` (ruled 27 December; the document tells the app). The held Enter sentence already stands among the grid's. Two probes of earlier scouts and recipes describe the kit as it was before and now fail on their control, as they should; they were not run here.
- **At the end:** `pnpm build && pnpm typecheck && pnpm test` passed, 111 tests; `T membership sorting grid` and `P` with the four table names passed.
