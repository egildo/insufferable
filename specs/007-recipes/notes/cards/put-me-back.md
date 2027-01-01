# Card: put-me-back

A reader's card of [the recipe](../../../006-next-key/recipes/put-me-back.md), 1 January 2027. Line numbers are that file's.

**Question.** Where should keyboard focus go after deleting an item or closing a dialog?

**Answer.** Ask just before the thing goes whether the person was in it, and if so move focus to a nearby place where the next Enter does no harm, usually the same control on the next item.

**Advice.** split: a short page and a longer one. The two deciding facts and the place table are a complete reference; the 118-line document, redraw and Safari cures are the longer page.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 34 | 118 | A table and a label list with confirmation, late server answers, focus placement and a held-Enter guard | no | yes | recipe-put-me-back-lead.mjs (reads the block from the .md, css:false, no kit; it has controls and altered copies); also -break.mjs. Not rerun by me. |
| 206 | 11 | redraw(): rewrite rows and keep focus by record | no | no | recipe-put-me-back-lead.mjs (takes the js block from the .md, runs it with the document's land in a small harness; no kit) |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 187 | Practical-pig returns to its composer by that test, and tabularius partly so. | drop |
| 187 | Tabularius also has the better habit: before Refresh removes a notice, it moves the focus out of it | reword |
| 200 | The kit's menu closes before its item acts, and focuses its button if the browser has not. | move to the kit |
| 200 | One case is left: a menu in a popover, with the dialog outside it. | move to the kit |
| 220 | The kit's grid lets the app win: it finds a place only if the app has named none. | move to the kit |
| 231 | The specimen adds the menu, Undo and the redraw, with each remedy switched off from the address. | move to the evidence |
| 231 | a stranger's attempts to break this page | drop |
| 238 | The shortest session: NVDA with Firefox, then VoiceOver with Safari. | move to the evidence |
| 242 | The app pays: some fifty lines, once, for all its lists. | reword |
| 244 | I would land on the next row's name instead if people were seen to press twice | move to the evidence |
| 244 | the kit's menu and tabindex="0" replace every line above that returns someone after a dialog | drop |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 12 | Closing a dialog or popover returns focus to what had it at opening, if it can still take it; nothing else names the next place. | read, with a source |
| 14 | Sending the user to a newly added row instead of back to the Add button can cost dozens of Shift+Tabs. | observed |
| 30 | A held Enter on a delete button that passes focus to the next one removes every row; ignore keydown repeats. | observed |
| 158 | Enter in a field or checkbox in a form presses the form's first submit button, which may be a row's Delete. | observed |
| 164 | Read the dialog form's submit, not returnValue, since after Escape returnValue may still hold an earlier answer. | stated bare |
| 187 | A hidden element keeps activeElement until the next frame, so testing for focus on body immediately after can fail. | observed |
| 193 | Safari does not focus a button that is clicked, by design. | read, with a source |
| 195 | An explicit tabindex="0" makes WebKit focus a clicked button, so dialogs return focus there. | observed |
| 204 | Moving a row with insertBefore drops focus; moveBefore keeps it in Chromium and Firefox and was missing in the WebKit tried. | observed |
| 226 | Layers opened by script without a fresh user act may close together on one Escape. | read, with a source |
| 236 | After a keyboard removal Tab continued from the gap in all three engines, but not in WebKit after a click, and Enter and arrows fail. | observed |

## Said elsewhere

- src/components/dialog.md:74 focus returns if it can; WebKit needs tabindex=0; menu items need nothing: agrees
- src/components/menu.md:50 menu closes before the item acts; :117 menu in a popover with dialog outside: agrees
- src/components/table.md:144 held Enter, preventDefault on repeat, and offer a way back: agrees, but adds that a removal as focus moves must be done a task later
- src/components/callout.md:45 move focus before removing a callout: agrees

## Missing for a stranger

- The server behaviour assumed without script (answer at #sloe)
- An undo or way back example; it is in the sibling page
- CSS: none is given, so the heading focus and ring are the browser's
- Addresses /batches and /labels are stand-ins

## No longer true of the kit

- put-me-back.md:220 says the kit's grid finds a place only if the app has named none; table.md:144 adds that an app removing a row as focus moves elsewhere must do so a task later, or the grid takes the focus back.
