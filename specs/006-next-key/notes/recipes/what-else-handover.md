# Handed over: what-else

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/what-else.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/what-else.md. The specimen beside it, what-else.html, matches it. The choice between links, a menu and a passage did not change.

**Recommendation.** What the button hides decides the keyboard. Links and passages stay ordinary content, in a popover or a details, walked by Tab. Commands go in a menu, one for each row, behind a button that names the row. The pointer, a key and a command search are only second roads to a command that already has a button.

**What the strangers found, and what I did.** Every fault I tried again was real. In the recipe as it now stands:
- **In a form.** Every button outside a dialog says `type="button"`, and the recipe says why. The dialogs stand outside the form, since each holds a form of its own. The probe repeats the old failure as a control.
- **P.** It is heard only on a button that opens a menu and inside that menu. It no longer fires from a link or a field, and does nothing where "Mark as paid" is missing.
- **Right click, Shift+F10 and the menu key.** They look for the row by `data-order` and for the row's own menu, so a second table, a list, or a Note button before Actions all work. A link, a field, selected words and a row with no commands keep the browser's own menu.
- **The search.** It never looks inside a row, so "Delete" can no longer ask about an order nobody chose.
- **WebKit.** After a pointer press, the popover of links and the search now return the focus to their button. That removes one of the two exceptions the recipe listed.

**Where the recipe now says it ends:**
- An `id` used twice acts on the first row, so ids come from the record's key.
- Before the app's script, Delete asks its question and the answer does nothing.
- A long reason runs out of a 390 px window. One line of CSS cured it, and the recipe gives that line.
- If the last link is the last stop on the page, Tab leaves the popover open.

**Proof.** probes/recipe-what-else-lead.mjs now also runs the copied markup with the strangers' changes. Every expectation held in Playwright's Chromium 153, Firefox 155 and WebKit 26.6. The trial's two probes still pass. After the last run I only cut one sentence of prose. The link checker finds nothing broken in this recipe.

**Length.** The recipe is longer than it was: about 2,050 words outside the code, by a count that includes the tables. I gave about 1,790 before and did not recount the old text the same way.

**The breaker's probes.** recipe-what-else-break.mjs and recipe-what-else-break-2.mjs replace exact text from the old markup, so they should now stop with "the recipe no longer holds". I did not run or edit them. Nearly all their cases are in the lead's probe; the right-to-left page and the last popover on the page are not.

**Not known:**
- a real long press
- Control with a click in installed Firefox on a Mac
- Shift+F10 on Windows and Linux
- what any screen reader says
- whether an installed browser closes the last popover when the focus goes to its toolbar

For the author:

- May the arrows reach an item that is not available? A press on a `disabled` item drops the focus to the page with the menu still open, and the arrows are then dead, in three engines. Recommended: `aria-disabled` is reached, keeps the focus and refuses, with its reason beside its words. `disabled` stays passed over, and the documents advise leaving such an item out of a menu. What would change it: a menu so long that unavailable items are in the way of people who listen.
- Who refuses an `aria-disabled` item, the kit or each app? Today only the app does: without its check the command ran. Recommended: the menu refuses, so that a forgotten check cannot run a command. The price is that an app can no longer answer such a press with an explanation of its own, unless it listens earlier.
- Should practical-pig and tabularius let a person turn off their page-wide single keys? From their source, neither offers a way to turn off or change letters, digits, `/` or `?`, which WCAG 2.1.4 asks for at level A. Recommended: one checkbox, in the dialog that lists the keys. If the tools are only ever for you, leaving them is defensible.
- May the kit's documents advise one menu for each row? Recommended: yes. It costs 1,800 elements instead of 805 for 200 rows of four items, and it is named rightly. Each menu needs an `id` made from the record's key: a repeated one acts on the wrong record without a word. One shared menu becomes sound only if the menu takes its name from the button that opened it and browsers report only that button as expanded.

For the elements:

