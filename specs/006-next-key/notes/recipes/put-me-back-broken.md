# Put me back where I was: what breaks it

**The answer.** The recipe can be made false. Its weightiest assumption is that the next press comes after the answer. On a slow server, confirming Delete Medlar and pressing Enter again opens the question a second time over a row that then leaves, and the focus falls to the page, by keyboard alone, in all three engines. Five more breaks work.

Probe: [recipe-put-me-back-break.mjs](../../probes/recipe-put-me-back-break.mjs). It takes its markup and `openers` lines from [the recipe](../../recipes/put-me-back.md) itself, on a page without the kit's stylesheet or script. Every line below is **observed** in Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6, with the same result in all three. Buttons were reached by script focus and pressed with the keyboard; Tab order was not tested.

## What I saw: breaks that worked

- **Enter again while waiting** (server at 1.5 s). The focus stays on Delete Medlar, so Enter opens "Delete medlar?" again. The first answer removes the row behind the dialog. Cancel or Escape then leaves the focus on the page. Confirming instead also sends `remove=medlar` twice. (observed)
- **The next row's Delete is `disabled`** (a locked batch). `take` picks it, `focus()` does nothing, the focus falls. With `aria-disabled` it holds. The recipe foresees a `hidden` neighbour only. (observed)
- **A group heading row** between Medlar and Sloe. The heading row is taken as "the next one", has no control, and the person is sent up to *Batches* although Sloe remains. (observed)
- **A second `tbody`** starting at Sloe. Medlar has no next sibling, so the person goes back to Quince. The place is a safe one, but not the one the table promises. (observed)
- **A refused label.** `send` is not awaited and its answer is dropped. The label leaves the page, the server still has it, and nothing is said. "Refused, nothing moves" holds for batches only. (observed)
- **One menu shared by all rows.** The `openers` lines find the first button with `commandfor="m"`. Opened from Sloe's button, the dialog returns the person to Quince's. The recipe says these lines serve every such dialog. With one row it holds. (observed)
- **A textarea added to the page.** The guard is on `document`, so a held Enter gives one line instead of four. (observed)

## Breaks that did not work

- Held Space on a label's × removes one label. (observed)
- Held Enter on the × removes one label, as claimed. (observed)
- A long name with quotes and a backslash, in a right-to-left container, still lands on Delete Sloe. (observed)

## Two links

- [HTML, close the dialog](https://html.spec.whatwg.org/multipage/interactive-elements.html#close-the-dialog): supports the recipe. A modal dialog runs the focusing steps on the previously focused element, without scrolling. "Can still take it" follows from those steps. (read)
- [Authoring Practices, predictable keyboard focus](https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/#discernibleandpredictablekeyboardfocus): supports it. It names the item following a deleted one, and the button that opened a dialog. (read)
- Seen on the way: [Roselli](https://adrianroselli.com/2023/08/where-to-put-focus-when-deleting-a-thing.html) does prefer the previous button, and for the first in a set suggests the container. (read)

## What surprised me

The question reads "Delete medlar?", not "Delete Medlar?": the title is built from the button's `value`, which is the record's key. With numbered records it would read "Delete 17?", and the recipe leans on that title to tell two Deletes apart. (observed for the lower case, reasoned for numbers)

## Smallest repairs (reasoned, none tried)

- Ignore a submit for a record whose answer is still out, and close the question if its row is taken.
- In `take`, choose the nearest row whose control can take the focus: skip `disabled`, `hidden` and rows without one, across every `tbody`.
- Await the label's answer, or say that the label path is optimistic and put the label back on refusal.
- In `openers`, remember which button opened the menu rather than looking it up.
- Guard held Enter on buttons only.

## What I could not settle

The no-script path (`#sloe`, then Tab), Safari as installed, any screen reader, and whether people do press Enter again while waiting.
