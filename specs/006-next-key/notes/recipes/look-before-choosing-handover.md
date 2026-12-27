# Handed over: look-before-choosing

What the Opus lead of this recipe reported when it finished, copied from the log of the run. The [recipe](../../recipes/look-before-choosing.md) went through a review afterwards, so where they differ the recipe wins. Paths are from `specs/006-next-key/`.

The recipe is repaired: recipes/look-before-choosing.md. It is now 669 words including its markup, up from about 450. Nearly all the growth is the tree's markup and script, which were missing.

The answer has not changed. What decides is what the person must undo, or wait for, after merely arriving. I recommend links in nested lists first, then a tree where Enter chooses. The price is one more key press. A tool whose people read every line in turn, with instant answers and Back left alone, would change my mind.

Only one stranger's report reached me, from the one who built it. I found no note from one who tried to break it. I reran the builder's probe and its findings hold in all three engines.

What I repaired:
- **The links' script.** It opened only the nearest branch, and marked links to other pages as current. It now compares whole addresses and opens every branch above the current line. The mark has a style, so it can be seen.
- **The tree.** The recipe now says that plain HTML ends here and that the kit's tree owns the roles and keys, so nobody should write one by hand. It gives complete markup and the script for a refused choice.
- **Rows drawn again.** The focus is put back only if it was in the tree. The new rows must already carry `tabindex="-1"`, or they cannot be focused at once.
- **The search field.** It opens the branch and focuses the row, and chooses nothing.
- **Arrows that write the address.** My earlier advice, `location.replace()`, was wrong for a fragment the page has, because it scrolls there. The recipe now says `history.replaceState()`, written once the arrows rest. Playwright's WebKit throws after 100 such writes in ten seconds.
- **The sources.** The Authoring Practices' "either way" for trees now links to their tree pattern, where it is said.

New or changed files:
- recipes/look-before-choosing.html: the repaired script, a branch inside a branch, and a link to another page.
- recipes/look-before-choosing-tree.html: a new specimen of the tree, with the redraw.
- probes/recipe-look-before-choosing-repaired.mjs: a new probe that reads both code blocks out of the recipe and runs them.

This probe and the four earlier ones pass in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

Not tested: screen readers, installed browsers and the browsers' own find bar. The search field is described in the recipe but has no specimen of mine; the builder's page tried one and it held.

For the author:

- Should Space choose in the kit's tree, as Enter does? I recommend yes, except while a name is being typed, when the space belongs to the name. BelType studio's own structure pane already chooses with both keys (read: BelType/studio-app/src/structure/element.js, `#key`). The Authoring Practices' section on selection and focus names Enter or Space for choosing when selection does not follow focus; their tree pattern lists only Enter for a tree with one choice (both read). The price: nobody can scroll the page with Space from inside a tree. The grid cell with no control should be ruled on at the same time.
- In tabularius, should looking down the tree with the arrows fill Back? Its comment says every selection sets the address so that Back and Forward work, so this may be deliberate. Three arrows written that way cost three presses of Back (observed in a small page with the same way of writing, not in tabularius itself). I now recommend `history.replaceState()` for the arrows, written once they rest, with the app drawing the choice itself, and a new entry only for Enter or a click. This replaces my earlier advice of `location.replace()`. The price: Back no longer retraces each row looked at, and the address lags a moment behind the row.
- When the person comes back to a tree with Tab, should they land on the row they were looking at or on the chosen one? The Authoring Practices say the chosen one. The kit does the first until something is redrawn or an attribute it watches is written, then the second. I recommend the row looked at, while it still exists, because this recipe is about not losing one's place. The price is a departure from the published guidance, to be written in tree.md.

For the elements:

