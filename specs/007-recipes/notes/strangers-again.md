# Three strangers, the second time

1 January 2027, with every page written. The same nine tasks as [the first time](./strangers.md), three new readers, each beginning at the README. This time they also built what they found, and each had one question about the wrong element.

| | The first time | The second |
| --- | --- | --- |
| Documents opened before the first answer | 9, 9 and 8 | 3, 3 and 3 |
| Tasks answered in full | 6 of 9 | 9 of 9 |
| The question about a wrong element | Not asked | 3 of 3 answered, by the line “When not” |
| Pages built from the answers | None | 7, all working but for two faults of ours, since mended |

The two faults: a link from the list of errors left the typing in front of the refused answer, or in Playwright's WebKit nowhere; and a menu whose button stands at the end of a line was squeezed to the width of its button. [The handover](./close-handover.md) has the rest. The line numbers below are of that hour.

## The author of a React design system

Yes, I would send a colleague here, starting at docs/recipes/README.md: all three answers were three files away, and my renamed copies did what the pages promised in Chromium, Firefox and WebKit. The weakest part is sent-twice, where the plain-form server path is prose and the list it mentions is not in the sample. From general knowledge, not checked today: GOV.UK has research and wider testing with assistive technology behind its patterns, and the W3C APG covers more widgets, while these pages say no screen reader has been tried.

### A Save button is pressed twice: button, page and server

Found: full answer, after opening 3 documents. Answer at: docs/recipes/sent-twice.md:5 (rule), :54 and :91 (button and page), :96-131 (server)

What they had to invent:

- The whole HTTP server: routes, body parsing, status lines and content types; the recipe gives only the add() function
- Telling the script from a plain form by the Accept header; the script sends it, but the server text does not say to branch on it
- Where a plain form's yes puts the words after the 303: I used ?said= and a role=status paragraph
- What a plain Save's page says afterwards: the sample and text give nothing, so I showed only the saved value
- A list of what was added: the message says "Look in the list" but the sample has none, and the script does not update one
- The GET page, the title, a fresh key per page, and person and save for add()
- The refused page: I took list() from refused-by-the-server and had no per-field aria-invalid, as add() returns one sentence and no field

What happened: Playwright Chromium 153, Firefox 155 and WebKit 26.6, my renamed copy, no stylesheet. With script: double click and Enter twice added one loan; pressing again unchanged said "Added once"; writing the days again added a second; a refusal showed the alert and the corrected resend worked; a reply I cut off gave "We could not tell...", and pressing again added nothing; fields were empty after reload. A changed value pressed while waiting was ignored, and the reply then named the old value while the field showed the new one. Without script: double click and Enter twice added one; in Firefox (double click) and WebKit (Enter twice) the page shown was the second answer, "Added once ... write it again"; refusal came back filled in with focus on the list; Back then forward and a second, different loan worked. Plain Save: one value stored; Firefox sent the double click twice (2 saves, same result), as the recipe allows. No sideways scroll at 320 px. Not seen: any failure of the recipe's promises. I ran a renamed copy, not the blocks unchanged.

### Header box that selects every row, some rows not selectable

Found: full answer, after opening 3 documents. Answer at: docs/recipes/select-all.md:5, :29 (name), :61-71 (state and words), :85 (mixed)

What they had to invent:

- The HTTP server, the page after Print or Delete, and the refusal page (choose() returns only status and why)
- The server's list of open jobs, including those on other pages, and reading the do field
- No undo after Delete: the page points to delete-or-undo, which I did not open or build

What happened: Chromium 153, Firefox 155, WebKit 26.6. The box is named "Select all ... shown"; it ticks only rows with a box, shows mixed, ticks all on a press when mixed, and is disabled when no selectable row is shown. The count read "2 chosen. 1 cannot be chosen". Space on the box, clicks, filter, every-page button, Enter on a box (pressed Print), Back and 320 px all behaved. Without script: no header box or count, rows tick and buttons send. Firefox also restores ticks on reload, so Delete after a reload sent the ticked job; with script the count showed it. The page mentions only Back at this point (line 78).

### Four views of one record: tabs or links

Found: full answer, after opening 3 documents. Answer at: docs/recipes/link-tab-or-radio.md:33-35 (links), :5 (rule)

What they had to invent:

- The HTTP server and the content of each view

