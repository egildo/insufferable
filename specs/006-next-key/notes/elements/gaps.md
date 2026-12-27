# Compose and defer: is the answer anywhere a person would look?

## The answer

Most *compose* rows have parts that work, but many have no address a stranger would find. The written answer lives in `specs/`, which does not ship, or nowhere. Of five compositions nobody had run, four work when written with care and one does not: a Clear button beside the combobox, told to the page the obvious way, opens the list again. The author's two tools have each written the same thing once, a Copy button with a fallback.

## What ships

**Observed** (`npm pack --dry-run --ignore-scripts`, 0.5.5, 285 files). Installed, a person has `README.md`, the element documents in `src/components/*.md`, `src`, `dist`, `tokens` and the build scripts. They do not have `manual.md`, `guide.md`, `dev/`, `examples/`, `specs.md` or anything under `specs/`, so none of the recipes. The README's links to the manual and the guide, and each element document's link to its `dev/` page, point at nothing inside `node_modules`.

So of the column *Written*, only **doc** survives installation.

## The rows

**Written**: *doc* is an element document (ships); *dev* a page in `dev/` and *manual* `manual.md` (a clone only); *recipe* and *map* are under `specs/` (a clone only). **Run** names a probe without its `.mjs`; `element-`, `recipe-`, `answers-` and so on are prefixes in `probes/`. I matched probes to rows by what they contain and did not rerun them, except `element-gaps`. **Owner** is the file that holds or should receive the answer. All of the table is **read**.

### Reading

