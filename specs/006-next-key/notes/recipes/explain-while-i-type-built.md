# Explain this while I keep typing, built by a stranger

The page works as the recipe describes, with and without script: the sentence stays, `details` stays open, the popover closes on a click or tap in the field and stays open on the way back by keyboard. It does not hold in general that the popover leaves the field clear, and the warning about `details` can be read in a way that turns out false.

[The page](./explain-while-i-type-built.html) puts the recipe's markup, unchanged, in a short article with a list of earlier batches and a form with a field before and after. No kit. [The probe](./explain-while-i-type-built.mjs) ran in Playwright's Chromium 153, Firefox 155 and WebKit 26.6; an emulated tap is not a finger.

## What I saw

| Where | What happened | Evidence |
| --- | --- | --- |
| Popover and field, 320 by 256 px | With the field in the middle of the window, the popover hides the field, its label and what she typed, in all three engines. With the field at the top or bottom it is clear. The recipe says this definition "left the field clear". | observed, also by screenshot |
| Popover and field, 390 by 700 px | It overlaps the field when the field is scrolled to the middle. | observed |
| Popover and field, 1280 by 720 px | Clear in Chromium and Firefox. In WebKit it covers the bottom few pixels of the field, unscrolled. | observed |
| A small change of style | With `[popover] { max-width: 20rem }` the definition took two lines, covered the field at 1280 px in all three, and in WebKit a click at the field's middle landed on the popover, which therefore stayed open. | observed in an earlier run; the line was then removed |
| `aria-describedby` on the `details` itself | Chromium's description was "How to weigh the fruit", the summary, not empty. On the paragraph inside the closed `details` it was empty. | observed, Chromium only |
| Keyboard in WebKit | Tab goes from the field to the summary and then to the next field. It skips "What is a batch?". The table's "Back by keyboard" row assumes she got there. Probably Safari's Tab setting. | observed, then reasoned |
| Coming back with Shift+Tab | Two presses from the button (the summary is between). The typed text is selected and one key replaces it. Escape then closes the popover and focus stays in the field. | observed |
| Without `type="button"` | The click sends the form. With it, the popover opens and nothing is sent. | observed |
| 12 kilos, then Enter | The form sends. The sentence "takes 4 kg at most" is only words. | observed |

## Where I had to guess

- **Where the aids go in a longer form.** I put `details` and the button after the weight, so opening `details` pushes later fields down.
- **All three at once, or one.** The page block reads as a form to copy. The closing recommendation reads as a ladder.
- **Whether to enforce 4 kg.** Nothing says, so I did not.
- **Where the popover sits.** No style is given, so it opens mid-window, wherever the field is. Covering depends on scroll, window, font and width.

## Two readings

- **"Do not point it at the `details`."** The element, or the instructions inside it? Only the second gave an empty description here.
- **"Can she go on without these words?"** Someone who does not know how to weigh cannot go on, yet the instructions sit in a closed `details`. The next question, how long they must stay in view, settles it only alongside the near-miss paragraph.
- **"Back in the field by click or tap: closed."** True when the tap lands on visible field. On a covered field the tap is on the definition, and nothing closes.

## What I could not settle

Screen reader speech and a long press on a phone, as the recipe says. Whether installed Safari's Tab reaches the button. I did not build the tooltip or dialog claims; this page needs neither.
