# What the writers and checkers reported

As they wrote it, 1 January 2027, while the 24 pages were made. [The handover](./writing-handover.md) says what came of it.

## sending: the writer

Pages: sent-twice, changed-by-somebody-else, where-a-message-goes.

Written: `docs/recipes/sent-twice.md`, `changed-by-somebody-else.md` and `where-a-message-goes.md`, each with its check in `specs/007-recipes/probes/` (all under `the repository`). All three checks are clean in the three engines, and each failed on a broken copy. The form test's only lines for these pages are element pages that do not link back. Nothing committed or built.

**sent-twice.** Kept: the key is not the button, the wait on a repeat, the 409 for a corrected figure, "we could not tell", the key changing when the person next writes.
- New: the plain Save first, a server function with its table, the disable-on-click mistake.
- Seen: a dropped connection made one press arrive 10 times in Firefox and twice in Chromium (used connection). WebKit's Back gave a new key even with `private, no-cache`.
- Dropped: the second submit button, the Stop button, the words-for-each-state table, "Why is this grey?".
- It is 1180 words, so it is full. A checker who adds words will have to cut, or split it.

**changed-by-somebody-else.** New throughout: the 409 page with both values, a `merge` function, and a script that swaps in the form from the server's answer.
- A version alone cannot tell who changed which field, so I also send each old value in a hidden field.
- Dropped: Take theirs / Keep mine on a change arriving while the person types. The page gives it one sentence.
- Not tried: the SQL, a deleted record.

**where-a-message-goes.** Kept: the what-is-lost table, status against alert, no live log. New: short scripts and the dialog sample.
- Dropped: the measured toast comparison and the log that follows its end.

Not tried on any page: a screen reader or an installed browser.

About the brief:

- The brief asks for a version in a hidden field for the conflict page, but a version alone cannot say whether the person or the other changed a field. I added hidden `<name>-was` values.
- The 1,200 words count the code. The plain Save, the keyed form, the script, the server function and the table barely fit on sent-twice (1,180), above the brief's own 1,000 warning.
- 'The same by script, whole and on one page' could mean the refusal at Save or a change arriving while the person types. I took the first.
- For a removed fetch or focus line, Chromium, Firefox and WebKit may still run `autofocus` on inserted content the first time, so a broken copy passed until the check made a second conflict.

Not settled:

- What a screen reader says of the waiting line, the alert, the focused news group or words already in a status at load.
- Whether installed browsers resend a POST as Playwright's did; HTTP/2 and proxies.
- The SQL compare-and-write on a real database, and the page for a record deleted meanwhile (linked to the refused-page pattern, not tried).

## sending: the checker

Pages: sent-twice, changed-by-somebody-else, where-a-message-goes.

**Mended all three pages and their checks. Each check is clean in Chromium, Firefox and WebKit. `node --test test/recipes.test.ts` still fails only on element pages not linking back, which is not mine.**

**False, and mended**
- `sent-twice`: after a yes and a reload, Firefox refilled the fields beside a new key, so one more press added a second batch. Playwright's WebKit did the same after Back.
- Its mend is `autocomplete="off"` on the form. It replaces the hidden-field bullet and the `Cache-Control` bullet. The cost, now stated, is that unsent typing is not kept.
- `changed-by-somebody-else`: Firefox on reload and WebKit on Back put old typing beside the new version. A Save then wrote over Mira unseen. Same mend, on both forms.
- The same page's script called a `422` refusal "we could not tell". It now shows the refused form.
- "Nothing typed is thrown away": a radio changed while a save waits is lost. The page now says so, and for checkboxes and selects too.
- `where-a-message-goes`: after a refused save by script, the title still said "Saved Quince paste". The dialog's line had no script that wrote to it.

**Missing, now added**
- The plain-form refusal must carry the key from the answer.
- `version` and `-was` hold the stored values, even where the field shows another.
- The `303` goes to the page with the form.
- The long-text field needs `method` in `names` and a `method-was` field.
- How to word the message after a `303`.

**Tell the writer**
- For each form, try reload and Back after someone or something has changed the server. Check what is in the fields beside the hidden values, not only the hidden value.
- Run every script against every status the page's server can send.

Files are in ``: `docs/recipes/` and `specs/007-recipes/probes/`. Nothing committed or built.

Found false:

- sent-twice, printed form in Firefox: add by script, reload, press once more: the server held two 'Quince 2' rows.
- sent-twice, printed form in Playwright's WebKit: Back gave a new key beside the old fields with either Cache-Control header, and a second press added again.
- changed-by-somebody-else in Firefox: type 610, Mira saves 650, reload: field 610 beside version 4. Playwright's WebKit showed the same after Back.
- changed-by-somebody-else: a 422 answer produced the 'We could not tell' alert (seen by breaking the mended line back).
- changed-by-somebody-else: 'nothing typed is thrown away' did not cover radios; one checked while a save waited was replaced.
- where-a-message-goes: a refused script save left the title 'Saved Quince paste · Notebook'; the dialog sample's status had nothing writing to it.

Built:

- From sent-twice: a keyed 'send a note' form with a select and a textarea. It worked in all three engines; I had to change the script's field names and `what` line, and the server function's fields, by hand.
- From changed-by-somebody-else: a record with a select and a multi-line note, including the conflict template. It worked in all three; I had to invent the template that turns `merge`'s `fields` into a page, and what `-was` holds (now stated on the page).
- From where-a-message-goes: no separate build. Reading it as a stranger showed the script served only the first form, so a dialog form's line stayed empty; the mended script is tried with page form and dialog form in the check.

About the brief:

- The brief asks to keep a check under a minute; sent-twice's took 65 s in one run that shared the browser queue, and 40 s alone.
- 1,200 words leaves almost no room for mends: sent-twice is now at 1,194.

Not settled:

