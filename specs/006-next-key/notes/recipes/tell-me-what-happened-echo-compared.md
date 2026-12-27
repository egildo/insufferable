# The echo of a save: toast or line

## The answer

The deciding fact is whether the sentence fits beside something the person pressed and can still see. If it does, the line serves better: it is 8 px away, covers nothing and does not leave by itself. After Enter in a field with the buttons out of view, only the toast is seen.

Probe: [recipe-tell-me-what-happened-echo.mjs](../../probes/recipe-tell-me-what-happened-echo.mjs), Chromium 153, Firefox 155 and WebKit 26.6 under Playwright. A small window is not zoom.

## What I saw

| | Toast | Line in `role="status"` |
| --- | --- | --- |
| **observed** Button on screen, three positions, three sizes | In view; up to 993 px away at 1440 | In view, 8 px away |
| **observed** Enter in a field, buttons out of view | In view | Out of view |
| **observed** Button at the foot of a narrow window | Covers 45% of it at 390, 62% at 320 | Short: beside it. German: wraps below, out of view (at 1440 too) |
| **observed** Short, text at 200%, at the foot | Not run | Out of view at 390 and 320 |
| **observed** Same save again | Another toast | No pixel changes |
| **observed** Script lines; left after reload | 11; nothing | 7; nothing |

**Covering, one short toast, Tab and Shift+Tab** (observed).

- 1440 by 900, centred form: nothing. Full-width form: up to 7% of a field.
- 390 by 700: up to 11% in Firefox, 3% in WebKit, 56% of a one-line field in Chromium.
- 320 by 256: up to 62% of a control.
- At 320 by 256 the German toast wholly hides some controls in all three, three toasts in Chromium and WebKit.

**read** [2.4.11](https://www.w3.org/TR/WCAG22/#focus-not-obscured-minimum) (AA) asks that the focused control be "not entirely hidden"; [2.4.12](https://www.w3.org/TR/WCAG22/#focus-not-obscured-enhanced) (AAA) allows no part hidden. Neither mentions time or excuses content that leaves by itself. Content the person opened is excused if they can uncover the control; this toast offers no way. **reasoned** One short toast passes AA here; a tall one or a pile fails it while it lasts.

**The line's arrival** (observed). The button never moves. Beside it, short moves nothing; German pushes what follows 80 to 152 px. Below it, short pushes 24 px; room kept (`min-block-size: 1lh`) stops that.

**Many saves** (observed). Twelve toasts take 13% of the window at 1440, 59% at 390, 76% at 320; there six are wholly above the top and one is cut. A thirteenth then changes no pixel. The line never changes.

**Writing the same words** (observed). `textContent =` records a `childList` change and `firstChild.data =` a `characterData` change. A write guarded by comparison records nothing.

**German, 30 words, 195 characters, six seconds** (observed). The toast is 162 px high and whole at 100%. At 320 by 256 with text at 200% it is 754 px high, its head 524 px above the window, out of reach by scrolling, and then it goes. The line is 720 px high there, scrolls and stays.

**Forced colours** (observed, not WebKit). The shadow goes, the border stays, so the toast is told apart. Reduced motion only removes the transition.

**To remember.** Both start empty in the page. Toast: time-out, a region per dialog, a record elsewhere. Line: one per button, written beside the submitter (Enter means the first button), cleared on input, and what a second save says.

## Pausing under the pointer or focus

**reasoned** A toast with nothing to press takes no focus, so keyboard users gain nothing. Pausing under the pointer serves a mouse user who reads slowly, or whose magnifier follows the pointer: they point at it and it waits. **read** The [Understanding page for timing](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html) lets a toast leave after five seconds when the news can be found by other means. So pausing is a courtesy, owed only as far as that record is poor, and a plain save usually leaves none. A "saved at 10:42" on the page serves that reader better.

## What surprised me

One short toast covered over half of a field at a phone size, and a long sentence hid the line even on a wide screen.

## What I could not settle

- What screen readers say, for either or for a repeat: run NVDA, JAWS and VoiceOver.
- Zoom, touch, and whether people look at the corner: try devices, with people.
