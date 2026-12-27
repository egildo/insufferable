# Stop and ask

## The answer

Stop the person only for an action that is uncommon and cannot be undone; otherwise do it and offer undo. A native modal `dialog` asks, and returns them, when its trigger opens it directly and is still there. It does not return them when the trigger has gone, when a menu or popover item opened it, or in WebKit after a pointer click, and it cannot hold typed words against repeated Escape.

## What I saw

**Observed** with [the probe](../../probes/telling-stop-and-ask.mjs): Playwright Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6, real key presses. WebKit uses Option+Tab. Asking, lost triggers and layers came out the same without the stylesheet.

| Case | Chromium | Firefox | WebKit |
|---|---|---|---|
| Opened, nothing said | Cancel (first button) | same | same |
| Escape or Cancel, trigger in place (the other way) | trigger | trigger | trigger |
| Opened by pointer, Escape | trigger | trigger | body |
| Row removed on or after `close`; then Tab | body; next row | body; next row | body; top of list |
| Row removed before close; then Tab | body; top of list | same | body; body |
| List replaced by new nodes; then Tab | body; top of list | same | same |
| Popover removes its trigger's row; then Tab | body; page's first button | same | body; body |
| Menu or popover item opens dialog, trigger kept, closed | body | body | body |
| Same, app calls `opener.focus()` on `close` or before showing | opener | opener | opener |

- **Observed.** A second or held Enter opens the dialog and presses Cancel. `autofocus` moves the focus to Delete.
- **Observed.** Escape closes a popover, menu or second dialog before the dialog beneath, and focus returns into that one.
- **Observed.** Removing the lower of two sibling dialogs leaves the upper, modal. With the upper nested inside, both go.
- **Observed.** When the app cancels `cancel`, two Escapes are held; the third closes, its event not cancelable. Typing or clicking between presses did not reset this. `request-close` was held three times running. `close` and a `form method="dialog"` button never ask. `closedby="none"` held three.
- **Read.** The standard deliberately limits how often a page may refuse a [close request](https://html.spec.whatwg.org/multipage/interaction.html#close-requests-and-close-watchers).
- **Observed.** After Escape, reopening shows the typed words still there.
- **Observed.** In the kit's example the field is outside the form, so Enter does nothing. Inside a form with Cancel first, Enter cancels.

Three steps:

| | One long page | Three pages | One dialog, body swaps |
|---|---|---|---|
| Back | value kept on return | value kept | leaves the page; no step back |
| Error in step one | all in view | server must carry every value; the probe's link did | kept if fieldsets are hidden, lost if rewritten |
| Reload | lost; Firefox keeps | carried values stay; typed ones only in Firefox | same as long page |
| Enter in first field | submits everything, unfinished | goes to step two | presses the first submit button, here Save, and closes |

- **Observed.** Next keeps the focus. Swapping away a focused field leaves it on body; Tab then lands in the new step. The accessibility tree shows the new group name, with no live region.

Prior art:

- **Read.** [WCAG error prevention](https://www.w3.org/TR/WCAG22/#error-prevention-legal-financial-data) accepts reversible, checked or confirmed. [Redundant entry](https://www.w3.org/TR/WCAG22/#redundant-entry) asks that earlier answers in one process be filled in or offered.
- **Read.** The APG advises focus on the [least destructive action](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) for irreversible steps, and a logical place when the invoker is gone.
- **Read.** [Apple, Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts): no alert for common undoable actions; alert for uncommon irreversible ones. [NN/g](https://www.nngroup.com/articles/confirmation-dialog/): routine confirmations stop being read. [Raskin](https://alistapart.com/article/neveruseawarning): habit defeats warnings, so offer undo. None of these three passages cites a study.

## What surprised me

The trigger can be on screen and the focus still lost: the dialog remembers the menu item, hidden by then. After a removed row, Chromium and Firefox still Tab to the next one, though focus reads as body.

Faults in a file I do not own: `dialog.md` omits the limit on cancelling, and its Focus section fails from a menu.

## What I could not settle

- What a screen reader says at the lost focus or the changed step. VoiceOver and NVDA would settle it.
- Installed Safari, and the Android back gesture against the Escape limit.
- Controlled evidence that undo beats confirmation. A literature search would settle it.
