# Keep this beside me, built by a stranger

**The answer.** The `aside` half of the recipe can be built from its text alone, and its main claims hold. The drawer filters nothing until the builder writes a rule the recipe does not give, and the obvious rule makes Close drop the focus. The shell half cannot be built from the recipe: it shows one pane, without the shell or the dock's button.

The [page](./keep-this-beside-me-built.html) is a stocktake form inside an article, with 25 batches. The [probe](./keep-this-beside-me-built.mjs) ran it in Playwright's Chromium 153, Firefox 155 and WebKit 26.6.

## What I saw

**Observed** in all three unless marked.

**As the recipe says.** Without the script the rows are links, and the Show buttons, filter and panel are hidden. At 1200 px by key the panel opens beside the list and the focus stays. At 390 px the focus goes to the heading, in view. Filter and note keep their words. Widening leaves the focus in the note. Close returns to the row's button, or to the filter when the filter has hidden the row. Redrawing the list drops the focus.

**Where I had to guess.**

| Gap | My guess | What it did |
| --- | --- | --- |
| Which batches are ripe, and how the checkbox filters them | `data-ripe` on rows and one CSS rule, `:has(#ripe:checked)` | Close on a batch so hidden leaves the focus on the page's body, because the script only asks for `hidden` |
| What the kit's stylesheet adds to the first page, which works without it | Left it out. The probe adds it | The panel stays beside the list at 320 px |
| The shell element and the dock's button | `insufferable-shell`, and a button with `aria-controls` and `aria-expanded` | Wider works, 322 to 380 px. Close inside does nothing at 1200 px. At 900 px my dock button does not open the pane. The empty-Name case was therefore not tested |

**Where two readings were possible.**

- “The page” the person needs can mean the list only, or the whole form around it. The recipe's `.desk` covers only the first.
- “Out of sight” means, in the script, that the heading is out of the window. With the heading just inside the bottom edge, the focus stays on the button while the note and Close are below the window.
- Nothing says whether Escape should put the `aside` away. It has no listener, so it does not.

**Where what happened differed.**

| The recipe says | What happened |
| --- | --- |
| Narrow and widen while typing: focus, word and caret stay | They stay, but the note drops below the window (top at about 1000 to 1080 px in an 800 px window). After the next letter WebKit brings the whole note into view. Chromium and Firefox show only its top edge |
| Hiding keeps caret and scroll | True for the same batch. After showing another batch and coming back, the caret is at the end and undo does nothing |
| Show by key: the focus stays | By mouse, WebKit leaves it on the body. The next Tab goes to the note |
| Put me back covers the drawer's return | WebKit, opened by mouse: the focus lands on the body. Chromium and Firefox return to Filters |

**From the surrounding.**

- Enter in the search box submits the whole stocktake.
- Save sends `who` only. The note has no `name`. Giving it one would send only the batch on show (**reasoned**).
- Typing `sho` in the filter leaves all 25 rows, because `textContent` includes each button's word “Show”.

**The outside links.** The dragging criterion is level AA, and keyboard equivalence alone does not meet it ([Understanding](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), **read**). An already open dialog returns early from [`show()`](https://html.spec.whatwg.org/multipage/interactive-elements.html#dom-dialog-show), so the remembered place is the first one (**read**).

## What surprised me

At wide width, a keyboard user has no short way into the panel. From batch 3 of 25 the note is about 46 presses of Tab away (**reasoned** from document order).

## What I could not settle

- The shell's markup, which the recipe does not print.
- Whether the shell failures come from the kit or my guess. I think my guess (**reasoned**).
- Screen readers, installed Safari, and a phone's keyboard.