- Real Safari's Back, and a real browser's back-forward cache, with the mended forms (keptAlive was not used).
- Whether an installed browser or password manager still fills a form marked autocomplete="off".
- What a screen reader says of the waiting line, the alert, the focused news group or the title change.
- The SQL compare-and-write on a real database, the key table as a real unique constraint, and a record deleted meanwhile.

## errors: the writer

Pages: errors-under-the-field, help-beside-a-field, suggestions.

Three pages and their checks are written. Checks run clean in Chromium 153, Firefox 155 and WebKit 26.6, and each was seen to fail on a broken copy. The form test says only that the element pages do not link back.

**errors-under-the-field**
- Kept: the hint and error split, "you can stop here", the two-date rule, the `data-` words. New: a much shorter script, the same server page and script tried in both orders, and a new mistake (hidden words still describe the field).
- Contract I added: each question sits in its own `<p>` or `fieldset`; a reason is a `<strong>`, a hint a `<small>`. That is how the server's lines and this script share a field.
- Not tried: the browser's bubble, a screen reader.

**help-beside-a-field**
- Kept: the four ways and what stays on returning. New: tooltip code, a script for browsers without `interestfor`, and a mistake.
- Seen: Chromium closes a dialog together with its `interestfor` tooltip on one Escape. A popover low in a 390 by 700 window flips up over the field.
- Not tried: touch, a browser without anchor positioning. The old page's claims about older browsers are dropped.

**suggestions**
- Kept: the free field, the strict rule, asking about near duplicates. Left out: the late list, chips, and search with links, which is no longer on any page unless another one takes it.
- New: Playwright's Firefox and WebKit lists can be driven by keys; Chromium's could not.
- Differs from the old page: WebKit's list swallows the first Enter even on a word typed in full, and one Escape closes the dialog around the field. Firefox takes the reached word on Tab. Both match the middle of a word and neither ignores accents.
- `chips` is not linked, because the page draws no chip markup.

Two pages are just over 1,000 words (1,026 and 1,039), under the 1,200 limit.

Files are in `the repository`: `docs/recipes/` and `specs/007-recipes/probes/`, under those three names.

About the brief:

- `pages.md` and the task give chips as an element page for suggestions, but the plain 'several words' form draws no chips. I linked combobox only.
- 'Every answer in a table has its code' against the 900-word aim is tight for suggestions, which has four choices and a server table. The late list and search-with-links from the old recipe have no page in `pages.md`.
- The brief's list of parts has no place for 'what the native control does'. I put it as a `###` under The HTML.

Not settled:

- How the browser's own datalist behaves in Chromium and in installed Safari, Chrome and Firefox. The WebKit Enter and Escape results come from Playwright's build only.
- Whether any screen reader announces the reasons, the tooltip description or the datalist.
- Where 'search with links' (the half-remembered file) should live, since suggestions.md does not carry it.

## errors: the checker

Pages: errors-under-the-field, help-beside-a-field, suggestions.

**Checked and mended all three pages.** Each check is clean in Chromium, Firefox and WebKit (Playwright builds). `test/recipes.test.ts` now says only that element pages do not link back.

**False or broke, now mended**
- errors: a hidden input before a checkbox left the checkbox with no reason and no mark.
- errors: radios each in a `<p>` got one reason per radio.
- errors: "runs again at the click that sends" missed `requestSubmit()` and a button outside the form, which both send crossed dates. The old recipe said so.
- help: the tooltip hides when the pointer leaves, even with the focus still on the button. A click closes it in Firefox and WebKit.
- suggestions: `judge` read only the first of several `variety` fields, so the other words were dropped.

**Missing, now added**
- A second tooltip needs its own ids and anchor name.
- The server's comparison does not catch “ø” or “ł”, and `stock` must hold tidied words.
- The datalist matching the middle of a name, which the strict list relies on, now has a check line.

**Reworded:** two unreadable table rows in suggestions and one sentence about the popover.

**Tell writers**
- Try the sample on the markup that templates produce (hidden inputs, extra wrappers) and on every way of sending.
- Where a page says "several", run the server code on two values.
- Say what closes a thing as well as what opens it.

Found false:

- errors, 'one script for every form': a hidden input first in the <p> gave no reason and no aria-invalid (seen in three engines).
- errors: radios in paragraphs inside the radiogroup gave two reasons and marked the inputs.
- errors, agree rule: requestSubmit() and <button form=...> sent crossed dates (three engines).
- help, 'shows it while the pointer or the focus is on the button': it hid with focus still there (three engines); after a click it hid in Firefox and WebKit.
- suggestions, several fields under one name: judge returned a verdict for the first only.

Built:

- errors: a join form behind a search form and a dialog form (pattern, select, checkbox, textarea, two passwords, radios), driven in all three engines. I had to invent the password version of the two-answer rule (pick the form, change the comparison and the message).
- help: two icon tooltips in a dialog, from two copies of the sample. I had to invent the renaming of ids, anchor name and style selectors.
- suggestions: a strict city list with reset, reload and Back, and the server function on awkward stock. I had to invent how `judge` handles several words, which is now `each`.

About the brief:

- 900 words as the aim is tight once checking adds words: errors is at 1047 and suggestions at 1119, both under the 1,200 limit.

Not settled:

- The native datalist in Chromium, by pointer, and in installed Safari, Chrome and Firefox.
- No screen reader announcement was heard: reasons, tooltip description or datalist. The browser's bubble was not seen.
- WCAG 1.4.13 asks that hover or focus content stay until its trigger is removed. The tooltip hides when the pointer leaves while focus stays, in the script and in Chromium's own interestfor. The page now says what it does but not whether that meets the criterion.
- For several words, the page that asks about near misses is described in one sentence and not built or tried. Only `each` is checked.
- Where 'search with links' from the old recipe should live, since no page carries it.

## values: the writer

Pages: read-only-or-disabled, inherited-values, one-answer-changes-the-next.

