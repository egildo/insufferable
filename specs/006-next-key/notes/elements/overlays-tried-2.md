# Dialog, tooltip and what is unavailable, tried

**The answer.** The reported cases reproduce, and each change repairs them in three engines with its negative control intact. Two limits matter: the reach plan lets the keyboard fire an unavailable toolbar button that points at a dialog, a menu or a popover, and the dialog's low-window rule stops at 480 px while a long title still fills the window just above it.

Playwright's Chromium 153, Firefox 155, WebKit 26.6. "Before" is the shipped `dist/`; "after" a style element, and modules compiled from a patched copy of `cda1976`.

## What I saw

| Claim | Word |
| --- | --- |
| **Dialog**, 320 by 256: paragraphs seen whole 0, then 6. Six fields by Tab or Shift Tab: all six covered by 34 px, then none. ([probe](../../probes/tried-overlays-dialog.mjs)) | observed |
| Long word at 390 px no longer scrolls sideways; at 1280 by 500 title and actions still stick. | observed |
| The example: opened on Close and Enter did nothing; it opens in the field and Enter saves. | observed |
| The plan's remaining risk holds: 320 by 640, three long labels, one field covered by 26 to 27 px. | observed |
| Neighbour, the drawer: at 320 by 256 and 1000 by 700, no field covered, with the dialog's change alone. Its extra line made no difference. | observed |
| **Tooltip**, Firefox and WebKit: one Escape closed hint and dialog, then only the hint. The pointer can rest on the hint. Chromium still closes both, as the plan says. ([probe](../../probes/tried-overlays-tooltip.mjs)) | observed |
| A tap shows the hint in Firefox, then does not. Forced colours: no edge, then 1 px, in all three. Tab shows it and leaving hides it. | observed |
| A pointer at 25 px a second still loses the hint in the 5 px gap. | observed |
| Neighbour, a menu with hints on its button and an item: unharmed. In Firefox and WebKit one Escape now closes the item's hint and keeps the menu; before it closed both. | observed |
| **Unavailable**: arrows reach it, toggle does not turn, command is heard. Enter, Space and click on the menu item open nothing, keep the menu and the focus, and the app hears a cancelled click. A submit, a `popovertarget` and a custom command are stopped. ([probe](../../probes/tried-overlays-reach.mjs)) | observed |
| Reason's contrast: 2.56 to 5.05 in light, 2.71 to 5.34 in dark. The item's words stay faint. | observed |
| Neighbour, the shell's dock: an unavailable button is reached and opens no pane. | observed |

## What surprised me

**The toolbar does not refuse what goes elsewhere.** An `aria-disabled` button with `commandfor` to a dialog or menu, or with `popovertarget`, is now reached by the arrows, and Enter opens the thing. Down on an unavailable menu button opens its menu. A mouse click already did this; the plan extends it to the keyboard, and "the element refuses" is not true there.

A repair holds in all three engines (observed): the toolbar cancels, in the capture phase, a click on such a button when it points elsewhere (tried as a page script), and the menu's opener key handler ignores an `aria-disabled` opener (one line in the compiled menu). An available button still opens its dialog. The second belongs in the menu, since cancelling Down in the toolbar would stop a vertical toolbar's walk (reasoned).

**30rem is a near miss.** At 320 by 481, with the plan's own sixteen-word title, the header is 278 to 312 px of a 441 px dialog. No paragraph can be seen whole and focused fields are covered by 34 px, in all three engines, before and after. Fields stay partly covered at 520 and 568, a small phone's height. A short title was not swept. No repair tried; a higher line, or a header that never sticks, are candidates.

## What I had to guess

- The code came from the patches, so this does not show the prose alone is enough. It omits the reason's selector, the example's markup, and how the pointer on the hint finds its control.
- `t()` tokens were written as their built custom properties, the drawer's line by hand.

## What I could not settle

- Screen readers, installed browsers, a real finger.
- A browser without `popover="hint"`: all three engines here know it, so the plan's sentence that such a browser reads it as manual is unchecked.
