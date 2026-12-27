# Shell: the narrow window, attacked

## The answer

The smaller answer does not do nearly as well, so the pane with the focus should stay. The proposal as written is wrong by the brief's own test: the splitter, a kit menu or a modal dialog can end on `body`, `autofocus` in the pane can take her letters, and one button can say something untrue. Testing `pane.contains(activeElement)` instead of `:focus-within`, putting the focus back after `showPopover`, and counting the splitter repairs some of it, not the menu or the dialog.

## What I saw

**Observed** with [the probe](../../probes/element-shell.mjs) in Chromium 153.0.8010.12, Firefox 155.0 and Playwright WebKit 26.6, alike unless said. "Mended" is the proposal with those three conditions.

| Case, 1200 to 900 px | Shipped | Proposed | Mended |
| --- | --- | --- | --- |
| Typing in a field, a tree row, a button | `body` | kept, pane over | same |
| On the splitter | `body` | `body` | opens the pane, stands on its button |
| Note has `autofocus`, she types in Name | `body` | **letters go into Note** | stays in Name |
| Kit menu open, Chromium and WebKit | `body`, menu open but unseen | same | menu closed, `body` |
| Kit menu open, Firefox | `body`, menu open but unseen | menu closed, `body` | same |
| Modal dialog open, Chromium and WebKit | dialog unseen, page inert | same | dialog seen, typing lands |
| Modal dialog open, Firefox | dialog unseen, page inert | dialog seen, typing lands | same |

- **The dialog is still wrong when mended.** The first Escape closes the pane, not the dialog, which stays open, unseen, over an inert page. A second Escape closes it.
- **Cause.** Outside Firefox, a focused modal dialog does not give the pane `:focus-within`.
- **Combobox.** The list stays open and Enter still chooses. In Firefox and WebKit the pane covers the list.
- **The smaller answer.** Of "two bruised", "two" is lost, the space presses the button and opens the pane, and "bruised" is lost too, or lands in the `autofocus` field. A second space shuts the pane. `change` fires on the half word. Enter and two Tabs lead back; WebKit puts the caret at the start.
- **As expected:** dock button and document focus, two sides, width nought, and 1200 to 390 and back.
- **A second button outside any toolbar** says `true` after Escape (shipped says `false`). Escape goes to the first button.
- **A pane no button names** is unreachable as shipped. Proposed, it shows, and Escape leaves `body` for good.
- **Before the script.** Shipped loses the letters; the proposal keeps them in either script order. In WebKit `autofocus` waited for the scripts, so the probe focused the field.
- **Tab from the last control** goes to the document's first field, which at 900 px has its middle under the still-open pane, then on to the right dock. Today too, after opening by button.

**Read.** Only `shell.ts` uses `attachInternals` or its states.

**The toolbar's condition**, for its family: *focus arriving on a toolbar button while the platform is hiding that button's popover must not make the toolbar show it.* It fails today at `target.showPopover` in `#show` (`toolbar.ts` line 140), reached from `#onFocusin`: `InvalidStateError` on Escape in all three engines.

**Page faults, confirmed by reading.** In `dev/shell.html` nothing has `id="styles-title"`. In `dev/studio.html`, Close Styles has no `commandfor` or `aria-controls`. `shell.md` omits the toolbar's script, the pane's `id` and the hidden required field.

## What surprised me

- **A fault in the shipped kit:** with the shell's script before the toolbar's, narrowing then widening opens a pane the page had closed, because the shell reads `hidden` before the toolbar has written it.

## What I could not settle

- **The menu.** Showing the pane closes it, as showing any automatic popover does. Sending the focus to the pane's button when it cannot go back would avoid `body` (**reasoned**, not run).
- **The dialog.** The least answer may be a line for page writers, to keep dialogs outside side panes, or the shell leaving such a pane alone (**reasoned**, neither run).
- **The splitter.** It may be better only to stand on the button, without opening (**reasoned**).
- **The second button.** Writing `true` only on toolbar buttons should repair it (**reasoned**).
- **The combobox.** Showing its list again should lift it (**reasoned**).
- Installed browsers, screen readers, touch: not tried.