What happened: Chromium 153, Firefox 155, WebKit 26.6, with and without script: Tab (Option+Tab in WebKit) and Enter reached History, with its own title and aria-current; reload and Back kept the right view; Meta click opened a new page; double click left one history step; links wrapped to two rows at 240 px with no sideways scroll.

### The wrong element

No. A toolbar is a row of tools for one thing with a single tab stop; for one or two buttons such as Save and Cancel, write plain buttons. Answer at: src/components/toolbar.md:5

### False, missing or unclear

- **docs/recipes/sent-twice.md:80** (missing): “The form has changed since. Look in the list before you send it.” The sample page has no list, and nothing says the page must show one or refresh it after a yes.
- **docs/recipes/sent-twice.md:131** (missing): “To a plain form, turn a yes into a `303` to a page that says the words” No sample shows how the words reach that page, how the server knows it is a plain form, or what a plain Save's page says after saving. I invented all three.
- **docs/recipes/select-all.md:5** (unclear): “Have the same words name the rows that cannot be chosen” "Name" suggests listing which rows; the code only counts them ("1 cannot be chosen").
- **docs/recipes/select-all.md:136** (unclear): “form.elements.count.value = 'All 40 open orders chosen, on every page'” After the every-page button the words no longer say how many cannot be chosen, against the advice on line 5. I saw the count drop it in all three engines.

## A developer who writes templates on a server

Yes, I would send a colleague to docs/recipes/README.md: each of my three questions was answered on the third page, and the samples did what they said apart from where the caret lands after an error link. The kit itself is not needed for any of it. Others do better, from my own knowledge and not checked here, by giving the server template in full for a framework, and GOV.UK by saying how to ask for a date of birth.

### Server refuses a form: show what was wrong, keep what was typed, place the focus; several errors, one with no field

Found: full answer, after opening 3 documents. Answer at: docs/recipes/refused-by-the-server.md:5

What they had to invent:

- The form as first sent, with no errors: only the refused page is printed
- The template that adds aria-invalid, aria-describedby and the reason to each field; only the list has server code
- How to join the key from sent-twice to this form: the refused sample has no key field and no autocomplete=off
- The words for the 'already made with this form' refusal on a plain form, and /saved as the 303 target
- A textarea in the form, copied in shape from what-a-refused-form-keeps

What happened: Playwright Chromium 153, Firefox 155, WebKit 26.6. Held in all three: 422 page, focus on the list, values kept (checked radio and textarea in Chromium and Firefox), problem with no field listed first with no link, links focus the field or first radio, script clears the reason on typing and restores it (Chromium, Firefox), two presses made one loan, 303 after success, no-script at 360px works with the label on screen, no sideways scroll at 320px. Keyboard in WebKit needed Option+Tab. Corrected and resent by keyboard: saved in Chromium and Firefox, not in WebKit, because typing after an error link did nothing. The printed sample does the same: in Chromium and Firefox the caret lands at position 0, so typing goes in front of the refused answer; in Playwright WebKit focus is on the field but typing and arrows do nothing (I infer it may be specific to Playwright; real Safari not tried). Reload resends and shows the list again; in Firefox, after an error link had put #tool in the address, the focus went to the radio, not the list. Back after a save shows empty fields but, in Chromium, the old key, so the next different loan is refused once, as sent-twice.md:126 says it will be. My first Firefox double-click run stopped on a test-tool navigation abort; the rerun by Enter was fine.

### Delete a row of a table, with a way to take it back

Found: full answer, after opening 3 documents. Answer at: docs/recipes/delete-or-undo.md:5

What they had to invent:

- The address Put back redirects to, and how the server knows to draw 'back on the shelf': I reused ?changed=id
- What happens to the 'Removed' line when Put back is too late; I left it, which reads oddly and is my fault
- Where in the table the 'Not put back' row goes: I put it last
- How removals are stored