| The person says | Disposition | Answer | Written | Run | Owner | Reopens |
| --- | --- | --- | --- | --- | --- | --- |
| “Only the Spanish one.” | compose | `details`, the `id` inside | recipe | element-disclosure | `disclosure.md` | |
| “The next picture.” | defer | a list | map | no probe | nobody | “a real task appears” |
| “Just tell me here.” | compose | `popover` | doc, dev | element-popover | `popover.md` | |
| “Straight to the results.” | compose | skip link | recipe (the shell's case only) | recipe-keep-this-beside-me-travel | **nobody** | |
| “Which part did they send me to?” | defer | nothing drawn | map | no probe | nobody | not said |
| “What is on this site?” on a phone | compose | let it wrap, or `popover` | recipe | recipe-place-answer-or-view-trial | **nobody** (the essay's repair apart) | |
| “Share this one.” | compose | `aria-labelledby` on the button | map | element-card | `card.md`, if its plan takes it | |
| “Which have I opened?” | defer | visited colour | map | no probe | nobody | not said |
| “Why is there nothing here?” (no row) | compose | four sentences | recipe; doc shows one of four | reading-scan-a-collection | `empty.md` | |

### Answers

| The person says | Disposition | Answer | Written | Run | Owner | Reopens |
| --- | --- | --- | --- | --- | --- | --- |
| “The text to paste elsewhere.” | compose | `code`, Copy, a status line | map | **element-gaps** | **nobody** | |
| “It will not go.” | compose | constraints and a script | recipe | answers-refused-and-corrected | `field.md` | |
| “The server says no.” | compose | the server writes it | recipe | recipe-refused-and-corrected-server | the app | |
| “Tell me what each does.” | compose | radios as rows | doc, dev | element-choices | `choices.md` | |
| “List or grid?” | compose | segmented | doc, dev | element-segmented | `segmented.md` | |
| “All of them.” Or none | compose | two buttons, four lines | map (the table's header box is in `table.md`) | **element-gaps** | **nobody** | |
| “Leave the rest as they were.” | compose | “Leave as they are” | recipe | recipe-all-of-these-disagree | the app | |
| “It must be one of yours.” | compose | `setCustomValidity` | recipe | answers-suggestions-in-time-values | `combobox.md` | |
| “Wait, it is still looking.” | compose | app's status line | recipe | recipe-one-you-never-stocked-late-waiting | `combobox.md` | |
| “The file I half remember.” | compose | search with links; `isTrusted` | recipe | recipe-one-you-never-stocked-find | `combobox.md` | |
| “Clear that.” | compose | a button beside the field | map | **element-gaps** | **nobody** | |
| “Two hundred to four hundred.” | defer | two fields | map | answers-how-much-range | nobody | not said (“as before”) |
| “One more.” | compose | two buttons, `stepUp()` | map | **element-gaps** | **nobody** | |
| “Which Saturday is free?” | compose; defer a marked day | radios | recipe | recipe-the-day-trial | the app; `calendar.md` | “one real page where a day must carry a word” |
| “A Thursday, in three weeks.” | compose | field, popover, calendar | manual; doc names it, no markup anywhere in what ships or in `dev/` | answers-when-and-how-long | `calendar.md` | the repairs: “until somebody uses it” |
| “From the 3rd to the 9th.” | defer | two date fields | recipe | answers-when-and-how-long | the app | not said (“as before”) |
| “Open this file.” | compose; defer drawing | a button, a `hidden` file field | map | answers-lead | `field.md` | drawing: not said |
| “Did I type it right?” | compose | a button switches `type` | map | answers-answers-not-typed-copy | **nobody** | |

### Working

| The person says | Disposition | Answer | Written | Run | Owner | Reopens |
| --- | --- | --- | --- | --- | --- | --- |
| “How much from Vranja?” | compose | `th scope="row"` | dev | element-table-headings | `table.md` | |
| “Tick, tick, open that one.” | compose | `grid` | doc, dev | element-table-grid | `table.md` | |
| “Three weights are wrong.” | compose | fields in a table | recipe | recipe-read-work-or-write-trial | **nobody** (the map asks for “an example”) | |
| “What sits beside it?” | compose | tree, or nested links | doc, dev, recipe | recipe-look-before-choosing-tree | `tree.md` | |
| “One cell has two buttons.” | defer | Tab | doc says not built | element-table-grid | `table.md` | not said |
| “Keep the names in sight.” | compose; defer for a grid | `position: sticky` | recipe | recipe-read-work-or-write-held | `table.md` | grid: not said |
| “This one goes first.” | compose | Move up beside the list | recipe | recipe-read-work-or-write-held | the app | |
| “Open Orchard, then its crates.” | defer | `tbody` groups | map | no probe | nobody | not said (no observed job) |
| “Five thousand of these.” | defer | pages or search | map | map names no file | nobody | not said |
| “Let me see the other ways.” | compose | button and menu | recipe | working-finding-a-command | `menu.md` | |
| “What was it called?” | compose | dialog and combobox | recipe | working-finding-a-command | the app | |
| “Too many buttons to fit.” | compose | the toolbar wraps | doc, dev | working-finding-a-command | `toolbar.md` | |
| “Bold, italic, and the size.” | compose | a `select` among buttons | dev has no `select` in a toolbar; map | element-toolbar | `toolbar.md` | |
| “I closed the pane.” | compose | the dock | doc, recipe | recipe-keep-this-beside-me-specimen | `shell.md` | |
| “A little wider.” | compose | two buttons on `value` | recipe | recipe-keep-this-beside-me-width | `shell.md`, `splitter.md` | “once two apps write it” |
| “Document to structure.” | compose | landmarks, skip link | recipe | recipe-keep-this-beside-me-travel | `shell.md` | F6: stays unbuilt |
| “Two letters open at once.” | native; defer the rest | browser tabs | map | no probe | nobody | not said |
| “Which paragraph do I keep?” | compose | callout, two buttons | doc, dev | element-callout | `callout.md` | |
| “What did she change?” | defer | `ins`, `del`, a list in words | map | no probe | the app | not said |
| “Say it here too.” | compose | the mark | doc, dev | element-properties | `properties.md` | |

### Telling

| The person says | Disposition | Answer | Written | Run | Owner | Reopens |
| --- | --- | --- | --- | --- | --- | --- |
| “What do you mean by a batch?” | compose | `details` after the field | recipe | recipe-explain-while-i-type-trial | `disclosure.md` | |
| “What was that word?” | compose | `popover` | doc, dev | recipe-explain-while-i-type-trial | `popover.md` | |
| “This one, while I filter.” | compose | a pane | doc, dev | recipe-keep-this-beside-me-specimen | `shell.md` | |
| “Delete the notebook.” | compose | `alertdialog` | doc, dev | telling-stop-and-ask | `dialog.md` | |
| “Did it save?” | compose | the change and a status line | doc, recipe | recipe-tell-me-what-happened-specimen | `toast.md` | |
| “Someone changed the amount.” | compose | a callout in the row | doc, dev | element-properties | `properties.md` | |
| “Tell me, though a dialog is open.” | compose | a region inside the dialog | doc | element-toast | `toast.md` | |
| “What went on this morning?” | compose | the log | doc, dev | element-log | `log.md` | |
| “Two results in Polish.” | repair doc; defer code | a phrase that does not agree | doc says otherwise | element-words-and-dates | `combobox.md` | “an app whose sentence must read ‘2 wyniki’” |
| “What day is tomorrow?” | compose | `dates.js` | map | element-words-and-dates | **nobody** named | |

Deferred rows with no event that would reopen them: the `:target` mark, the visited colour, two thumbs, the range of dates, the drawing of a file field, the way into a cell, the held column in a grid, row groups, five thousand rows, two letters, the change of wording.

## What I ran

[`element-gaps.mjs`](../../probes/element-gaps.mjs). All **observed**, in Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6, alike in all three. The clipboard was replaced by a stand-in, so the machine's own was not touched.

- **Copy.** `navigator.clipboard?.writeText(…) ?? Promise.reject()`, a `role="status"` beside the button, and the text selected on failure: words, selection and focus hold when the write is allowed, refused or absent. Without the `?.` an absent clipboard says nothing. Without `type="button"` the form is sent. A second press writes the same words again; whether that is spoken again is unknown.
- **All and None.** Works with four things, each shown to fail without it: `type="button"`, `:not(:disabled)`, a `change` sent by the script, and a recount after `reset`. It also **takes a box a filter has hidden**, against the map's own rule that “All” means the rows that show.
- **Clear beside a plain search field.** Works. Without `type="button"`, Enter in the field presses Clear. The script's write is silent, and an app that listens to `change` needs a `change` as well.
- **Clear beside the combobox.** The field empties, then a bubbling `input` **opens the list on every choice** and announces “2 results”. An `input` that does not bubble keeps it shut and reaches only a listener on the field itself, not a delegated one. Tabularius listens on the field (read, `app.js` line 1980), so the second works for it, but no page would guess it. This composition needs a sentence in `combobox.md`.
- **Two buttons with `stepUp()`.** Works: it stops at the limit and the focus stays. It also sends events when nothing moved. `stepUp()` **changes a `readonly` or `disabled` field**. Disabling the spent button drops the focus to the page.

## The author's tools

**Read**, not run. `node_modules` and the copies of the kit were left out.

| Composition | tabularius | practical-pig |
| --- | --- | --- |
| Copy, then say so | `copier()`, `src/inspect/app.js` 738: writes, shows a tick and a “Copied.” toast; when refused or absent, hands over the text selected in a `textarea` | `copy()`, `app/pick.html` 660: writes, falls back to a `textarea` and `execCommand`, and says “copied” in a toast |
| A short message put in and taken out | `toast()`, `app.js` 757 | `msg()`, `pick.html` 513 |
| A button that opens a hidden file field | none found | twice, `pick.html` 2089 and 2325 |

**Copy is the one composition both tools wrote.** The same three steps, each with a fallback, and they differ where it matters: practical-pig says “copied” without waiting to know whether it did (lines 663 and 664). The map's row names tabularius and the testbench, and reads practical-pig only for the text handed back. Whether this earns a part is the lead's to judge; at the least it earns one written example, in `button.md`. The toast lines are also twice written, but a toast element was declined with reasons.

Neither tool has All and None as a pair of buttons, a Clear button, `stepUp` or a password switch (searched by name, so a differently worded one could be missed).

## What surprised me

- The likeliest failure was in a row whose evidence is *in use*: the find field.
- Several rows marked *compose* end in the map itself. The answer is one table cell, which is not a place a page builder reads.

## What I could not settle

- Whether installed browsers allow the clipboard write. A press in the author's Safari would say.
- Whether the combobox also opens when the browser's own cross in a search field is pressed. It sends `input`, so I would expect it (reasoned). One press in Chrome would say.
- The *Run* column for rows other than the five is by content, not by rerun.

A stray folder, `undefined/`, stands untracked at the repository root, full of screenshots. A probe wrote to an unset path. It is not mine and I left it.

## The rows nobody owns

No element document holds the answer, and neither the map's line for any element nor a recipe's plan hands it to one. The element plans were not yet written when I looked, so one may still take some of these.

1. “The text to paste elsewhere.” (Copy)
2. “All of them.” Or none, outside a table.
3. “Clear that.”
4. “One more.”
5. “Did I type it right?”
6. “Take me straight to the results.”, off the shell.
7. “What is on this site?” on a phone.
8. “Three of these weights are wrong.”
9. “What day is it tomorrow?”

The first five are all a button beside a field or a text, with a few lines of script. One home would serve them: a short section of examples in an element document, which ships.