Three pages and their checks are written. Each check is clean in Chromium, Firefox and WebKit, and each was seen to fail on three broken copies. `node --test test/recipes.test.ts` says only "does not link back" about my pages.

**read-only-or-disabled**
- Kept: output against text, and held while a question is open, with No first.
- New: the four-case table, what a read-only field skips (the `required` check), a hidden field for a locked choice, the jelly script, and the server's table and function.
- Dropped: the Copy button and the study's tools.
- Differs from the old recipe: nothing seen.

**inherited-values**
- Kept: the checkbox, the sentence, clear and reset, empty against absent.
- New: two native answers with no checkbox (a first option "As Jam says", and an empty field with a hint), the server side, and later changes of the inherited value.
- Changed: the script is four lines. It no longer unticks a box after typing and deleting, because nothing inherited here is empty.
- Dropped: the colour-input rule, for length.

**one-answer-changes-the-next**
- Kept: the script and "remember what was chosen".
- New: one grouped list first, then two steps, then the script; a server function that takes any of the three shapes.
- Dropped: the `input` event sent by the script, now one sentence and a link.

**Not tried:** a screen reader, an installed browser, a phone, a real server or database. The checks run the server functions on made-up requests.

About the brief:

- The brief says to aim at 900 words and that a page past 1,000 before checking is probably two. The first two pages are just over 1,000 (all under 1,200), and neither splits sensibly, so a checker should prefer cutting.
- 'Link only element pages that truly draw this markup' left a guess for inherited-values. I shaped its rows so that the property rows draw them once the two classes are added (looked at once in Chromium, not in the check).
- read-only-or-disabled: the brief asks for 'disabled, or absent' and 'not allowed to you'. The old recipe has nothing on permissions, so the 403 advice is new and untested beyond the sample function.
- I could not read the HTML-AAM mapping of output through the fetch tool (page truncated). The page rests on the status role as seen in the engines, not on a link to that mapping.

Not settled:

- Whether the property-row and field element pages should link back to these three pages (somebody else writes that).
- Whether a screen reader speaks the 'No Vranja in spring' status, and the reason beside a disabled field.
- inherited-values: without script, a person who clears a saved setting is served correctly. One who types and forgets the box gets a 422, and the page gives only its one-line message, not the filled page's code.

## values: the checker

Pages: read-only-or-disabled, inherited-values, one-answer-changes-the-next.

**Checked and mended: the three pages under `docs/recipes/` and their checks in `specs/007-recipes/probes/`.** All three checks pass in Chromium, Firefox and WebKit. `node --test test/recipes.test.ts` still fails two tests; the only lines naming these pages are the element pages that do not link back.

**False or broken, now mended**
- read-only: the script's direct `draw()` call lost the typed setting point after Back in Chromium. The call is removed.
- read-only: the script sample sent `jelly` and `point`, but the server read `set` and ignored the box, so a ticked jelly lost its figure. The field is now `set` and the function reads `jelly`.
- inherited: "use `??`, or the spread" was wrong for database rows, because a `null` left in `own` hides the inherited value.

**Missing, now added**
- read-only: what the server does on "Keep it" and "No", and a reason in words beside the script's field.
- inherited: a refused page must keep both hidden copies as they were, or the next Save silently drops the typed note. A colour or slider needs the checkbox.
- one-answer: what `data-in` is, what `/batches/new` answers with no season, that a saved disagreeing pair is judged once the season changes, and that an emptied choice is forgotten when Back rebuilds the page.
- Wording fixes: "that batch keeps 18", "the list empties", and who stores the note in the mistake.

**Proof:** five sample lines broken in copies (Chromium only), and each check caught its break. The property-row classes draw the inherited form as the page says (looked at in Chromium, not in the check).

**Not settled:** screen readers, phones and installed browsers. WebKit draws the read-only field about 2px narrower in the screenshot, though it otherwise looks the same; the sentence stays.

**Tell the next writer:** do not run a script's first draw at parse time when it disables or narrows a field. Make each sample's field names match the server function. Test `NULL` in merge advice.

Found false:

- read-only: 'The last three lines are for reset and for Back', and the draw() call lost the typed figure after Back in Chromium.
- read-only: a ticked 'It is a jelly' had no effect on the server function, so the figure was dropped.
- inherited: '`??`, or the spread' is false when own holds null (spread gives null).

Built:

- read-only: tried readonly on text, checkbox, radio, range, color, date, number and textarea, pressed Enter in the held field, and took the script through reload, Back and reset. I had to invent what the server does on No or Keep it, and the link between the jelly box and the server.
- inherited: drove the form through typing, unticking and ticking again, reset, reload, Back and Enter. I had to invent how the refused page fills the hidden copies.
- one-answer: a served form and a saved disagreeing pair through Back, reload, reset and keys. I had to guess what data-in was and what /batches/new answers with no season.

About the brief:

- The brief asks to finish with node --test test/recipes.test.ts clean, but the link-back rule fails for every page until somebody else edits the element pages.
- The 900-word aim and 1,200 limit leave a checker little room: all three pages are over 1,000 words after mending, and none splits well.

Not settled:

- Whether a screen reader speaks the 'No Vranja in spring' status or the reason beside a disabled field.
- Phones and installed browsers were not tried.
- inherited-values gives only a one-line message for the 422 page, not its filled-in markup.

## choosing: the writer

Pages: radio-select-checkbox-or-switch, picking-a-day, select-all.

**All three pages and checks are written. The checks run clean in Chromium, Firefox and WebKit, and each failed on a broken copy.** The form test still reports element pages that do not link back, and `./suggestions.md`, which is not written yet.

**radio-select-checkbox-or-switch**
- Kept: the choosing table, the `select multiple` near miss, what an empty group sends.
- New: code for every row, a `textarea` for "several of very many", the switch's CSS (forced colours, right to left, disabled), the empty-answer table and a server reader.
- Seen: Playwright's WebKit draws Safari's `switch` attribute; Chromium and Firefox draw a checkbox. A plain click on an unchosen word in `select multiple` leaves only that word.
- Left to other pages: the season and variety script, to `one-answer-changes-the-next`.

