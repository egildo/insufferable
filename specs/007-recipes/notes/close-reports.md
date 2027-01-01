# What the writers and checkers of the element pages and the guides reported

As they wrote it, 1 January 2027. [The handover](./close-handover.md) says what came of it.

## Element pages: writer 1

All 14 pages now open in the required order: what it is, When not, recipes where there are any, then the sample. Sentences that already said "when not" lower down (tabs, menu, popover, tooltip, drawer) were moved up and removed below. `node --test test/standard.test.ts test/recipes.test.ts` passed 17 of 17 on my last run. One thing to look at: the menu recipe and the menu element differ on aria-haspopup.

| Page | What changed | From |
| --- | --- | --- |
| tabs.md | Added what it is for. Moved the paragraph on linking, searching and printing up as When not, keeping the fact about hidden panels, and added the radio group case. Recipes line moved up. | src/components/tabs.md old line 14; the brief's model; docs/recipes/tabs-folds-or-headings.md:14 |
| segmented.md | Added what it is for, plain words for 'no custom element', When not (tabs, link, choice rows) and a new recipes line. | docs/recipes/link-tab-or-radio.md:15; manual.md section 5 (radios and rows); choices.md |
| link.md | What it is now says what a link is for, without ':any-link'. Added When not (button, tabs, radio button); added a second recipe. | https://www.w3.org/WAI/ARIA/apg/patterns/button/; docs/recipes/link-tab-or-radio.md |
| breadcrumb.md | Added what it is for and When not (site menu, the way the person came, pagination). No recipes line. | https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/ (pages above, in hierarchical order) |
| pagination.md | Added what it is for, When not (views of one record, breadcrumb, steps) and a recipes line of three. | docs/recipes/link-tab-or-radio.md:33; manual.md section 5 (a wizard's buttons are the steps) |
| menu.md | 'Things to do, not places to go' moved up as When not, with the form-answer and two-buttons cases. Recipes line moved up. | src/components/menu.md old line 15; docs/recipes/menu-or-links.md:5 and :17; manual.md section 5 |
| popover.md | The dialog and menu bullet moved up as When not; what it is for moved into the first paragraph. Recipes line moved up. | src/components/popover.md old line 14; docs/recipes/help-beside-a-field.md:11-13 |
| tooltip.md | Added when it shows. The 'needs to learn' and 'buttons and links only' points moved up as When not; the naming rule stays below. | src/components/tooltip.md old lines 11 and 13; docs/recipes/help-beside-a-field.md |
| dialog.md | Plain words in the first paragraph. Added When not (popover, aside or pane, undo rather than ask). Recipes line moved up. | popover.md; drawer.md old line 20; docs/recipes/delete-or-undo.md:5 and :13 |
| drawer.md | 'Looking or changing, then leaving' moved into what it is; the inspector and show() warning moved up as When not. Recipes line moved up, with filters added. | src/components/drawer.md old line 20; docs/recipes/sidebar-drawer-or-dialog.md:5 |
| disclosure.md | Added what it is for and When not (headings, tabs, menu). Recipes line moved up. | docs/recipes/tabs-folds-or-headings.md:11 and :14; docs/recipes/menu-or-links.md:5 |
| tree.md | Added what it is for, plain words for 'APG ... selection apart from focus', and When not (nested links, radio buttons). Recipes line moved up. | docs/recipes/tree-or-nested-links.md:11 and :115 |
| shell.md | Added an example of its use, When not (a page with an aside, a drawer) and a recipes line. | docs/recipes/sidebar-drawer-or-dialog.md:5; src/components/shell.md:3 |
| splitter.md | Plain words for 'vertical and variable'. Added When not (divider, slider, no splitter). No recipes line. | divider.md; slider.md; src/components/splitter.md old line 40 (the shell gives the pane its widths) |

Where a recipe and a page disagree:

- docs/recipes/menu-or-links.md:112 and :153 say the menu's button takes aria-haspopup="menu"; src/components/menu.ts writes none, and menu.md (Writes, Default) names only the expanded state the platform exposes. Not mended, and not tried in a browser.

Not settled:

- No recipe answers a splitter or breadcrumb question, so those two pages have no recipes line.
- The When not paragraphs for breadcrumb, splitter and shell rest on a standard and on neighbouring pages more than on a tried recipe.
- Nothing was opened in a browser; the change is to text only.

About the brief:

- The brief's model paragraph for tabs leaves out the page's fact that a link into a hidden panel changes the address and shows nothing, though the brief asks to keep any fact a moved sentence carried. I kept the fact and reworded the model to stay within 60 words.

## Element pages: writer 2

All 14 pages now open in the brief's order. Each has a "When not" of under 60 words. test/standard.test.ts and test/recipes.test.ts pass, 17 of 17, including test 9 across all pages at the last run.

Sentences that already sat lower down were moved up and removed below (field, choice, combobox, listbox, calendar, slider, count, kbd, icon). Nine pages gained a recipe line or extra links. Only files in src/components named as mine were changed. Nothing was built or committed.

Two disagreements with recipes remain for someone to decide, both on the property rows page: `<output>` for read-only values, and role="alert" for a conflict caused by someone else.

| Page | What changed | From |
| --- | --- | --- |
| field | Added what it is for. When not: a number field for a measure, and a select where answers must be read. Moved the decimal sentence up and the recipe line to third place. | src/components/field.md (old line 11); docs/recipes/decimal-numbers.md:5; docs/recipes/radio-select-checkbox-or-switch.md:5 |
| choice | Added what it is for. Moved the switch/checkbox sentence into When not, and added the toggle button and the select. Recipe line moved up. | src/components/choice.md (old line 11); docs/recipes/radio-select-checkbox-or-switch.md:5 and :18 |
| choices | Added what it is for. When not: plain boxes or a segmented control for short answers, links for places. Added a recipe line. | docs/recipes/radio-select-checkbox-or-switch.md:5; manual.md:92; docs/recipes/menu-or-links.md:5 |
| combobox | The fixed-list bullet became When not, hedged to 'only listed words'; added menu for commands. Recipe line moved up whole. The base-select detail is no longer on this page; field.md already states it. | src/components/combobox.md (old line 13); docs/recipes/suggestions.md:5; docs/recipes/menu-or-links.md:5 |
| listbox | Added 'stays in view'. Moved the 'use checkboxes' and long-options advice into When not, keeping the Chromium fact below. | src/components/listbox.md (old lines 21 and 38) |
| calendar | The 'use input type=date' bullet became When not, with radio buttons for a free day. The first paragraph now says it is for a month that stays in sight. Recipe line moved up. | src/components/calendar.md (old line 9); docs/recipes/picking-a-day.md:11-12 |
| slider | Added what it is for. When not: a text field for an exact figure, meter or progress for a figure nobody sets. Added the decimal numbers recipe. | src/components/slider.md (old line 10); docs/recipes/decimal-numbers.md, table 'Which field' |
| properties | Explained 'inspector'. When not: fields for a new record, a dl for fixed values, a table for records. Added two recipes to the line. | docs/recipes/read-only-or-disabled.md:11; the table sentence rests on HTML's own use of table |
| button | Added what it is for. When not: a link to go somewhere, checkbox or radio for an answer sent later. Added four recipes. | docs/recipes/link-tab-or-radio.md:5; docs/recipes/menu-or-links.md:5 |
| toolbar | Said what one tab stop means. When not: plain buttons for one or two, segmented for a view, links for places. Added two recipes. | WAI-ARIA APG toolbar pattern (a toolbar only for three or more controls); docs/recipes/link-tab-or-radio.md:15; docs/recipes/menu-or-links.md:5 |
| chips | Added an example of use. When not: a tag for a word that stays, checkboxes for choices turned on and off. Added two recipes. | src/components/chips.md, 'Not built' (a chip is not a choice); src/components/tag.md |
| count | Added an example. Moved the role=status sentence from Sends into When not. Added a recipe. | src/components/count.md (old line 27); docs/recipes/names-and-announcements.md:42 |
| kbd | The second opening paragraph (typed text is not written as kbd) became When not. Added a recipe. | src/components/kbd.md (old line 5) |
| icon | Said what it is for. Moved 'Search Search' from Reads into When not, and added where an icon button takes its name. Added a recipe. | src/components/icon.md (old line 22); src/components/button.md, 'Reads' (icon button) |

Where a recipe and a page disagree:

- src/components/properties.md:24 says a value only read is an <output>; docs/recipes/read-only-or-disabled.md:50-52 says output is for results and is announced as a status. Not mended: properties.css places output, not plain text, among read-only values, and dev/properties.html uses it for '1 of 3'. My When not sends fixed lists to a <dl>.
- src/components/properties.md (notice in a row) and dev/properties.html:49,69 make a conflict from another writer role=alert; docs/recipes/names-and-announcements.md:68 says interrupt only for bad news about the person's own press. Not mended.
- src/components/calendar.md said to find a date by its weekday, put the month beside the field; docs/recipes/picking-a-day.md says the date field's own picker does that. Mended in the page.
- src/components/combobox.md said a fixed list takes a <select>; docs/recipes/suggestions.md also allows a datalist with a rule for a long strict list. Mended by saying 'start with a select' for listed words only.

Not settled:

- Neighbour pages (segmented, link, menu, tag, table, meter, progress) were being written by others; I did not check their final 'When not' against mine.
- Nothing was viewed in a browser. I opened the main recipes I linked from, but only skimmed or searched delete-or-undo, focus-after-removal's end, where-a-message-goes, focus-and-keys and names-and-announcements.
- The toolbar's 'one or two buttons' follows the W3C's advice as I recall it; I did not fetch the page to confirm it.

About the brief:

- The scratch folder named in the task did not exist and had to be created.

## Element pages: writer 3

All 14 pages now open in the brief's order: what it is, When not, recipes where there are any, then the sample. Meter and spinner have new first paragraphs. Sentences moved up were removed below.

Test 9 and the two test files report nothing about my pages. Other people's pages still fail test 9. I changed only my files, in src/components, and committed nothing.

For the checker: the avatar list may need role="list" (unchecked), and the HTML standard links in my sources were not opened.

| Page | What changed | From |
| --- | --- | --- |
| table.md | Added 'When not' (CSS for layout; grid only where several things are pressed over many rows), moved the read-table grid sentence up into it and the recipe line to the top. | before-components/table.md:46 and :63; docs/recipes/table-or-grid.md (bold answer); layout with CSS: https://html.spec.whatwg.org/multipage/tables.html#the-table-element |
| card.md | Said what it is for; added 'When not' (clickable block, callout, card round every section) and took 'a card is not a link or button' out below. | card.md:18 as before; specs/007-recipes/brief-elements.md (card round every section); callout.md:3 |
| avatar.md | Said what it is for; added 'When not' (a photograph is a plain img, a symbol is an icon). | before-components/avatar.md:16-17 (a circle, cropped) |
| divider.md | Added 'When not' (a line for looks is CSS; a named part takes a heading). | divider.md:3; https://html.spec.whatwg.org/multipage/grouping-content.html#the-hr-element |
| empty.md | Said what it is for; added 'When not' (still loading; one line in a pane), moved the pane bullet up and the recipe line to the top. | before-components/empty.md:29; docs/recipes/late-empty-or-failed.md; src/components/empty.css:13 |
| skeleton.md | Moved 'When to do without' up into 'When not', added the busy button, moved the recipe line up. | before-components/skeleton.md:18; late-empty-or-failed.md (rows stay only while they answer the question); button.md:63 |
| log.md | Added 'When not' (news goes in a status or callout; columns go in a table), trimmed the repeated sentence and moved the recipe line up. | before-components/log.md:21; docs/recipes/where-a-message-goes.md (Which home) |
| callout.md | Said what it is made of and for; added 'When not' (status line, toast or dialog); moved the recipe line up and added 'refused by the server'. | where-a-message-goes.md (Which home); manual.md section 5 (something that must be answered) |
| toast.md | Added 'When not' and took its two sentences out below; moved the recipe line up and added 'delete, with an undo or with a question'. | before-components/toast.md:11-12 |
| status.md | Said what it is for; added 'When not' (it announces nothing; tag; count), moved that bullet up and added the recipe line. | before-components/status.md:11; tag.md; count.md; where-a-message-goes.md |
| progress.md | Said what the three are for; added 'When not' (meter, slider). | before-components/progress.md:17 (measuring is not adjusting); https://html.spec.whatwg.org/multipage/form-elements.html#the-meter-element |
| meter.md | Wrote the first paragraph and 'When not' (progress, slider, a number with no upper limit); cut the repeated definition in the first bullet. | before-components/meter.md (first bullet); https://html.spec.whatwg.org/multipage/form-elements.html#the-meter-element |
| spinner.md | Wrote the first paragraph and 'When not' (a busy button, progress), moved the busy-button sentence up and added two recipes. | before-components/spinner.md:13; button.md:63; late-empty-or-failed.md; sent-twice.md |
| tag.md | Added 'When not' (button, chips, status), removed the repeats below, and dropped 'or a status' from what it is. | before-components/tag.md:9 and :66; manual.md section 5 (small things beside a name) |

Where a recipe and a page disagree:

- tag.md:3 called a tag 'a kind or a status beside a name', while status.md is for status and manual.md section 5 calls a tag 'a kind beside a name'. Mended in tag.md.
- skeleton.md:18 said to keep older content whenever it exists; docs/recipes/late-empty-or-failed.md ('Rows stay only while they answer the question') is narrower. Mended in the page.
- avatar.md: the sample `ul.avatars` has aria-label and no role="list", while card.md and chips.md say WebKit needs the role once bullets are gone. Not mended; no browser check was made.

Not settled:

- Whether the avatar list sample needs role="list" in WebKit.
- The two HTML standard addresses and the layout-table one are cited from memory; I did not open them.
- Nothing here was tried with a screen reader or in a browser; these are document changes.
- Test 9 still fails on pages that are not mine, such as dialog.md. It and the rest of the two test files say nothing about my 14 pages.

About the brief:

- The task mentions the kbd page's two first paragraphs, but kbd.md is not among this writer's files, so I left it.
- 'Sixty words at most' does not say whether 'When not.' counts. I kept the text after it under sixty.

## Element pages: the checker

I read the 42 openings together, looking for a reader who follows a "When not" and ends up worse off. I mended eight pages, each in a few words. The one real loop: the toolbar page sent every choice of view to the segmented control, which sends swapped passages on to tabs. The others were advice that was too broad or could be read two ways.

`node --test test/standard.test.ts test/recipes.test.ts` passes 17 of 17, run from the repository root. The link check finds 3092 links, none broken. No build or commit was run.

Three disagreements with recipes or neighbouring pages are left for somebody to decide.

| Page | What changed | From |
| --- | --- | --- |
| button.md | "An answer that is sent later" also covered typed answers. It now says a yes or no, or a choice, that is only sent later. | docs/recipes/radio-select-checkbox-or-switch.md, table "Which control" |
| calendar.md | Added that a month that must stay in sight goes beside the date field, not in its place. Without it the paragraph argued against the page's own use beside a field. | docs/recipes/picking-a-day.md, "Which control"; calendar.md, "Beside a date field" |
| choice.md | The select advice is now for one answer only, so nobody with several answers is sent to a multiple list. | src/components/listbox.md, When not; docs/recipes/radio-select-checkbox-or-switch.md |
| empty.md | "The class does nothing on one" could be read as a pane. It now names the `<p>`. | The line removed from empty.md (git diff); src/components/empty.css selector |
| pagination.md | Views of a record are links where somebody may want to send one to another. Without that fact the advice was false for views with no address. | docs/recipes/link-tab-or-radio.md, "Which one" |
| skeleton.md | "Show nothing" for a short wait became "draw none", so it does not tell people to drop the sentence that says the list is being read. | src/components/empty.md, When not; skeleton.md, "The sentence says it" |
| table.md | `grid` after `display: grid` could be read as CSS. It is now named as an attribute of `<insufferable-table>`, and the paragraph is still within 60 words. | src/components/table.md, the `<insufferable-table grid>` sample |
| toolbar.md | It sent every choice of view to the segmented control, whose page sends swapped passages to tabs. It now separates the two. | src/components/segmented.md, When not; docs/recipes/link-tab-or-radio.md |

Where a recipe and a page disagree:

- Not mended: docs/recipes/menu-or-links.md:112 and :153 give the menu's button aria-haspopup="menu". src/components/menu.ts writes none, and menu.md does not mention it for the opening button. Not tried in a browser.
- Not mended (writer's report, not rechecked by me): src/components/properties.md says a value only read is an <output>, while docs/recipes/read-only-or-disabled.md says output is for results and is announced as a status.
- Not mended (writer's report, not rechecked by me): properties.md and dev/properties.html use role=alert for a conflict made by another writer, while docs/recipes/names-and-announcements.md says to interrupt only for bad news about the person's own press.
- Mended: toolbar.md against segmented.md, and pagination.md against docs/recipes/link-tab-or-radio.md (see pages).

Not settled:

- Whether the avatar list sample (ul.avatars with aria-label) needs role="list" in WebKit, as card.md and chips.md say of lists without bullets.
- Nothing was opened in a browser or tried with a screen reader. The changes are to text only.
- I read the prose of the recipes the paragraphs rest on, some only in part, and left out their code blocks.

## The guide and the manual: the writer

Mended two claims in manual.md, added its recipe links and one sentence in guide.md. Only those two files changed.

Ran, in my scratch folder: init and build; the guide's example config; a bare config; the resolver step; a token of your own; a set of deliberate mistakes. In Chromium, Firefox and WebKit: both built pages, the guide's override, density and shadow-root samples, and the existing probes for manual sections 2 to 6. The CSS import claim was tried in Firefox and WebKit. standard.test.ts passes 9 of 9; links.mjs finds 0 broken of 3092.

Not run: pnpm build, the whole test suite, recipe checks, dev pages by hand, the FigCraft sync, a font install. The tag input, calendar-beside-field, clear, step and password snippets were not rerun. I read only the parts of some recipes that I needed, and some recipes not at all.

| Page | What changed | From |
| --- | --- | --- |
| manual.md | Line 3: one sentence saying what the recipes are, where they are, and that they are not in the package. | docs/recipes/README.md:1-5; package.json files list |
| manual.md | Line 297, mended claim: the solid button's hover ground is {ins.color.inkStrong}, not {ins.color.accentStrong}. | tokens/button.tokens.json:88 |
| manual.md | Line 107, mended claim: an alert appears after an action and "must interrupt", was "must be announced". | docs/recipes/names-and-announcements.md, "When to interrupt"; src/components/callout.md:3 |
| manual.md | Line 88: link to suggestions, on the word a person may also write. | docs/recipes/suggestions.md |
| manual.md | Line 90: link on the date field to picking a day. | docs/recipes/picking-a-day.md |
| manual.md | Line 92: link on radios to radio, select, checkbox or switch. | docs/recipes/radio-select-checkbox-or-switch.md |
| manual.md | Line 98: link on "A list of actions" in the overlay table to menu or links. | docs/recipes/menu-or-links.md |
| manual.md | Line 100: link on "a confirmation" to delete or undo. | docs/recipes/delete-or-undo.md |
| manual.md | Line 102: link on the panel used with the page to sidebar, drawer or dialog. | docs/recipes/sidebar-drawer-or-dialog.md |
| manual.md | Line 105: link in the tooltip rule to help beside a field. | docs/recipes/help-beside-a-field.md |
| manual.md | Line 107: link on "A message" to where a message goes. | docs/recipes/where-a-message-goes.md |
| manual.md | Line 109: link on the empty place to late, empty or failed. | docs/recipes/late-empty-or-failed.md |
| manual.md | Line 119: link on removing a chip to focus after removal. | docs/recipes/focus-after-removal.md |
| manual.md | Line 120: links on where a value comes from (inherited values) and on a conflict (changed by somebody else). | docs/recipes/inherited-values.md; docs/recipes/changed-by-somebody-else.md |
| manual.md | Line 136: link on the lost focus to the disabled and unavailable part of focus and keys. | docs/recipes/focus-and-keys.md, "Disabled, unavailable or absent" |
| manual.md | Line 138: link on "All, and none" to select all. | docs/recipes/select-all.md |
| manual.md | Line 144: link on "your names" to names and announcements. | docs/recipes/names-and-announcements.md |
| manual.md | Line 162: link on the tree's "selection apart from focus" to tree or nested links. | docs/recipes/tree-or-nested-links.md |
| guide.md | Line 22, in "Use it as it is": one sentence leading to the recipes. | docs/recipes/README.md |

Where a recipe and a page disagree:

- manual.md:297 against tokens/button.tokens.json:88: the solid hover ground was given as accentStrong, and the token is inkStrong. Mended.
- manual.md:107 against docs/recipes/names-and-announcements.md ("When to interrupt"): an alert was for what "must be announced", and a status is announced too. Mended to "must interrupt".
- manual.md:120 and src/components/properties.md:26 against two recipes. The kit draws a conflict as role="alert" with buttons to accept or dismiss. docs/recipes/changed-by-somebody-else.md offers two radio buttons, neither chosen, on a refused save. docs/recipes/names-and-announcements.md keeps alert for bad news about the person's own press, and a change made elsewhere is not that. Not mended.

Not settled:

- Whether the conflict callout should stay an alert (third disagreement).
- The Codeberg recipe addresses will not resolve until docs/recipes is committed and pushed. I checked that the files exist locally, not the addresses.
- No link for a busy button: neither guide.md nor manual.md has a sentence that decides it, so sent-twice is not linked.
- No link to link-tab-or-radio, tabs-folds-or-headings, table-or-grid, read-only-or-disabled or errors-under-the-field from these two files, since neither has a sentence that decides those matters.

About the brief:

- The brief lists "a busy button" among the things the manual decides. The manual has no sentence on it.

## The guide and the manual: the checker

Every recipe link added to the two files was opened. Two sentences said more, or other, than their recipe (dates, conflicts); both mended.

From an empty folder, init and build worked. Served, the page was themed, light and dark, in Chromium, Firefox and WebKit. I had to guess two things: that the folder must be served, and that the example config needs two files it does not ship. Both are now said.

Section 6 built as printed and type-checks. By keyboard: one tab stop, arrows wrap and skip the disabled option, Home and End work, and an app's cancel holds. Its CSS broke its own ordering rule; mended.

As a visitor: README's and docs/README's way to see the elements fails without a build. The other faults are under disagreements.

standard.test.ts passes 9 of 9; links.mjs finds 0 broken of 3092. Not run: pnpm build, the whole suite. Files: guide.md, manual.md.

| Page | What changed | From |
| --- | --- | --- |
| guide.md | Says to serve the folder, since Chromium and WebKit run none of the starter page's scripts from a file. Says the example config needs two files of its own. Says the dev pages need pnpm install and pnpm build in a clone. | scratch run of check-guides/guide.mjs; build of the guide's config stops at shape.tokens.json (scripts/config.mjs:124); .gitignore:2 ignores dist/, dev/index.html links ../dist/ |
| manual.md | Section 6 CSS now follows the state order its own text asks for (selection, pointer with :not selected, focus, availability); it draws the same in all three engines. | specs.md tokens table of axes; manual.md section 6; check-guides/six.mjs |
| manual.md | The date sentence now allows radios for a free day among a few. The conflict link now says the recipe is for a conflict found only on Save, answered with radios. 'The pages' is now 'The dev/ pages'. Section 10 says to build first in a clone. | docs/recipes/picking-a-day.md 'Which control'; docs/recipes/changed-by-somebody-else.md 'Which choice'; .gitignore:2 |

Where a recipe and a page disagree:

- README.md 'To see the elements, clone the repository, serve the folder' and docs/README.md 'The elements' against .gitignore:2: dist/ is not committed, so dev/ pages are unstyled until pnpm install and pnpm build. Not mended in those two; mended in guide.md and manual.md.
- README.md:10 'Each is styled by its element name' against its own sample, whose button has class="solid". Not mended.
- README.md links docs/recipes/, docs/, specs.md and decisions.md by relative path, and package.json 'files' ships none of them: they lead nowhere in node_modules, and on npm depend on the GitHub mirror. Not mended.
- src/components/properties.md:30 draws a live conflict as role="alert" with two buttons. docs/recipes/names-and-announcements.md 'When to interrupt' keeps alert for bad news about the person's own press. Not mended.
- manual.md section 6 CSS rings focus with 'outline: 2px solid var(--ins-color-accent)', while section 7 says ins.ring is read by every outline of the kit. Not mended.

Not settled:

- Whether the conflict callout should stay an alert.
- The Codeberg recipe addresses will not resolve until docs/recipes is committed and pushed; only the local files were checked.
- The package was not installed from npm into an empty folder: the CLI ran from the checkout, on the dist already built.
- Relative links on the npm page were not checked online.

About the brief:

- 'Follow the guide from nothing' with 'install nothing' leaves the npm install step and the node_modules paths of 'Use it as it is' untried.
