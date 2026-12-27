# Put me back where I was, built by a stranger

**The answer.** The recipe can be followed: on a list in an article, the plain cases land where its table says. It breaks when something happens between the question and the answer (a second Enter, a list drawn again), and there the page can lose the focus or report a deletion that did not show.

[The page](./put-me-back-built.html), without the kit, and [the probe](./put-me-back-built.mjs). Observed lines ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, the server faked at 400 ms.

## What I saw differ

- **Observed. Enter again after confirming** (0 or 100 ms later) opens the same question about the row being deleted. The answer arrives behind it and the row goes. Cancel then leaves the focus on the page. Cancel does absorb that Enter; the trouble comes after.
- **Observed. The list drawn again under an open question, then Delete confirmed:** the page says "Deleted Cheese." and Cheese is still listed. `take` removes the old, detached item.
- **Observed. The list drawn again while a question or a dialog is open, then Escape:** focus on the page, even when the person's own row did not change. The redraw replaces the button the dialog would return to.
- **Observed. The held-key guard** listens to the whole document, so a held Enter in a textarea makes one line break (six without the guard). "One press, one removal" reads as if it touched removals only.
- **Observed. A refused tag** leaves the list anyway, with no message. The recipe's code does this.
- **Observed. The redraw and a button with no `name`** (the menu's button): the person is moved to the row's link, though the same button is still there.
- **Observed. Before the script**, Tab from `#eggs` reaches the Eggs link in Chromium, the Eggs menu button in Firefox, and in WebKit the New tag field, past the list. The recipe says Tab starts from that row. That WebKit skips links and buttons on Tab.
- **Observed. In the same WebKit, Tab inside the question** went from Cancel to the page, not to Delete. The probe focused Delete by script.

## What I saw match

Observed: Escape, confirm, last in order, refusal, last tag and the held Enter on a tag (all tags go without the guard) land as the table says. A hidden next row drops the focus, as predicted. The menu loses the focus without the recipe's listener and returns to its button with it. No ring after a click.

## Where I had to guess

- **The redraw is written for a table** (`tr`, `sectionRowIndex`, `body.rows`). I rewrote it for a list.
- **"The same control" when it has no `name`.** A link or a menu button falls to the first link or button of the next item. I kept that.
- **A removal chosen from a menu.** The chosen item sits in a closed popover, and `take` is not told what stands for it. I did not build it (reasoned).
- **Undo.** Only its disabled state is described. I guessed the item returns to its old place, the focus stays on Undo, and nothing is sent to the server.
- **A message with a button.** No markup is given. I built none.

## Two readings

- **"The last one"** in the table: the last in the order, which would send to the heading, or the only one left. The code and the later results mean the only one.
- **"The heading of the list, or the field that adds to it"**: no rule picks. I copied the example: heading for orders, field for tags.
- **"Refused, nothing moves"**: every removal, or only those that ask. The code means only those.

## What surprised me

The faults sit in the wait for the server, when the focused button still works (observed).

## What I could not settle

Screen readers, installed Safari, a finger. I did not try the server's pages without script (only the fragment), scrolling, or typing while waiting. By script, asking again before the `close` event arrived lost the confirmed deletion; whether a hand can is unknown.