**picking-a-day**
- Kept: both persons, `min`, the arrow keys, `disabled` against `aria-disabled`, `step`.
- New: a server that redraws the list when a day was taken, a date check, one line on the calendar widget.
- Confirmed: the year passing through 2, 20 and 202 (Chromium), and WebKit stopping at the last free day. The GOV.UK sentence is on its page.
- Dropped: the calendar sample, and the note on `datalist`.

**select-all**
- All three parts fit, but at 1,174 words it leaves a checker only about 25. If it grows, "every row, on every page" is the part to split off.
- Kept: choice against view, the hidden ticked box, Print before Delete, the larger "all" as its own act.
- New: the version with no filter first, unchoosable rows in the count, the script for the larger "all" (it was only in the specimen), server code.
- Dropped: the Paid column, the bulk change form ("leave them as they are") and the sources on what other systems do. The bulk change form may deserve a page of its own.

**Not tried:** a screen reader, installed browsers, a phone, a real contrast theme, two bookings at the same instant, a database.

About the brief:

- The target of 900 words, and 1,000 before checking, did not fit these pages once every table row had its code: they are at 1,027 to 1,174.
- 'Element pages: field, calendar' for picking-a-day: the calendar does not draw this markup. I linked it as what goes beside the field, so test rule 7 now asks it to link back.
- 'All 40 on every page' together with rows that cannot be chosen: neither the brief nor the old recipe says what the number counts. I made it the choosable ('open') orders, and the server compares that number.
- Where the header box meets the filter, the old recipe gives no count wording for rows with no box. I chose 'N cannot be chosen', counting the rows shown.
- The HTML part asks for one whole page, but picking-a-day has two forms, so the list of days is given as a piece.

Not settled:

- Element pages need links back: src/components/choice.md, listbox.md, field.md, calendar.md and table.md.
- docs/recipes/suggestions.md, linked from radio-select-checkbox-or-switch, was not written at the last run.
- How a screen reader speaks the select-all count, and the word 'taken' on a disabled day.
- Typing a date in an installed Safari or Firefox.

## choosing: the checker

Pages: radio-select-checkbox-or-switch, picking-a-day, select-all.

All three pages had a fault that a person would have met. All are mended, and each page's check now holds in the three engines with no failures.

**False or broken, now mended**
- Switch: printed, on and off were the same empty track with no thumb. The media query now takes `print` too (seen in a Chromium PDF).
- List of days: Firefox (after Back or reload) and WebKit (after Back) put the dot back on a day taken since. The form counted as valid and sent no day. The radios now have `autocomplete="off"`.
- Select all: a server-disabled box is switched on by the filter script, then ticked and sent. The old recipe warned of this and the new page had lost the warning. It is back.

**Added or tidied**
- The day server now says where `day` comes from.
- Select all: the Find field goes above the form, the number 40 is said to stand in three places, and a second Delete is linked to "sent twice".
- The ARIA source moved out of the "Tested" part, where it sat against the next heading.
- One line was cut to keep select-all under 1,200 words.

**Checks**
- `test/recipes.test.ts` still fails for my pages only on element pages that do not link back, which somebody else writes. The `suggestions.md` link now resolves.
- New check lines cover print, the dot coming back, the disabled box and the second Delete. I saw the print and dot lines fail on a broken copy. The disabled-box line asserts the trap itself.

**Not settled**
- A switch saved on the server has advice ("put the switch back and say why") but no code. I did not add any, because two quick presses need more than a few lines to get right.

**For a writer:** tick a choice, change what the server offers, then use Back and reload. Print anything drawn with backgrounds. When an old recipe says "do not", keep that sentence.

Found false:

- radio page, CSS block: 'colour is not the only mark' fails on paper. A Chromium PDF showed checked and unchecked identical, with no thumb.
- picking-a-day, list of days: after a day is taken, Firefox (Back and reload) and WebKit (Back) restore the dot on the disabled radio. checkValidity() is then true and no `day` is sent.
- select-all, with the filter: a `disabled` box for a row that cannot be chosen is re-enabled on pageshow, ticked by the header and sent.

Built:

- From the mended pages: a Sunday market stall with the day server renamed. It booked in Chromium and Firefox; by WebKit's turn my shared server had no free day left, so it was not exercised there.
- A jars list from the select-all blocks with other rows: run in Chromium and Firefox, and the count was correct. WebKit stopped at the stall step before reaching it.
- A switch from the CSS alone: toggles in Chromium and Firefox.
- Invented while reading: how the server's `ask` gets `day` (now said), and where on the page the Find field goes (now said). A server-saving switch would need invented code.

About the brief:

- The word limit left select-all no room for a checker's additions: 1,174 before checking, 1,196 after.
- 'If your server can refuse the change' on the switch asks for behaviour that no row or code covers, and the brief does not say whether a server-saving switch belongs to this page.

Not settled:

- Code for a switch that saves to the server and can be refused.
- Real printing in Firefox and Safari: only a Chromium PDF was made, though the `print` query applies to all.
- The switch in an installed browser, a real contrast theme or a phone.
- How a screen reader speaks the select-all count and 'taken' on a disabled day.
- Typing a date in an installed Safari or Firefox.

## places: the writer

Pages: sidebar-drawer-or-dialog, filters-beside-a-list, a-page-changed-by-script.

Three pages and their checks are written under the repository (`docs/recipes/`, `specs/007-recipes/probes/`). All three checks are clean in Chromium, Firefox and WebKit, and each was seen to fail on broken copies. The form test's only lines for these pages are element pages that do not link back.

