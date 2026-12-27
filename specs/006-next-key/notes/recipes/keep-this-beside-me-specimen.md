# Keep this beside me: the specimen and three ways to build the panel

## The answer

CSS alone keeps the panel beside or below the list, and narrowing the window loses nothing. Below a long list, neither `aside` tells the person who presses "Show" that anything happened; `show()` on a dialog does, only because it moves the focus into the panel at every width. The specimen is an `aside` with `hidden`, which moves the focus to the panel's heading only when the panel is not wholly in view.

Files: [specimen](../../recipes/keep-this-beside-me.html), [the three ways](../../probes/recipe-keep-this-beside-me-ways.mjs), [the specimen's probe](../../probes/recipe-keep-this-beside-me-specimen.mjs).

## What I saw

All **observed** in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright unless marked.

| | `aside`, always there | `aside`, `hidden` | `dialog`, `show()` |
| --- | --- | --- | --- |
| Script beyond filter and filling | 1 line | 5 lines | 4 lines |
| Can be put away | no | yes | yes, Close needs no script |
| Role, with the heading as name | complementary | complementary | dialog |
| Focus after Show | stays | stays | moves in: heading (Chromium, WebKit), Close (Firefox) |
| 390 px, third row: panel in view after Show | no | no | yes, the page scrolls |
| Narrowed and widened while typing; 320 by 256 | nothing lost, no sideways scroll | same | same |

**Closing**

- **Read**, [close the dialog](https://html.spec.whatwg.org/multipage/interactive-elements.html#close-the-dialog): a non-modal dialog returns the focus to what had it at `show()`, only if the focus is inside, without scrolling.
- Chromium and Firefox: `show()` returned the focus to the row's button, and left it alone when it was in the filter. The `aside` did the same with a one-line "was the focus inside?" test.
- WebKit does not focus a clicked button. Opened by pointer, the dialog then returned the focus to the body. A pointer on Close, with either form and only that test, also left the body.
- A second row pressed while open: **the dialog's Close returned to the first row**, the `aside` to the second. **Read**: `show()` on an open dialog returns at once, so the remembered element is not updated.
- After a dialog closed at 390 px, the focused row was off screen.
- Escape closed neither form.
- Control: a Close naming no next place left the body focused.

**Telling the narrow reader** (390 by 700, `aside` with `hidden`)

| Remedy | Row 3: panel seen | Focus | Way back |
| --- | --- | --- | --- |
| none | no | on the row | nothing to do; the person knows nothing |
| plain link to the panel's id | yes | none; Tab continues from the panel | browser Back restores the scroll and leaves the panel open |
| focus the heading | yes | heading | Close returns to the row; WebKit needs `scrollIntoView` too |
| `scrollIntoView` | yes | stays on the row, so the next Tab is the next row | the person scrolls back, or finds Close |
| panel above the list | yes | on the row | good at row 3; **at row 20 the panel opens above the window, unseen** |

**The specimen**

- Its checks hold: note and filter keep their words; Close returns to the pressed row, in view; at 390 and 320 Show brings the panel into view; the drawer keeps its change after Escape.
- Narrowed while typing, the note left the view; the next keystroke brought it back.
- If the filter hides the pressed row, Close leaves the body focused.
- Script blocked: 25 rows and the first batch's facts read; no dead button shows. Other batches' facts are unreachable, and nothing keeps the note.

## What surprised me

- The dialog saves little script and returns the focus worse, against the guess in the brief.
- "Above the list" passes at the third row and fails lower down.

## What I could not settle

- What a screen reader says on Show when the focus stays. `aria-expanded` changes on the button; hearing it needs a reader by hand.
- Real Safari and Firefox on macOS with a mouse, and a real phone, including the keyboard opening over the note.
- A real 400% zoom.
- The dialog without script, which needs `open` in the markup. Not run.
- The specimen moves the focus even when part of the panel already shows. Whether that is wanted is a judgement.