- Tree: Space on a row chooses nothing and scrolls the page. Observed in three engines, probes/recipe-look-before-choosing-tree.mjs. The code leaves the key alone in src/components/tree.ts `#onKeydown` and src/keys.ts `treeAction`. The probe states today's behaviour, so its Space lines must be turned over after a repair.
- Tree: Down on the last row and Up on the first scroll the page, because `treeAction` returns null there and the key is not held. tree.md says only that they stop at the ends. Observed in three engines, probes/recipe-look-before-choosing-edges.mjs. By the same code Right on an end row, and Left on a top row that is closed or has no children, are also left to the browser (reasoned, not run). The probe's three "today" lines should be turned over after a repair.
- Tree: a name with a space cannot be reached by typing past the space. Typing "quince p" stops at Quince jelly, never reaches Quince paste, and scrolls the page. Observed in three engines, same probe. The type-ahead branch excludes the space.
- Tree: the Tab stop is inconsistent once the focus has left. `#onFocusin` leaves it on the row looked at, but `#sync` recomputes it as the focused row, else the selected, else the first. So any added row or watched attribute sends the person back to the selection, even if the explored row is still there. Read in tree.ts; the document walk observed the return to the selected row after a node was moved. If the author chooses the row looked at, `#sync` should prefer the visible row that already holds tabindex 0.
- Tree: rows drawn anew drop the focus to the body. The app can put it back at once only if the new rows already carry `tabindex="-1"`: the element writes that attribute from a mutation observer, which runs after the app's own lines. Observed in three engines, probes/recipe-look-before-choosing-repaired.mjs; without the attribute the focus stayed on the body. Keep, since only the app knows which new row is the old one. tree.md should say both things and show the lines in recipes/look-before-choosing-tree.html. Tabularius already writes the attribute (read, `paintTree`).
- Tree: letters do not reach a line in a closed branch. Observed, probes/recipe-look-before-choosing-tree.mjs. Keep, as the Authoring Practices speak of moving the focus among nodes. tree.md should say it and point to a search field that opens the branch and focuses the row.
- Tree: tree.md gives no example of refusing a choice. The stranger could not tell from the recipe whether `--select` was a command, an event or an attribute. The recipe now shows the listener on the tree itself, which works in three engines (observed, recipe-look-before-choosing-repaired.mjs). tree.md should carry the same few lines.
- Tree: there is no setting for a selection that follows the focus, and I recommend keeping it so. Tabularius does it with its own keydown listener (read). tree.md should say that the app does this, and name its cost to Back.
- Tabs: keep the arrows choosing at once. The Authoring Practices call it helpful where panels are already in the document, and very harmful where each one needs a request (read). tabs.md says automatic activation and names no limit; it should say that a panel that must be fetched, or whose tab moves the person, is outside it, since manual activation is not built.
- Tabs and tree, refused: the focus lands on or stays with the refused item while the old choice stands. Observed in three engines. Keep, and say in both documents that the app must tell the person why.

For its neighbours:

- Map, working.md, "What sits beside it? Don't move me" and its near miss: "a file seen costs nothing" is not quite right for tabularius. Its arrows call `navigate`, which sets `location.hash`, so each row becomes a step in Back (read in tabularius/src/inspect/app.js; the effect observed in probes/recipe-look-before-choosing-back.mjs).
- Tabularius, a possible fault: in Playwright's WebKit, 300 quick writes to `location.hash` stopped taking effect at the 200th, silently (observed in probes/recipe-look-before-choosing-repaired.mjs, on a small page). Since tabularius draws from the address, a long held arrow in Safari could leave the focus on one file and the page showing another (reasoned; not run in tabularius or installed Safari).
- Map, working.md: the row says Enter chooses in the BelType studio. Its structure pane is its own tree, not the kit's, and there Space chooses as well and the ends do not scroll (read). The scroll of about 730 px was observed in the kit's studio benchmark, not in BelType.
- place-answer-or-view: this corrects what I reported before. For a choice that follows the focus and writes an address, `location.replace()` adds no step to Back but scrolls to a fragment the page has. `history.replaceState()` does neither and fires no `hashchange`. WebKit throws a SecurityError after 100 such calls in ten seconds, so write once the person rests (observed).
- place-answer-or-view and any menu that marks the current line: comparing only `link.hash` with `location.hash` marks every link to another page as current when the address has no fragment. Compare `link.href` with `location.href` (observed).
- which-of-these: a radio both takes the focus and is checked by an arrow, so "wait for Enter" is not what the platform does there. If a change of radio scrolls or sends, one arrow moves the person (observed).
- put-me-back: rows drawn anew, or moved with `append`, lose the focus; `moveBefore` keeps it in Chromium and Firefox, and Playwright's WebKit does not have it (observed). A kit element that writes `tabindex` from an observer cannot be focused in the same breath as it is drawn, unless the app writes the attribute (observed for the tree). Put the focus back only if it was inside, or a person typing elsewhere is pulled away.
- all-or-one-part: an address that points inside a closed `details` opens it in three engines (observed). A menu's own closed branches do not open when their line becomes the current one; the page must open every one above it.
- read-work-or-write: the Space question for a grid cell with no control should get the same answer as the tree.
- The study itself: probes/links.mjs reports two broken links, both in orchestration.md, to decisions.md and tasks.md, which phase 2 has yet to write.
