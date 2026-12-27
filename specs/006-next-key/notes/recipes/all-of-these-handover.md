# Handed over: all-of-these

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/all-of-these.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/all-of-these.md. It is about 2,000 words outside the markup, up from about 1,750. The growth is mostly the "Select all 40 orders" passage and the new limits.

**What decides, and the recommendation: unchanged.** Either the filter narrows the choice (`hidden` on the row, `disabled` on its box), or it narrows only the view (`hidden` alone). Narrow the choice, with a count in words that names the ticks set aside. Give the larger "all" its own act, with its number. For records that disagree, use a form where an empty answer changes nothing.

**What I verified.** I reran both strangers' probes before editing, and their findings held in all three engines. I also reread Adrian Roselli's article.

**Where it broke**
- **An order the server disabled.** The filter's first run unlocks it, and "Select all" sends it. The recipe now says that an order which cannot be chosen has no box, with the reason in its place, and that the server refuses it anyway. This is a rule and not a cure: a writer who sends the box `disabled` still gets the fault, and the recipe says so. I declined the stranger's `data-locked`, because a writer who does not know about it is no safer.
- **A row with no box, or a table inside a cell.** The script now handles both, and a second `tbody`.
- **A search that matches a closed list's choices, and a button inside a row that takes Enter.** Each has a sentence with its remedy, and both remedies were tried.

**Where one had to guess**
- The what-the-person-sees table now uses the recipe's own page, orders 41 to 43.
- "Select all 40 orders" has its markup, its words, its states, and what it replaces.
- The server's rule names the explicit request for the whole list as the exception.
- The text says how the person reaches the change form.
- Reset also blanks the count, Enter on the header's box also prints, and the Back row now blames Chromium alone.
- Roselli's advice is stated as he gives it, with my reasons for not following it yet.

**Specimen.** recipes/all-of-these.html has the same script repairs. The second specimen, all-of-these-change.html, is unchanged.

**Checks.** probes/recipe-all-of-these-lead.mjs now covers the strangers' changed pages, with controls that fail when the repairs are removed. It exits 0 on the final text in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The trial probe exits 0 on the repaired specimen. The link check finds no broken link in this recipe. I did not rerun the membership, return and disagree probes.

**One probe is now out of date.** probes/recipe-all-of-these-break.mjs states the old faults against the recipe's live text, so it now stops with "the recipe no longer has". I left it alone because it is not mine; its lasting cases are in the lead probe.

**Still unknown.** Back in installed browsers; how a screen reader speaks the count and the header's box; what a real server's page shows after a refused or accepted send.

For the author:

- When a filter hides a ticked row, is that row still chosen? Recommendation: no by default (`hidden` plus `disabled`), with the count saying how many ticks are set aside. Narrow only the view on pages made for gathering, where the acts are harmless. This costs the gatherer one step, lifting the filter before Print.
- How should a page show an order that cannot be chosen? Recommendation: no box, and the reason in its place, such as "Shipped". The person learns why, and `disabled` stays free for the filter. The price is that a box the server sends `disabled` is silently unlocked by the page's script. If your apps already render locked boxes that way, the script needs a separate mark, such as `data-locked`, which a stranger tried successfully.
- Should "Select all" stay in the table's header or stand above the table with its words visible? Recommendation: keep it in the header for now, but this is the least certain choice in the recipe. Adrian Roselli advises placing it outside unless tests with users say otherwise, because in the header it names the whole column for a screen reader. My reasons for the header are that it stands over the boxes it governs and that the kit's element looks for it there. A hearing with NVDA or JAWS, the readers his report rests on, would settle it.
- Should the kit's header box go by the first cell of rows without `hidden`, or by whether the row is visible, as the grid does? Recommendation: the `hidden` rule. It misses a row hidden by a class, which the document must say. The visibility rule catches that row on the press, but leaves the header's mark stale because the element hears no class change.
- Does a table whose first column holds independent flags need an explicit opt-in to say which box is the row's? Recommendation: no opt-in now. A header box above a column of flags still does what a person expects; only the tint would mislead, and no such table was found in your tools. A real one would change this.
- Would you try Back once in your installed Chrome, Safari and Firefox? Tick a row on the kit's table, follow a link, come back, and compare the header's box with the ticks. Recommendation: do not wait for this to plan the recount, since Playwright's Chromium already shows the fault.

For the elements:

