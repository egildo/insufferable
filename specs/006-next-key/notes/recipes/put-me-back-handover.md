# Handed over: put-me-back

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/put-me-back.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

I confirmed the strangers' breaks and repaired the recipe: recipes/put-me-back.md. It is longer than before, not as short: about 2,130 words outside the code blocks (link addresses included), and the script grew by some twenty-five lines.

**The answer is the same.** Just before a thing goes, ask whether the person is inside it. If not, leave them alone. If so, put them on the same control of the next item, else the nearest before, else the field that adds to the list or the list's heading. After a question, return them to the button that asked.

**What was wrong.** The recipe assumed that nothing happens between the act and the server's answer. It remembered a button, and a redraw replaces buttons. All seven of the breaker's failures came back when I reran the probe. I did not rerun the builder's own page. I put the redraw under an open question and the refused label into my own probe, and they now hold.

**What changed in the recipe**
- **It remembers the record and finds the button again.** A redraw under the question no longer loses the focus, and no longer reports a deletion that did not show.
- **A record already on its way ignores a second press.** One request is sent, and no second question opens.
- **It tries places in turn until one takes the focus.** This covers a hidden or disabled neighbour, a group's heading row and a second `tbody`.
- **Labels wait for the server too.** A refused label stays, and the page says so. If no answer comes within ten seconds, the page says only that the server did not confirm.
- **The held-Enter line acts on buttons and one-line fields only,** so a textarea keeps its blank lines.
- **The lines for menus listen to `beforetoggle`,** which names the button that opened the menu. One menu shared by all rows now returns to the right row.
- **The redraw works for a plain list** as well as a table.
- **The question takes its words from the button's name,** so it no longer says "Delete medlar?".
- **Two readings are settled:** "the only one left" replaces "the last one", and there is a rule for choosing between field and heading.

**Where it says it ends.** Two items with the same value: the wrong one goes (observed). The menu lines remember a button, so a redraw must wait until that dialog closes (reasoned).

**Proof.** In Playwright's Chromium 153, Firefox 155 and WebKit 26.6, three probes pass: mine on the recipe's own markup (252 checks, with controls), the breaker's on the repaired recipe (42 checks), and the specimen's (192 checks). The specimen now has the same order of places and the same held-Enter line.

**Still unknown.** What a screen reader says when the focus falls to the page, installed Safari, touch, and how often people lean on a key or press again while waiting. The shortest screen-reader session is described in the recipe.

**Housekeeping**
- The head of probes/recipe-put-me-back-break.mjs still says that its FAILS lines are the breaks; there are none now. The builder's note, page and probe describe the recipe before the repair. I own none of these, so I left them.
- The scratch folder is shared between agents. I wrote lead.txt, trial.txt and break.txt at its top level before noticing that another agent also uses lead.txt, so any lead reading those three names there should rerun. The counts above come from a folder of my own.

**Files**
- recipes/put-me-back.md
- recipes/put-me-back.html
- probes/recipe-put-me-back-lead.mjs

For the author:

- After a removal with no question, should the focus land on the next item's remove button or on its name? I recommend the remove button, with a held Enter ignored and a way back for each removal. A second press made before the server answers now does nothing, which removes part of the danger. A second press after the answer still removes a second thing. The name is safer, but costs a Tab before each further removal, and a chip has no name that can take the focus.
- Should a label leave at once, or only when the server agrees? I recommend waiting, as the recipe now does: a refusal then needs no repair, and a quick second press is harmless. The price is that the × stays for as long as the server takes. An app that wants it gone at once must put it back on refusal and say so.
- May the kit's examples, and perhaps the menu for its own opener, carry `tabindex="0"` on buttons that open something, only because Safari does not focus a clicked button? I recommend yes for openers only, once one check in installed Safari confirms it. It replaces script with an attribute, but rests on one browser's habit and looks useless to a reader of the source.
- After a click, should the new place show a focus ring? Browsers mostly draw none. I recommend leaving that to them. The price is that someone who clicks a chip's × and then presses Enter removes the next chip without having seen where they were.

For the elements:

- Menu: close before the item acts. As shipped, a dialog opened from an item loses the focus on closing, in all three engines, by key and by click. On an altered copy that closes first, with `tabindex="0"` on the menu's button, the platform returned by itself everywhere. Without the attribute, WebKit after a click still ended on the body. Evidence: probes/recipe-put-me-back-lead.mjs, parts 2 and 2c.
- Menu shared by several buttons: the element takes the first button whose `commandfor` names it as its opener, for its label and for its rule about focus leaving (read, `#opener` in src/components/menu.ts). From a second button the menu would therefore carry the first one's name (reasoned). The `beforetoggle` event names the real button as `source`, by command, by arrow key and by `popovertarget`, in all three engines (observed in a scratch run; the recipe's lines rest on it and are probed in part 2). Either use that, or say in menu.md that each button needs its own menu.
- Toolbar: two conditions to change in `#sync`. The Tab stop should stay on an unavailable button while it has the focus; as shipped, Tab after the last Undo goes to Redo instead of leaving. And when every button is `aria-disabled`, the first one without `disabled` should hold the stop; as shipped there is none, so Tab skips the toolbar. Both repairs were tried on an altered copy and held in three engines. Evidence: the lead probe, part 6.
- Table with `grid`: a held Enter on a row's button removes every row, because the element moves the focus under the key (4 of 4 rows gone). Ignoring a repeated Enter when the target is a button left 3 of 4, with the focus on the next row, and a second press still worked. Keep the condition on buttons: a guard on the whole document also stops blank lines in a textarea (observed). Evidence: the lead probe, part 6, and probes/recipe-put-me-back-break.mjs.
- Table document: say that after a redraw the grid follows the place and not the record, and that the app wins if it focuses the record at once or a task later. Evidence: probes/recipe-put-me-back-trial.mjs, part 5c.
- Dialog document: its Focus section says closing hands the focus back to what had it before. Add the limits: only if that can still take the focus. An item of a closed menu cannot, a button replaced by a redraw cannot, and in WebKit a clicked button never had it. Also say that an app should hear the answer on the dialog's `submit`, or empty `returnValue` before asking: in Firefox and WebKit, Escape after an earlier Delete leaves `delete`. Evidence: the trial probe, parts 1 and 1c, and the lead probe, part 1.
- Chips, document and page: name the place when the last chip goes (the field beside the list), and ignore a held Enter. On dev/chips.html a held Enter removed all 3 chips and left the focus on the body. Evidence: probes/recipe-put-me-back-next-place.mjs.
- Toast page: Dismiss drops the focus on the body, and so does the time-out when the pointer leaves while the focus is on Undo. It should ask before removal whether the focus is inside, return to the control that caused the message, and not leave while it holds the focus. Evidence: probes/recipe-put-me-back-return-or-send.mjs, part 4.

For its neighbours:

- what-else.md finds a menu's button with the first `commandfor` that names the menu (its line 209). That is right while each row has its own menu, as it says. With one shared menu the same lookup returned the person to the wrong row in this recipe. `beforetoggle` with `source` avoids it.
- what-else.md carries a temporary script that focuses `event.source` before a menu opens and closes the menu before its item acts. Once the menu is repaired, `tabindex="0"` on the opener covers the return in the WebKit we ran, so that script could go.
- did-it-take.md: this recipe now blocks a second press for each record while its answer is out, waits ten seconds as that one does, and says only that the server did not confirm. That recipe's single `waiting` flag suits one form. A list needs one mark per record, so that the person can go on to the next row.
- let-me-have-it-back.md: this recipe relies on it. A removal that asks no question needs a way back for each removal, not one slot, since a second press after the answer removes a second thing.
- all-of-these.md hides filtered rows with `hidden`. This recipe now passes over a hidden or disabled neighbour, so its earlier counterexample no longer applies.
- keep-this-beside-me.md and this recipe now give the same answer to a redraw under something open: find the row again by its record.
- tell-me-what-happened.md: a message holding a button should return the person to the control that caused it, else to the neighbouring row, and should not time out while the focus is inside. This recipe gives no markup for such a message and links there.
- The map (working.md, the Undo row) proposes one toolbar condition. A second is needed for a toolbar in which nothing is available.
- The map (telling.md) says that with nothing written, Tab goes on to the next row in Chromium and Firefox. Our run found the same in WebKit by key. After a click there, Tab starts past the list.
- For any recipe that claims a Tab order: the WebKit we ran passes over links and buttons on Tab unless Option is held. The builder's plain Tab from the fragment skipped the whole list, while Option and Tab landed in the right row (both observed).
- In use, read and not run: practical-pig disables Undo and Run with `disabled` and has no guard for the focus. It returns to its composer whenever the focus is on the body, which would also pull back someone who clicked on empty page.
- orchestration.md links to decisions.md and tasks.md, which are not written yet. They are the only two broken links in the study at my last check.