What happened: All three engines by keyboard (WebKit with Option+Tab) and Chromium with no script at 320px. Focus landed on the words; Enter there did nothing; Tab reached Put back; restored row took the focus; reload kept it; two removals left two lines with only the latest focused; double-click removed one row; a held Enter (tool's repeat) removed only one; too late showed the line with focus; no sideways scroll at 320px. Back re-reads the list from the server and showed no stale Remove; Firefox and Chromium differ in which history entry it lands on, with no harm. Did not do what was promised: nothing seen.

### A list with a panel of filters beside it, which also works on a phone

Found: full answer, after opening 3 documents. Answer at: docs/recipes/filters-beside-a-list.md:5

What they had to invent:

- The template around filtered(): where 'No tools match' goes and how the chips are drawn (the sample shows one state)
- The item pages: the links lead to a 404 in my build

What happened: All three engines at 390px and 1200px: folded on a phone and open when wide, Enter and the button send, filters are in the address, x removes one filter, Back and reload keep ticks matching the list, narrowing with focus in a field keeps the fold open, double-click harmless, no script: folded and sends, no sideways scroll. Page kept alive for Back (Chromium only): unsent tick was reset. After each send the focus is at the top of the new page. My first kept-alive run hung because my test waited for a load event; that was my fault.

### The wrong element

No. In a form use <input type="date">; the calendar is for a month that must stay in sight, and then goes beside the field, not in its place. A date of birth is a date the person already holds, so a field. The calendar also has no year or month list to jump by (line 20). Answer at: src/components/calendar.md:5

### False, missing or unclear

- **docs/recipes/refused-by-the-server.md:12** (missing): “The place to type” Following an error link (the printed sample, Enter or click) puts the caret at position 0 in Chromium and Firefox, so typing is added in front of the refused answer. In Playwright's WebKit the field has focus but typing did nothing. The page says nothing about either; real Safari not tried.
- **docs/recipes/refused-by-the-server.md:18** (missing): “This is the page that comes back, whole.” The page is whole, but there is no code for drawing the marks and reasons on the fields, and no key field, although line 104 tells you to add one. A template writer has to join two recipes alone.
- **docs/recipes/refused-by-the-server.md:65** (missing): “A form with no `action` sends it along” The same skip also happens on reload after an error link has put #field in the address: in Firefox the focus went to the field, not the list. The page only speaks of action.
- **docs/recipes/delete-or-undo.md:85** (unclear): “`303`, and the row begins as below” No address is named, and the server must know which row was just put back to give it autofocus. The remove row names ?changed=medlar; this one does not.
- **docs/recipes/delete-or-undo.md:87** (unclear): “the page with the line below” Does not say where the line goes in the table, or that the old 'Removed' line and its Put back button should go.
- **docs/recipes/picking-a-day.md:11** (missing): “Holds the date: it is written on the crate” I saw no word on a date of birth (autocomplete="bday", or whether a date field suits a year far back) in this page or the calendar page.

## A lead of documentation and accessibility

Yes, I would send a colleague, to docs/recipes/menu-or-links.md: the rule is in bold at the top, the samples did what the keyboard table says in three engines, and it says plainly what nobody has tried. I would warn them that the list is squeezed when the button sits at the end of a line, and that no screen reader or person has tried any of it. From memory, not checked today, the W3C's ARIA-AT work and GOV.UK publish evidence from assistive technology or users, which these pages do not have.

### Menu or list of links: reason, sources, what was tested; build both

Found: full answer, after opening 3 documents. Answer at: docs/recipes/menu-or-links.md:5 (rule), :17 and :102 (W3C sources), :189 (reason), :191-197 (tested)

What they had to invent:

- My own subject, words and ids. I kept id=pages because the links script names it.
- Doctype, lang, viewport line and headings; the destination pages.
- Using the CSS block, printed under the buttons, for the links popover too.
- Reading 'add this after them' as after the buttons and their style.
- The server behind the form: the confirmation page that 'says so', the 422 page, reading do= from the body.
- In the form-with-menu variant, data-menu on the popover; the page does not say whether the menu script goes on the form.

What stopped them:

- 'For a menu, add this after them': 'them' follows the links script, so it was unclear what it meant.
- The 'Tested' table names engines but not what was checked; one must open the .mjs check for that.
- Nothing on whether the server form and the menu script go together.

What happened: Playwright Chromium 153, Firefox 155, WebKit 26.6 (Alt+Tab in WebKit).
Links: Enter opens with focus on the button; Tab walks the links; Tab past the last closes it when something focusable follows; Escape returns to the button; double click opens then closes; after Back and reload it is closed; a same-page link closes it.
Menu: Enter and Space open on the first item, Up on the last; Down, End and wrap work; the unavailable item is reached and refuses Enter, Space and click; a choice closes, returns to the button and fills the status line; choosing the same item twice rewrote the status both times; Escape, outside click and a second click close; Tab and Shift+Tab go on from the button; held Enter chose nothing; Ctrl+Down did not open it; role, name and aria-expanded as promised (aria-expanded read only while open).
JS off: both popovers open; links navigate; menu buttons do nothing; both forms send.
Form: click, Space and Enter send, 303 then reload does not send again, Back shows it closed. Without the menu script, Enter twice 40 ms apart sent 2 POSTs in all three engines, and a double press sent 2 in some runs. With the menu script, 1.
Did not do what was hoped: (a) the sample as printed, button at the right end of a 1200 px line, gives a list 80 to 86 px wide with wrapped items in all three; the same at 320 px with my page. (b) With nothing focusable after the links, Tab past the last leaves the list open, even with the script. (c) Menu script added to the server form: the menu has no accessible name, since the form's More button has no id (my composition, not a promised one).
Not tried: screen reader, phone, installed browsers, the page's own check script.

### May you copy a code sample and a paragraph, and how to cite the page

Found: full answer, after opening 3 documents. Answer at: docs/recipes/README.md:5; docs/recipes/how-it-was-tried.md:34-38; docs/recipes/LICENSE-samples:5-9; LICENSE:12-13

What they had to invent:

- That a single quoted paragraph is not a 'substantial portion' under MIT, so needs no notice. The pages do not say; I would keep the credit and notice anyway.
- The shape of a full citation with a commit address, since the example shows none.

What stopped them:

- The example citation has no address, though the sentence above asks for one with a commit.

What happened: Nothing pressed. Code: 0BSD, no credit needed. Words: MIT, which asks for the copyright and permission notice with substantial portions.

### What do they say they have not tested

Found: full answer, after opening 3 documents. Answer at: docs/recipes/how-it-was-tried.md:13-20; README.md:66; docs/recipes/menu-or-links.md:196

What stopped them:

- The README's list is shorter than the recipes' one, and I saw no equally full list for the elements (I did not read the changelog or decisions).

What happened: Nothing pressed. Recipes: no screen reader, installed Safari or Firefox, phone or finger, real Windows contrast theme, input method, or a person using it. README, for the elements: installed Firefox or Safari, phone, screen reader. Each recipe also has its own 'Not tried' row (I read only the menu one).

### The wrong element

No, the kit does not agree. A site's navigation is a list of links, in sight or folded into a popover or a disclosure, in a nav element; the menu is for actions and its arrows walk only buttons. The recipe gives the markup (docs/recipes/menu-or-links.md:23-37). A plain popover stays open when Tab leaves it (popover.md:52), so add the recipe's links script if it should close. Answer at: src/components/menu.md:5; docs/recipes/menu-or-links.md:17

### False, missing or unclear

- **docs/recipes/menu-or-links.md:74-79** (missing): “This puts it under its button, and greys the unavailable item” True, but only flip-block is given. With the button at the end of a line (the usual place in a table row) the list is squeezed to 80-86 px and the items wrap, in all three engines, with the sample as printed at 1200 px wide.
- **docs/recipes/menu-or-links.md:88** (false, and I saw it): “a link to this same page, and Tab past the last link, leave the list open” The script under it is meant to fix this. It does only when something focusable follows: with the links last on the page, the list stayed open after Tab in all three engines (headless; in an installed browser focus would go to its toolbar, which I infer and did not try).
- **docs/recipes/menu-or-links.md:102** (unclear): “For a menu, add this after them.” It follows the links script, so 'them' reads as the links. It appears to mean the buttons sample.
- **docs/recipes/menu-or-links.md:163-176** (missing): “A thing to do changes something, so send it as a POST.” The form as printed sends twice on Enter twice (and on some double presses). The page neither says so nor links 'Sent twice'.
- **docs/recipes/menu-or-links.md:165** (missing): “To work with no script at all, make the items buttons of a form” It does not say how this joins the menu script. Added as it stands, plus data-menu, the menu has no name because the More button has no id.
- **docs/recipes/how-it-was-tried.md:36-38** (unclear): “> “Decimal numbers”, insufferable, recipes. Read on 1 January 2027.” The sentence above asks for an address with a commit in it; the example has none.
- **docs/recipes/README.md:5** (unclear): “The words are under [MIT](../../LICENSE), like the rest of the repository.” It does not say what MIT asks of someone quoting one paragraph: whether the notice must travel with it.
- **docs/recipes/menu-or-links.md:191-201** (hard to find): “To run it again” A recipe page says nothing about copying or citing. Someone arriving from a search must go to the index or find it behind 'how'.
- **README.md:66** (missing): “an installed Firefox or Safari, a phone and a screen reader have not been tried” The fuller list (contrast theme, input method, no person using it) is two links away and is not linked from this line.