- Menu, change: close before the item acts. As shipped, Delete, then Escape in the dialog, leaves the focus on the body in three engines. With the menu closing first it returns to the row's button. Evidence: probes/recipe-what-else-trial.mjs (altered copy) and probes/recipe-what-else-lead.mjs (page lines, with a control).
- Menu, change: focus the event's `source` on `beforetoggle` when opening. Playwright's WebKit does not focus a pressed button, so after a pointer opening the focus has nowhere to return. One line cured it for the menu, for a popover of links and for a dialog opened by `show-modal`. Do not apply it to every popover: tooltip.ts also passes a `source`, so hovering would move the focus (reasoned). Evidence: probes/recipe-what-else-lead.mjs.
- Menu, change: return early in `#onOpenerKeydown` when `event.defaultPrevented`. In a table with `grid` and in a vertical toolbar, Down and Up move the focus and also open the menu that was left. The altered copy cured both and left Enter, Space and an ordinary menu button working. Evidence: probes/recipe-what-else-button-in-a-row.mjs and probes/recipe-what-else-grid-down.mjs.
- Menu, change after the author's ruling: reach `aria-disabled` items with the arrows and refuse their activation. Today `isEnabled` treats them like `disabled`, and a click on one runs whatever the app attached. Tabs and toolbar need the same rule.
- Menu, change: a press on a `disabled` item must not kill the keyboard. The focus falls to the body with the menu open; Down does nothing and Escape closes onto the body. The repair has not been tried. Evidence: probes/recipe-what-else-after.mjs.
- Menu, change: let items wrap. menu.css sets `white-space: nowrap`, so at 390 px a menu with a long reason was 467 px wide and ended outside the window in three engines. With `white-space: normal` it ended at the window's edge in all three, and a maximum width added nothing. Not checked: what wrapping does to a `kbd` or an icon at the end of an item. Evidence: probes/recipe-what-else-lead.mjs, last cases.
- Menu, change: a reason written inside an unavailable item is drawn in the disabled text, about 2.6 to 1 on the menu in light (computed from the colours the lead's probe read). The item is exempt, but the reason is information. Try the secondary text colour on a `small` inside it.
- Menu, change: naming. `#sync` always names the menu from the first element whose `commandfor` points to it, and this wins over an `aria-label` the app wrote. A shared menu is therefore called after the first row. Use the `source` of `toggle`, and let the app's own name stand. The expanded state on every button is Chromium's own reporting and would remain.
- Menu, waiting on a listener: write `aria-haspopup="menu"` on the opener. The Authoring Practices' pattern asks for it; the module writes none, and Chromium's full tree shows no popup type. No source was found that makes it compulsory. Writing it from the script keeps the page honest without script.
- Menu and popover, document: say `type="button"` in the examples. In a form, an opener without a `type` does nothing and gives no error (HTML standard, read; observed in three engines), and Enter in a field presses the first item without one. menu.md has no `type` in its examples. I would not have the module write it: it cannot help the opener, nor the time before the script arrives. Evidence: probes/recipe-what-else-lead.mjs, with a control.
- Menu, document: replace "a menu opened at the pointer" under Not built with a paragraph and a link to the recipe. Also say that links are not items (the arrows ignore them), that items must be direct children, that each menu's `id` must be unique (a button opens the first), and that the menu keeps a 5 px block margin which a page placing it by coordinates must clear.
- Popover, document or small change: a popover of links stays open after a link within the page and after Tab has left it, and at 390 px it covers the next control. Two page lines cure it, except when the last link is the last stop on the page. Decide whether popover.md shows them or the kit offers them. Evidence: probes/recipe-what-else-lead.mjs, with a control; the exception is in notes/recipes/what-else-broken.md.
- Kbd, document: say that a key shown in an item becomes part of its name, that the app must listen, and that a single character needs an off switch or must work only on focus. A listener on a whole row is too wide: P on a link in the row marked the order paid.

For its neighbours:

- Put me back where I was: in Playwright's WebKit a button pressed by pointer is not focused, so what it opens returns the focus to the body. Focusing the `source` on `beforetoggle` cured it for a menu, a popover and now also a dialog opened by `show-modal`. That recipe focuses the button on `close` instead; the two could be compared.
- Every recipe that puts a button with `commandfor` or `popover` content near fields: without `type="button"` it fails silently in a form. A dialog written inside a form is a second trap when it holds a form of its own. Worth one shared line, perhaps in the kit's guide.
- Read it, work down it, or write in it: a menu button that is alone in a grid cell takes both meanings of Down today. After the repair Down belongs to the table and Enter opens the menu.
- I may type one you have never stocked: when a choice in a combobox closes its dialog, the field sends `change` a second time in Chromium and Firefox but not in WebKit. Emptying the field first cures it.
- All or one part, and the map's folded menu: a `details` suits a list of contents, since nothing is covered. A popover suits links to other pages, or needs the closing lines.
- The map, "Right-click it": the row says to wait for the release, as practical-pig does. The better rule is one `contextmenu` listener that waits only if a pointer is down, and that leaves links, fields, selected words and rows without commands to the browser. Practical-pig's road opened nothing on a simulated long press and still cancelled the browser's menu. A real long press is still unknown, and Safari on the iPhone does not support the event (read in MDN's compatibility data).
- The map, "Why can't I reach Paste?": the difference between `disabled` and `aria-disabled` is also one for the pointer, not only the arrows.
- Tell me what happened: a menu disappears with the choice, so its result needs a place outside it. recipes/what-else.md links to tell-me-what-happened.md, which now exists.
- For the integrator: the link checker reports two broken links in the whole study, both in orchestration.md, to decisions.md and tasks.md, which are not written yet.
