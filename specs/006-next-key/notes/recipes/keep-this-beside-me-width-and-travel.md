# Keep this beside me: width without a drag, and going from pane to pane

Probes: [width](../../probes/recipe-keep-this-beside-me-width.mjs), [travel](../../probes/recipe-keep-this-beside-me-travel.mjs). Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6 under Playwright; taps emulated.

## The answer

"A little wider" needs two buttons that move the splitter's `value` and send `input` and `change`; the kit has the parts, not the path. "To the structure" is already short. A skip link saves one press and, written plain, damages both tools that keep state in the address.

## What I saw

**Read.**

- [2.5.7](https://www.w3.org/TR/WCAG22/#dragging-movements) (must, AA) asks for a single pointer without dragging. A [keyboard equivalent does not count](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) unless it can also be tapped. Neither the text, [G219](https://www.w3.org/WAI/WCAG22/Techniques/general/G219) nor [F108](https://www.w3.org/WAI/WCAG22/Techniques/failures/F108) asks for every value. **Reasoned:** useful steps reaching both ends are enough; three named widths are arguable.
- CSS [`resize`](https://www.w3.org/TR/css-ui-4/#resize) is drawn by the browser. **Reasoned:** unstyled, it falls under the exception, as scrolling by `overflow` does. It is still a drag, which does not help this person.
- [2.5.8](https://www.w3.org/TR/WCAG22/#target-size-minimum) (must, AA): 24 by 24, or enough space, or an equivalent control. The splitter is 13 wide with no target inside its 24 px circle (**observed**), so spacing excuses it.
- [2.4.1](https://www.w3.org/TR/WCAG22/#bypass-blocks) concerns blocks repeated across pages; landmarks are one [sufficient technique](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html). **Reasoned:** a skip link here is advice. The APG [splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/) marks F6 optional.

**Width, observed in all three.**

| | Two buttons | Range | Three radios |
| --- | --- | --- | --- |
| Heard by an app | only if the glue sends the events | same | same |
| Step | fixed, 20 (58 px) | anywhere, needs aim | Usual to Wide is 199 px |
| After the splitter moves | nothing to go stale | shows the old value | old radio stays checked |

- Setting `.value` sends nothing. A click or tap on the splitter moves nothing (control) but sends `change`.
- **The range inside its pane chases itself.** Its track grows with the pane: the same point gave 76, then 52, in Chromium and WebKit. A fixed 8rem track is stable. It is 16 px high.
- **A button's place matters.** At the start of the left pane it stays put. At the end of the head, or at the start of the far pane, it moves 57 px after each press. In the far pane align the row to the end.
- **Never `disabled` at the limits:** focus falls to `body`. Left enabled, a press changes and sends nothing.
- Two panes give two "Wider". `aria-label="Wider: Structure"` separates them.
- The row scrolls away with the pane.
- Wider still widens in `dir="rtl"` and on the far side.
- **Overlay:** the splitter is hidden; presses change the value unseen, and widening the window then jumps the pane. `insufferable-shell:state(narrow)` can hide the row.

**Travel, observed.**

| Styles pane named by | Landmark | Splitter |
| --- | --- | --- |
| as shipped | none | none |
| `aria-label` on the pane | Styles | **none** |
| `id` moved to the tabs strip | Styles | Styles |
| new visible heading | Styles | Styles |

- From the top to the document's first control: 4 presses without a link (Firefox 5), 3 with one. Back to the structure: Shift+Tab twice. From the 20th link in the document: 22.
- All three engines land correctly. WebKit needs `tabindex="-1"` on `main` to focus it and ring it. A scrolled pane stays scrolled until the next Tab.
- At 900 px the overlay stays open; a right-hand one covers the focused control. Escape reveals it, which 2.4.11 allows (**reasoned**).
- **Address.** [tabularius' `parseRoute`](../../probes/recipe-keep-this-beside-me-travel.mjs) reads `#main` as the root: the selection is lost. practical-pig's screen stays, but a reload before its next write loses the view (copied pattern). A click handler doing `preventDefault()` and `main.focus()` keeps both, and without script the link still works. Telling the router to ignore `#main` leaves a reload with nothing drawn.
- **Fit.** With `dev/shell.html`'s flex column a visible link costs 24 px of height. With `block-size: 100dvh`, as both tools write it, the foot leaves the window by 24 px. Clipped until focused: no cost, about two CSS rules, and it covers the corner while focused.

## What surprised me

The slider loses to the buttons. The skip link does break both tools. F6 is not needed; it would only help a return from deep in a document.

## What I could not settle

- **Unknown:** whether iOS Safari moves a range on a tap of its track; an iPhone would settle it.
- **Unknown:** screen reader speech, real fingers, head pointers, `resize` under touch.
- **Reasoned only:** practical-pig's open panes hold more Tab stops, so a link may save more there. Count on the tool.
- WebKit under Playwright did not always open an overlay after resizing.
- Escape in an overlay still throws `showPopover` (Chromium, Firefox).
