# A walk through the Quince notebook

## The answer

The [study](../../../005-quince-notebook/study.html) carries the whole task in Chromium, Firefox and WebKit. The kit does sorting, Select all and the tabs' keyboard. The platform does the refusal of a wrong quantity, the dialog and the keeping of a note. Everything that joins them is the study's own script, and a second app would write it again: the sums, the rule for where the reader lands, and the upkeep after a row is added.

[`dev/demo.html`](../../../../dev/demo.html) can repeat little: it has no row checkboxes, sort buttons, running total or note field.

## What I saw

Observed with [`walk-notebook.mjs`](../../probes/walk-notebook.mjs) in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright, the same in all three unless said. "Kit" means `table.js` or `tabs.js`.

| Step (observed) | Study's code | Platform | Kit | A second app writes again |
| --- | --- | --- | --- | --- |
| Two batches ticked; **Scale recipe**; Left Arrow goes back | 5 kg, water, sugar; opens the tab by clicking and focusing it | checkbox, `output`, `meter` | header box mixed; arrow keys on tabs | the sums; "show that panel" |
| Space, clicks, Select all, none | recounts on `change`; disables **Scale recipe** | checkbox keys | Select all | counting the ticked rows |
| Add 9 kg, then 1.55, then 1.5 | sets `max` to the free room, writes the hint | refuses, keeps the dialog open, focuses the field, styles `:user-invalid` | field styling | the capacity rule and its wording |
| Accepted | copies the first row and rewrites it; resets `aria-sort`; count, meter, report; returns to Pantry | `method="dialog"` closes | header box should take the new row into account (read) | all of it |
| Sort by weight with Enter | nothing | button | order and `aria-sort` | nothing |
| Escape, **Cancel**, **Close** | resets the form | closes; returns focus (not after a WebKit click) | none | the reset |
| Edit the note, switch tabs | nothing | text and caret kept | hides panels | nothing |

The figures match the walkthrough: 2,500 ml and 1,000 g for 5 kg; 12 kg with all ticked; 13.5 kg stored and 6.5 kg free after the addition. Order and ticks survived Escape.

**Correcting a quantity.** Only an entry not yet accepted can be corrected. The study offers no way to change a stored batch (read, its source). After the refusal the hint's words do not change; its colour and the field's border turn red, beside the browser's own message (observed). That message differs by engine, and for 1.55 WebKit says only "Enter a valid value".

**After an addition** (observed). The new row goes to the end and every header reads `aria-sort="none"`, though the older rows stay in their sorted order. The kit does not reset this: the study does (read, [`table.ts`](../../../../src/components/table.ts)).

**Where focus lands** (observed, [`walk-notebook-focus.mjs`](../../probes/walk-notebook-focus.mjs), with the study's `close` handler switched off as the control):

| After **Add to pantry** | With the handler | Platform alone |
| --- | --- | --- |
| Room left | Pantry tab | **Add fruit** in Chromium and Firefox; page body in WebKit |
| Pantry now full, **Add fruit** disabled | Pantry tab | page body in all three |

The WebKit case comes from opening the dialog with a click, which does not focus the button there. Opened from the keyboard, Escape returned focus to **Add fruit** in all three. So "where do I land after saving" is an app decision that the platform does not cover.

**Without script** (observed). All three panels show, and **Add fruit** still opens the dialog, because `commandfor` is the platform's. Select all ticks only itself, and the totals stay as written.

**At 390 pixels** (observed). The page does not scroll sideways. The date moves under the variety, and the **Picked** sort button disappears with its column.

**The demo** (observed, [`walk-notebook-demo.mjs`](../../probes/walk-notebook-demo.mjs), all three engines):

- Changing 25 kg to 5 kg leaves `aria-invalid="true"` and the red border, while the browser calls the field valid. Nothing in the page removes the attribute.
- **Add** reloads the page: two rows as before, first tab, focus lost.
- Escape and **Keep it** close the discard dialog. After a WebKit click, focus goes to the surrounding panel.
- Removing a label with Enter drops focus to the page body.
- **See the recipe** in Notes changes the address to `#recipes` and leaves the Notes tab showing.

## What surprised me

- **The note outlives a reload in Firefox**, and so do the ticks. The hint says notes stay "until you reload the page", which is false there. After Weight sorting and a reload, the ticks returned to the same varieties, in the original order. With `autocomplete="off"` they reset (observed, [`walk-notebook-restore.mjs`](../../probes/walk-notebook-restore.mjs)). Only the checkboxes were controlled that way, not the note. An app that draws rows from stored data must decide whether the browser may restore form state over it (reasoned).
- **The study's focus handling hides a gap.** Its `show('pantry')` reads as navigation, but it is also what keeps focus from falling to the body when the pantry fills.
- **The kit has no "show this panel".** The study clicks a tab button from outside (read, study source). That works, and may be enough (reasoned).
- Against the brief: sorting, cancelling and returning to a note needed no app code beyond the form reset. There is little case there for anything new.

## What I could not settle

- **What is announced.** The selection line and the report are both status regions (observed, accessibility snapshot). Whether a screen reader speaks each tick, or both at once, is unknown. A run with VoiceOver and NVDA would settle it.
- **Installed Safari and touch.** Playwright's WebKit is not Safari, and no finger was used.
- **Tab order** was not walked; controls were focused directly or clicked before the key presses.
- **Back and forward** restoration was not tried, only reload.
- **A stale report.** The study's script writes "Added … of …" and never clears it (read). Whether that misleads after later changes is a design question.