**sidebar-drawer-or-dialog**
- Kept: the deciding question, the aside, notes kept by address, focus to the heading when the panel is out of sight. Left out: the shell and the filter.
- New: CSS that pins a dialog to an edge, where the focus goes in each, and `show()` as the mistake.
- Differs from the old: "out of sight" is now a rectangle test, so a sticky bar over the heading is not detected (not tried). In WebKit a dialog opened by `command` drops focus on close; one script line fixes it.

**filters-beside-a-list**
- New: one GET form in a `details`, the server's function, the count, removal links, none found, and submit-on-change as the mistake.
- Seen: after sending, Back left the box ticked beside an unfiltered list, in all three. `autocomplete="off"` plus `form.reset()` on `pageshow` fixes it.
- Seen: `::details-content` does not show a closed fold in Playwright's WebKit, so the page uses a script.

**a-page-changed-by-script**
- New: a Navigation API router, the framework questions, and writing after the `#`.
- Differs from the old: `focusReset: 'manual'` is not needed once the script calls `focus()`. Firefox 155 fires a second `navigate` for a `download` link, with `downloadRequest` null, so the router also reads `sourceElement`.

Not tried on any of the three: a screen reader, an installed browser, a phone. Two pages are just over 1000 words (1089 and 1027), under the 1200 limit.

About the brief:

- It names chips as an element page for filters, but chips draws remove buttons, and a filter removed with no script is a link. Only disclosure is linked.
- The old recipe called its filter dialog 'this needs the kit'. The page writes the edge CSS itself, and names class="drawer" only under With insufferable.
- For a-page-changed-by-script the element is 'tabs or link'. Tabs has no address support and the sample uses plain buttons, so only link is linked.
- 'Keep the check under a minute' depends on load: the router check took 82 s at a load average near 60, and 43 s when it was quieter.

Not settled:

- Whether installed Safari also drops focus after a command-opened dialog, or fails to show ::details-content. Only Playwright's WebKit 26.6 was seen.
- A filter page or a swapped page kept alive for Back was tried in Chromium only (filters) or not at all (router).
- What a screen reader says when the router focuses the new heading. The page relies on a cited user test.
- Failed load in the router: the check shows the browser asks again, but not what WebKit then displays.
- No element page links back yet: drawer, dialog, disclosure, link.

## places: the checker

Pages: sidebar-drawer-or-dialog, filters-beside-a-list, a-page-changed-by-script.

All three pages and checks are mended. The checks run clean in Chromium, Firefox and WebKit. `node --test test/recipes.test.ts` shows only the four "does not link back" lines for these pages, which belong to another writer.

**False, and mended**
- Router: `history.pushState`/`replaceState` from any other script fetched and swapped the page.
- Router: an answer with `main` but no `nav` wrote the word "null" in place of the menu.
- Router: "sent forms stay the browser's" holds for POST only. A GET form is swapped.
- Router: the Gatsby study was reported short. Its final advice is a skip link plus a live region.
- Filters: any other form higher on the page (a header search) made the script throw.
- Filters: `form.reset()` on every `pageshow` wiped what was typed before the page had loaded. It now resets only when `event.persisted`.
- Filters: the script does not "hold" the fold open, since the summary still closes it. The unfiltered title carries no count.

**Missing or unclear, and mended**
- Drawer: "needs no script" sat beside a Safari script, and older browsers were not mentioned (now "we expect"). "First style" meant the first rule.
- Router: "Forward, the focus goes to the new heading" meant any new page.

Each new check line for the script mends was seen to fail with its mend taken out.

**Not restored from the old drawer recipe**: table rows (`closest('li')` breaks in a table), a panel row filtered away before Close, and a `required` field in a hidden panel blocking Save.

**Tell the writer**: put each sample on a page with the things real pages have (a header form, other scripts using history, a slow image, a page without the part you swap), and read a cited study to its end.

Found false:

- Router: replaceState caused a GET of the page in all three engines.
- Router: following a link to a page with no nav left the text 'null' where the menu was, in all three engines.
- Router: a GET form was fetched and swapped, not left to the browser, in all three engines.
- Router: the Gatsby article recommends a skip link and a live region for everybody, read on the page itself.
- Filters: with another form first, 'Cannot set properties of null' in all three engines.
- Filters: text typed while an image was still loading was emptied at pageshow, in all three engines.
- Filters: at 1200 px one click on the summary closed the fold; the unfiltered title is 'Batches' with no count.

Built:

- Drawer: a right-to-left page with a 60-field edge dialog, tried by click and by key. It pinned left, scrolled, and returned focus (WebKit needs the printed line after a click). To ship it I had to assume what an older browser does.
- Filters: the printed page with a second form in the header and a slow image. Both broke the printed script.
- Router: my own two and three page site with GET and POST forms, download, redirect, fragment, a page with no nav, and another script calling replaceState. I had to invent that every page has a nav.

About the brief:

- 'Keep the check under a minute' depends on load. The router check took 46 s here, and the writer saw 82 s.
- The brief does not ask a sample to be tried beside other things on a page (a second form, other scripts, slow resources). That is where four of the faults were.

Not settled:

- Installed Safari, a screen reader and a phone were not tried.
- A filter page kept alive for Back was tried in Chromium only, and the router not at all.
- Router with the network off: Playwright's WebKit kept the old page under the new address, so 'the browser loads the address itself' showed nothing there. It may be the tool's offline mode.
- What a browser without commandfor does is written as 'we expect' and was not tried.

## moving: the writer

Pages: docs/recipes/menu-or-links.md, docs/recipes/tree-or-nested-links.md, docs/recipes/one-element-alone.md.

Written: `docs/recipes/menu-or-links.md`, `tree-or-nested-links.md`, `one-element-alone.md`, each with its check in `specs/007-recipes/probes/`. All checks are clean in the three engines and each was seen to fail on a broken copy. The form test says only that menu.md, popover.md and tree.md do not link back. Nothing was committed or built.