- Table, which boxes the header takes: as shipped it takes every enabled checkbox in the bodies. Observed in three engines: one press also ticked every Paid box, took hidden rows, and with no row showing chose all six. With the selector `tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)` the element agreed with the page's own script on what was ticked and sent. Evidence: probes/recipe-all-of-these-trial.mjs, block 9; probes/recipe-all-of-these-membership.mjs.
- Table, which header box is the bulk box: `#onChange` in src/components/table.ts treats any checkbox in the `thead` as the bulk box, so ticking a "Show paid" box there ticks the rows, under all three rules tried (observed, membership probe). Proposed: look only in the header row's first cell, and compare the event's target with that box.
- Table, limits the selector leaves: a table nested in the first cell still has its boxes taken, and two boxes in the first cell are both taken (observed, membership probe). Tie the box to its own row and table, and decide the two-box case openly.
- Table, a row with no box and a locked box: the selector should pass over the first and respect a `disabled` second (reasoned from the selector; not run on the element). Give the element a test of each. A page whose filter also writes `disabled` will unlock a locked box before the element sees it (observed on the page's own script, probes/recipe-all-of-these-lead.mjs), so table.md should say that an order which cannot be chosen has no box.
- Table, counting again: the header is wrong after Back in Chromium and after Reset in all three engines, where it stays mixed (observed, probes/recipe-all-of-these-return.mjs). Counting on `pageshow`, and one task after `reset`, mended both. The map marks the Back row defer; I propose repair. A `checked` property set by script cannot be heard, so that stays a sentence in table.md.
- Table, no eligible row: the kit's header box stays enabled, reads clear, and a press does nothing under the repaired rule (observed); the recipe's page disables it. Decide this explicitly, and weigh that disabling a focused box may drop the focus (reasoned, not tried).
- Table, where the bulk box may stand: the element looks for it only in the `thead`. If a screen-reader hearing supports Roselli's advice, the element needs a way to accept a box outside the table. Do not build this before the hearing.
- Table, document: src/components/table.md needs these sentences: filter with `hidden`, not a class; add `disabled` when a filtered row must not be sent; `hidden` alone still sends a ticked row, so owe a count in words; do not disable a second box such as Paid along with it.
- Table, drawing: a `th scope="row"` in the body is drawn as a column header, smaller and over a stronger line, so its line breaks step with the rest of the row and its text sits higher (seen in one Playwright screenshot of the specimen). table.md documents it as intended, but it discourages the row header that a readable table needs.

For its neighbours:

- put-me-back and let-me-have-it-back: this recipe sends the focus after a removed row, and deleting with a way back, to them. Both files now exist and the links resolve.
- read-work-or-write: owns the arrows, and is linked. The row-header drawing above touches its advice on `th scope="row"`.
- Any recipe whose script writes `disabled` or `hidden` over rows: it also overwrites what the server wrote there. Here that unlocked a locked order (observed in three engines).
- Any recipe that filters by `textContent`: it also reads the choices inside a closed `select`, so a row can match words nobody sees in it (observed).
- Any form with Delete in it: Enter on a checkbox presses the first submit button in the form, including one inside a table row, so the harmless one must come first (observed in three engines). A row's button with a `form` attribute pointing to its own form stays out of the way (observed).
- Any recipe with a filter or derived text on the page: in Playwright's Chromium, Back restores a field's word and the ticks after the page's script has run and sends no event. Without a `pageshow` listener the specimen showed the word over an unfiltered table, said "None chosen" and would have sent two orders. Firefox and WebKit restored before the script ran and were right without it. Firefox also restores on Reload. A Reset also empties an `output`.
- The map, map/working.md, "I went back, and one was ticked": marked defer; the evidence now supports repair. In map/answers.md, "Mark these as ripe" says the app reads the empty answer as "do not touch". That needs an addition for free text, where emptying on purpose looks the same.
- For the integrator: probes/recipe-all-of-these-break.mjs reads the recipe's live text and states the faults it had, so it now fails. Either retire it, with its note as the record, or pin it to the old text. notes/recipes/all-of-these-trial.md and all-of-these-broken.md also describe the recipe before repair.
- The link check reports two broken links in the study, both in orchestration.md: decisions.md and tasks.md, which phase 2 has yet to write.
- probes/recipe-one-and-a-half-chrome.mjs, not mine: when I last looked, it patched Playwright's launch to run the installed Google Chrome with a throwaway profile. orchestration.md keeps the person's own browsers out of the study, so the integrator should ask whether that probe may stay.
- probes/browser.mjs, not mine: a scout reports that a run crashed once because the slot's heartbeat, `utimesSync`, throws if its folder has been removed. I did not see it in my runs.
