# Working: places that move

## The answer

The word and the scroll survive; the focus does not. The platform drops it when its pane is hidden. The kit hides that pane unasked when the window narrows, and on widening moves focus from an overlay's field to the dock button.

## What I saw

[Probe](../../probes/working-places-that-move.mjs) on `dev/shell.html`, fields and filler added. Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6. **Observed** in all three unless said.

| Case | Focus | Word, scroll | Next Tab |
| --- | --- | --- | --- |
| Dock button clicked | the dock button (Safari itself may differ) | kept | into the main pane |
| Hidden by script, or a close button inside | `body` | kept | into the main pane |
| Window 1400 to 900, focus in a side pane | `body`, pane closed | kept, back at 1400 | Chromium and Firefox near the old place, WebKit the splitter |
| Same, focus in the main pane | kept | word kept, field still in view | the next control |
| Overlay open, widened to 1400 | jumps from the field to the dock button (Chromium, Firefox) | kept | |
| Overlay becomes sheet, 900 to 380 | kept | kept | |
| Escape in the overlay | dock button (Chromium, Firefox) | kept on reopening | |
| Click outside the overlay | `body`, where the click went | kept | |

- **Control, no shell.** `hidden` on a plain scrolling box also drops the focus to `body` and keeps word and scroll. Resizing a plain page keeps the focus. The drop is the platform's; closing on narrowing is the kit's.
- **A close button in the pane's head scrolls away.** Reaching it means scrolling back to the top.
- **A fault.** Escape with focus inside the overlay throws a page error in Chromium and Firefox: `showPopover` during a hide. **Reasoned:** focus returns to the dock button and the toolbar, on `focusin`, tries to reopen. The pane ends closed.
- **A fault.** `dev/shell.html` names the Styles pane by `styles-title`, which does not exist. That landmark and its splitter have no name.
- **Main field to structure tree:** backwards 5, 6 and 3 presses (WebKit skips buttons), two of them on added controls. Forwards and around: Chromium 12, WebKit 8.
- **Landmarks:** Structure, main, one unnamed complementary. The docks are toolbars.
- **Without a screen reader** there is only Tab: no skip link, no `accesskey`, no F6.
- **Splitter:** the keyboard works from both sides, Enter twice included. Clicks change nothing; dragging does.
- **Smallest is narrow, not gone:** 233 px. Enter after a *drag* to the smallest gives value 50 (377 px), not the earlier 322 px.
- **Wheel over a table** in the main pane: the table scrolls to its end; the next notch after a pause scrolls the pane.
- **Tab to a control below the fold** centres it (but see Firefox below).
- **200%**, stood for by 700 by 400 px (not real zoom): one box scrolls, two with an overlay open. At 320 by 256 the main pane is 108 px wide between the docks.

**Read.** WCAG (level AA) requires that dragging can also be done [by a single pointer without dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), unless essential. A keyboard equivalent does not automatically count. **Reasoned:** the splitter fails it, and no other control in the shell sizes a pane.

In the [APG splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) value 0 is the smallest size, which its example calls completely collapsed; F6 is optional. F6 already means: [Chrome on Windows](https://support.google.com/chrome/answer/157179), address bar, toolbars and dialogs; [Windows apps](https://learn.microsoft.com/en-us/windows/apps/design/input/keyboard-accelerators), next pane; [VS Code](https://code.visualstudio.com/docs/configure/accessibility/accessibility), next part.

**Several documents at once (reasoned).**

| | Address, Back | Unsaved work | Two visible |
| --- | --- | --- | --- |
| Browser tabs or windows | each its own | each guarded and lost alone | by tiling windows |
| Tabs in the main pane | only if the app writes them | all lost with one browser tab | no |
| Two main panes | one for both, unless the app says | same | yes; HTML allows one visible `main`, so one must be another element |

The fact that decides: must the person see both at once. If not, ask whether each needs its own address.

## What surprised me

Scroll survives hiding. Tab often resumes near the lost place although `activeElement` is `body`. Only Escape, not a click outside, returns focus to the dock.

## What I could not settle

- **WebKit and resizing.** Under Playwright a click sometimes left the overlay unopened, the shell sometimes stayed narrow at 1400 px, and after a failed open all five panes came back. Try Safari.
- **Firefox** sometimes moved focus below the fold without scrolling to it. Repeat by hand.
- Real zoom, touch, and what a screen reader says when focus drops.
- F6 on a Mac and in Firefox.