**menu-or-links** (1193 words, so very tight; by the brief it is probably two pages)
- Kept: the table and the near misses. New: a small menu script of its own, the checklist, and a no-script form version.
- The popover of buttons closes after a choice with `popovertargetaction="hide"` and no script. The old recipe said that version stays open.
- The check caught a bug of mine: opened by an arrow key, the menu stood away from its button until `showPopover` was given its source.

**tree-or-nested-links** (1075 words)
- Kept: the answer and the folds script for links to places on the same page. New: the server-marked page, radio buttons in nested lists, the tree checklist and the auto-submit mistake.
- The tree itself has no code of ours on the page, only the W3C example (which says it is not for production) and our element. No tree was tested against the checklist.

**one-element-alone** (948 words)
- All five elements work with their script alone, each served from only the files the table names. The CSS lines were tried.
- The scripts tried are the current `dist/`, not release 0.5.5, which differs a lot. The page says so. 0.5.5 and a bundler were not tried.

Not tried anywhere: a screen reader, a phone, an installed browser.

About the brief:

- The 1,200-word limit counts code. Menu-or-links needs a menu script, a checklist and three samples, and fits only by cutting; it is probably two pages.
- 'Every answer in a table has its code' cannot be met for a tree within the limit: I linked the W3C example and our element instead.
- The brief does not say that one-element-alone's check needs a built dist/; I used the one there (31 December) and did not build.

Not settled:

- Whether menu-or-links should be split in two.
- Whether one-element-alone should wait for the next release, since npm users have 0.5.5 and it was not tried.
- The element pages menu.md, popover.md and tree.md still need their links back (not mine to write).

## moving: the checker

Pages: menu-or-links, tree-or-nested-links, one-element-alone.

**All three checks hold in the three engines.** `node --test test/recipes.test.ts` now reports only the missing back-links for these pages. I broke one sample per page in a copy, and each check caught it. Nothing was built or committed.

**False, and mended**
- `one-element-alone`: "the three small files beside it". Menu and combobox import two. It now says "the small files it imports".
- `menu-or-links`: the buttons script said "Quince" for every row, so my two invoice rows both reported Quince. The record is now in `data-menu`.
- `menu-or-links`: "starts with the word it shows" linked to a source that only requires the name to contain it. "Starts with" is its best practice.
- `menu-or-links`: "found by nobody" is now "nobody can see".
- `tree-or-nested-links`: "nothing is sent until Save". Enter on a radio button also sends.
- `tree-or-nested-links`: "cannot reach Archive without passing it" is true of the arrows only, not of a pointer.

**Missing, and added**
- `one-element-alone`: nothing said how to hear a choice. A plain click listener also hears the unavailable menu item, already cancelled, and would act on it. The tree's `command` event is heard at the document only in the capture phase. Added "What you hear", with a tested script.
- `one-element-alone`: the 0.5.5 table has no `grid` (read from the tag).
- `menu-or-links`: a `disabled` item stops the menu's arrows. In Safari's engine, a choice made by pointer in the plain button list loses the focus. The form sample now says why it has no text fields.
- `tree-or-nested-links`: a tree built from the list alone worked by keyboard, but I had to invent the click, hiding shut lines and marking the chosen one. Two rows added. The radio and contents samples are now called pieces, and three unclear sentences are rewritten.

**Could not settle**
- Screen readers, and 0.5.5 as installed from npm.
- The menu script still stops at an item hidden by script, as we expect from the code; I did not try it.
- `menu-or-links` is at 1,179 of 1,200 words, so the next addition means splitting it.

**Tell writers**
- Try a sample with two of the thing on one page. A name typed into a script passes a one-row check.
- For every control you hand over, show how the page learns what was chosen, and what it hears from an unavailable one.
- A checklist must be built from, not only read: it left out the pointer and what the eye sees.

Found false:

- 'the three small files beside it': the imports in dist/components/menu.js and combobox.js are only elements and keys.
- 'the button's name starts with the word it shows', cited as a rule: the WCAG Understanding page requires 'contains'.
- The action script reported 'Quince' for another row: run with two rows.
- 'nothing is sent until the button': Enter on a radio button submitted the form in all three engines.
- 'The person cannot reach Archive without passing it': a pointer can.

Built:

- menu-or-links: two invoice rows with menus. Both scripts worked, but I had to invent how the action learns which row it belongs to.
- tree-or-nested-links: a three-level tree written from the checklist alone, and the radio sample with Enter and Right. I had to invent the click behaviour, hiding shut lines and the look of the chosen line.
- one-element-alone: menus in table rows, a three-deep tree, a combobox in a form, two tab sets and a 60-row table, all from dist/. I had to invent the listeners for the menu and the tree.

About the brief:

- The 1,200-word limit counts code, so a checker's mends on a page with scripts have to be paid for by cutting prose.
- The brief does not say that the check for one-element-alone needs a built dist/. I used the existing one, whose files are newer than their sources.
- 'A tree built to the list' was left untried by the writer, although a checklist page can only be checked by building from it.

Not settled:

- Whether menu-or-links should be split in two.
- Whether one-element-alone should wait for the next release: 0.5.5 was not tried.
- Nothing was tried with a screen reader or on a phone.

## tables: the writer

Pages: tabs-folds-or-headings, table-or-grid, reordering-rows.

Three pages and their checks are written. All checks run clean in Chromium, Firefox and WebKit, and each was seen to fail on a broken copy. The form test's only lines about them are element pages that do not link back (disclosure, tabs, table, choice). Nothing was committed or built.

**tabs-folds-or-headings** (`docs/recipes/`, check in `specs/007-recipes/probes/`)
- Kept: folds with the `id` inside, the margin line, the print line, the shared-name warning. New: a plain tab script, and older-browser versions from MDN's data.
- Differs from the old recipe: a link can reach a tab panel. `hidden="until-found"` with `beforematch` does it in all three engines, so Find and paper need not be lost either (Find not tried). The old `currententrychange` script and its late-script limits are gone.
- After a reload with a `#`, Chromium showed the first tab; Firefox and WebKit showed the linked one.

