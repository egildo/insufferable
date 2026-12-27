# A stranger builds "Read it, work down it, or write in it"

**The answer.** The page can be built from the recipe, and the claims I ran hold. Two things went differently: Enter on a radio in the order queue moves the chosen row and drops the focus to the page, and the "held names" leave the total's name behind. The app's own code, around finishing a row and cancelling a sort, I had to invent.

[The page](./read-work-or-write-built.html) is an article holding every part of the recipe, the sortable table inside a form with a note field. [The probe](./read-work-or-write-built.mjs) runs it. All lines below are **observed** with it, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6, unless marked.

## Where it differed

| The recipe | What happened |
| --- | --- |
| The queue: a button beside the list never moves, so the focus is kept. It warns elsewhere that Enter presses the first submit button. | With 43 chosen and the focus on its radio, Enter pressed Move up, the queue's first button. The row moved up, the script moved the focused radio with it, and the focus fell to the page. All three engines. |
| "Let the box scroll, and hold the names." | At 390 px, after scrolling 200 px, the variety names stayed and "Total" left the screen (x went from 8 to -192). The CSS names `tbody th` only. The caption scrolls away too. |

## Where I had to guess

- **What takes a finished order's row away.** Finish submits to the server, and no script is given. I cancelled the submit and removed the row. The focus then went to the next row's Finish, or from the last row to the one above.
- **How the app cancels `--sort`.** No event is named. I guessed `preventDefault()` on a `command` event at the `insufferable-table`, rightly.
- **What the sortable table needs.** The stylesheet and script lines appear only under "Work down it".
- **Whether "let the box scroll" asks for CSS.** It can be read as "add `overflow`" or as "the kit already scrolls". The kit does: I added nothing.
- **Smaller ones.** What goes in "Send the move here too", how the app brings her back to her field after a save, and which column to hide at what width.

## Two readings

- "Hold the names": the names of the varieties, or every row header, the total's included.
- "The harmless button comes first": advice for the worked table, or for every form with several buttons. Read the first way, the queue gets the fault above.

## What held

- Sorting twice left the total last. After a row was added and the mark written `none`, a press sorted ascending.
- A cancelled `--sort` changed neither rows nor marks.
- Sort buttons without `type`, in the served markup, did not sort. In Firefox, Enter in the note then saved nothing; in the other two it saved.
- The grid was one Tab stop. Down, Space, Down, Right, Enter ticked 41 and opened 42. Without `grid` there was no role and no `tabindex`.
- Ticking 2, 5 and 9 of twelve and leaving took 14 keys in the grid and 40 plain.
- Enter on order 43's box pressed Print and finished nothing.
- Down stayed in a weight field. An empty weight refused the save and took the focus. Each field was named by row and column in the accessibility tree.
- Three clicks in one place moved the chosen order three places.
- Without the script the sort buttons did nothing and Tab reached the orders.
- The arrows scrolled the wide box.
- **Read**: the linked pages for the row header rule, implicit submission, `aria-sort` and the grid's reading mode say what the recipe says they say.

## What surprised me

In the recipe's favour: Move up with nothing chosen needs no script, because `required` stops it and focuses the first radio.

## What I could not settle

Not run: the server-sorted link, the 16 against 14 count for a lone checkbox, two controls or a menu in one cell, hiding a column in a grid, a redraw of the whole queue, a real finger, a screen reader. I did not check the WCAG, Handsontable or AG Grid pages.