**table-or-grid**
- Kept: the read table, the table of fields, the key counts (seen again with a small grid in the check). New: the list of grid keys, server-side sorting, the arrow in CSS.
- The grid has no code on the page: it links to the APG examples. The list was not run against them.

**reordering-rows**
- Kept: radios with two buttons beside the list, move the neighbour, the button-per-row mistake.
- New: one request for both the script and no script (row, step, and the order the person saw). A `303` repeats safely and a `409` covers a changed or deleted row. This replaces the old "send the place". `place` is accepted for dragging, for which there is no code.
- A refused or failed send stops further moves and shows an alert with a link.

**Tool quirks for other writers:** in Playwright's WebKit the first arrow press did not scroll an otherwise untouched page, and the second did. In Firefox, an open validation bubble swallowed the tool's next click.

**Length:** 1074, 1104 and 970 words. The first two are over 1,000 before checking, so the checker has under 130 words of room.

About the brief:

- It asks for all three of headings, folds and tabs in code, a grid key list and a server side within about 900 words. Two pages passed 1,000 before checking.
- It names table or listbox as the element page for reordering rows, but neither draws an ordered list of radio buttons. choice.md does, so it was linked.
- The fixed part names leave no heading for dragging or for the grid's keys. Both went under '### ' inside 'What a script adds'.
- 'Every answer in a table has its code, or a link to it' does not say whether a link to outside examples is enough for a grid. I took it that it is.

Not settled:

- Find in the page into a fold or an until-found panel was not tried; the page says what browser data and the standard say.
- What older browsers do with a shared `name`, `::details-content` and until-found is from MDN's data and expectation; none was run.
- No screen reader: the hidden until-found panel, the grid, and the reorder output and alert.
- The grid keys were taken from the APG pattern and not run against its examples.
- Dragging has no sample and was not tried; the server's single transaction is advice.
- The element pages disclosure, tabs, table and choice need links back, which somebody else writes.

## tables: the checker

Pages: tabs-folds-or-headings, table-or-grid, reordering-rows.

Checked and mended the three pages. All three checks pass in Chromium, Firefox and WebKit. `node --test test/recipes.test.ts` has only the four "does not link back" lines left for these pages, which are somebody else's.

**False, now mended**
- Reordering: after reload or Back the browser restored the chosen radio by its place, on another row (Firefox and WebKit in my trials, Chromium too after a redirect). The next press would move the wrong one. The form now has `autocomplete="off"`, with a reason.
- Table of things to press: Firefox put an old tick on another order after a reload. Same mend.
- Tabs: with `until-found` read as plain `hidden` (older browsers, imitated with `hidden=""`), the second panel did not print. The print rule now has `display: block`.
- Folds: "closed after a reload unless a link opens one" failed in Chromium, which sometimes left the linked fold closed.
- until-found support: Safari 26.2 is still marked partial in the browser data, not complete.
- Reordering: "the same move again, as after two presses" is false with the script, where two presses are two moves. The row now says "the same form again, sent twice".

**Missing, now added**
- A button in a row of the fields table is what Enter presses, unless a Save stands above the table.
- The key counts assume the grid is entered on its first heading, which the page's own key list says need not take the focus. Now stated.
- What `query` is in the sort code, and that the links drop other parameters.
- Dragging must send `order` as well as `place`.
- "Buttons beside the list" now says under, and the `scope` sentence is rewritten.

**Sources:** the cited pages I opened say what the pages say; the until-found wording was the one exception.

**Could not settle:** Find in the page, screen readers, real paper, real older browsers, and the grid keys against the APG examples as run.

**Tell writers:** try reload and Back on every radio or tick box whose list the server can change, in all three engines. "Older browsers" needs each CSS rule tried against the fallback, not only the markup.

Found false:

- reordering-rows: choosing a row, changing the server's order, then reloading or going Back chose another row (Playwright Firefox and WebKit).
- table-or-grid: tick order 42, add order 40 on the server, reload in Firefox: order 41 was ticked.
- tabs-folds-or-headings: with hidden="" in print media the hidden panel had height 0 despite the printed rule.
- tabs-folds-or-headings: reloading /folds#spain in Chromium left Spain closed on two of four tries.
- tabs-folds-or-headings: MDN data marks until-found in Safari 26.2 as partial (no scroll to the match).
- reordering-rows: two clicks with the script moved the row two places, against the answer table's wording.

Built:

- tabs-folds-or-headings: a shipping FAQ with named folds and headings in the summary, and a three-panel tab strip with links into a panel and to a panel itself. It worked; I invented nothing. Two strips on one page would need another id, which is easy to see.
- table-or-grid: a sorted loans table from the sort code. I had to guess what `query` was. I did not write a grid from the key list: the page gives no grid code and sends you to the APG examples.
- reordering-rows: a four-jar queue with a server built on `move` and the page's 303 and 409. I had to write the page rendering from the prose, and found the wrong row chosen after reload and Back.

About the brief:

- It does not ask a writer to try reload and Back on choices; that is in the checker's steps only, and it is where two pages failed.
- "Aim for 900 words" does not fit these three: after mending they are about 1,000 to 1,170 by `wc -w`, close to the limit of 1,200. table-or-grid is the likeliest to need splitting.

Not settled:

- Find in the page into a closed fold or an until-found panel: no tool here can press it.
- No screen reader was used on the hidden panel, the grid, or the reorder output and alert.
- Older browsers were not run; the until-found fallback was only imitated with hidden="".
- Chromium's reload of a fold named in the address is uneven, so the check asserts it only in Firefox and WebKit.
- Whether the fields table should also have autocomplete="off": its fields have distinct names, and I did not test a reload after rows are added.

## going: the writer

Pages: late-empty-or-failed, delete-or-undo, focus-after-removal.

**All three pages and checks are written.** Their checks run clean in Chromium 153, Firefox 155 and WebKit 26.6, and each was seen to fail on a broken copy. The form test's only remaining lines about them are the six "does not link back" lines. Nothing was committed or built.

Files are in `the repository`: `docs/recipes/<page>.md` and `specs/007-recipes/probes/<page>.mjs`.

**late-empty-or-failed**
- Kept: the question counter, dropping stale rows, and the redirect and timeout handling.
- New: the none / none yet / none that match / may not see / could not load sentences with their statuses, signed-out and 403 handling, and a mistake sample.
- Broken copy: with the counter line removed, the older answer wins and the check fails.

**delete-or-undo**
- Kept: keep, act or ask; the line with its way back; Cancel with `autofocus`.
- New: a table-row version with no script, and the server table including too late and twice.
- Dropped: the draft note, the swapped figure and the key shown once.
- Seen: WebKit does not return focus after a clicked opener and Cancel. A `#` that names something else skips `autofocus`.
- Broken copy: with `autofocus` removed, the check fails.

**focus-after-removal**
- Kept: the place table, `take`, the held-Enter guard and the redraw by record.
- New: one label list with an optional dialog, a message sample, and the script asking with `Accept: application/json` and counting only `204` as done.
- Broken copy: with the repeat guard and the "was the person in it" test removed, the check fails.

**Not tried:** screen readers, installed browsers, phones, a real held key, and anything a real server promises.

**Length:** all three are 1030 to 1105 words, over the 900 aim and the 1,000 "probably two" line, under the 1,200 limit. I did not split them.

**For other writers:** a check that reads the focus and the list in two calls can pass a broken sample. State held by the check's server also leaks from one engine to the next. Both happened here and are fixed.

About the brief:

- The task lists 'None, none yet, none that match, could not load' without saying how 'none' differs from 'none yet'. I took 'none' as one picker having picked none and 'none yet' as an empty notebook, and added 'may not see' from empty.md.
- Element page 'status' for delete-or-undo: it draws dot marks, not a role=status line, and the page uses neither, so I linked dialog and table instead. The table page will need a link back from two of these recipes.
- Element pages empty and skeleton for late-empty-or-failed: the sample uses neither class, so the page only points to them as a way to draw a nothing or a wait.
- '## The question' is not an allowed part, so it is a '###' under 'The HTML'.
- The 900-word aim was hard to meet with whole scripts: all three pages ended between 1,000 and 1,200.

Not settled:

- What a screen reader says at the autofocused line, at the dialog and in the status line.
- Whether real Safari needs Option for Tab to reach Put back (the page says 'we expect').
- What an older browser without commandfor does with the dialog button (the page says 'we expect').
- Whether any of the three pages, all over 1,000 words, should be split.

## going: the checker

Pages: late-empty-or-failed, delete-or-undo, focus-after-removal.

All three pages had something false. All are mended; their checks pass in Chromium, Firefox and WebKit, and `node --test test/recipes.test.ts` shows only "does not link back" lines for them.

**False, now mended**
- late-empty-or-failed: on a page the server had filled, Show followed by a failed reading wiped the rows. `shown` now starts from the form.
- late-empty-or-failed: after Show, reload or Back could leave the choice over an empty list with no words. The script now writes the question into the address (`history.replaceState`), with one bullet saying why.
- focus-after-removal: `redraw` threw, and did not redraw, when the focus was in another list on the page.
- focus-after-removal: Enter held on the message's Close pressed Print 4 times. The block now ignores repeats.
- focus-after-removal: "else the list's heading" had no code; with no adding field the focus fell to the page.

**Missing, now added**
- delete-or-undo: code for `command="close"`; only the latest removed line has `autofocus`.
- focus-after-removal: the `accept: application/json` header in the server table; a clearer "question" row.

Mends that can be checked have new check lines. I broke most of them in a copy and saw the checks fail. The `autofocus` clause is server advice, with no line.

**Order:** I read the pages and noted doubts first, but opened the checks and old recipes before running my own trials.

**For writers:** try a page the server already filled, then reload and Back after the script has acted; put a second list on the page; hold Enter on every block's button, not only the main sample's; check that every "else" in a table has code.

Files are in `docs/recipes/` and `specs/007-recipes/probes/`. Nothing was committed or built.

Found false:

- late-empty-or-failed, 'Ask for Ada again and hers stay': false on a server-filled page; the rows were cleared and it said 'There may be some' (3 engines).
- late-empty-or-failed script: after Show then reload (Chromium, WebKit: empty choice and list; Firefox: choice over empty list) or Back (all three: choice over empty list, no words).
- focus-after-removal redraw: TypeError on null when the focus was in another list (3 engines).
- focus-after-removal, message sample: Enter held on Close pressed Print 4 times (3 engines).
- focus-after-removal, 'else the list's heading': the focus was on BODY (3 engines).

Built:

- Scratch trial scratch/swarm/check-going/t1.mjs: late list opened from a link with rows already there, then Show, failure, reload, Back. Invented: how the script learns what the server's rows answer.
- Same file: the labels list beside a navigation list, drawn again; a list with no adding field; Enter held on the message's Close. Invented: nothing, but the page's code did not cover any of the three.
- delete-or-undo: a note dialog built from the table's one line. Invented: the opening button and the dialog around the close button, which follow the question sample.

About the brief:

- The brief has the checker build from the page before reading its check, but gives no step that forces that order when several pages are read in one go.

Not settled:

- What a screen reader says at the autofocused line, the dialog and the status line.
- Whether real Safari needs Option for Tab to reach Put back, and what an older browser does with commandfor (both still 'we expect').
- late-empty-or-failed: a hand-written link with an unknown picker, or a form restored late by an installed browser, was not tried.
- All three pages are over 1,000 words (1,050 to 1,150); whether to split them is the author's call.
