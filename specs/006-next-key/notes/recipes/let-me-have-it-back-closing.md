# Closing on typed words

## The answer

A draft is words only this page holds, and closing the dialog does not lose them; a notebook is kept elsewhere, perhaps for others. A page can always refuse `request-close` and a click outside, can refuse Escape within a budget (`closedby="none"` ignores it), and cannot refuse `close`, a submit, Back, reload or a link; the last three get only the browser's `beforeunload` question.

## What I saw

**Observed**, Playwright Chromium 153, Firefox 155, WebKit 26.6. Probes: [escape](../../probes/recipe-let-me-have-it-back-escape.mjs), [closing](../../probes/recipe-let-me-have-it-back-closing.mjs), [compose](../../probes/recipe-let-me-have-it-back-compose.mjs).

| Way out | `cancel` | Refused | Words after |
|---|---|---|---|
| Escape | yes | within the budget below | kept |
| Click outside, `closedby="any"` | yes | every time tried | kept |
| `command="request-close"` | yes | four of four | kept |
| `command="close"` (the kit's header button) | no | asks nobody | kept |
| Submit in `form method="dialog"`, Enter in its field, `close()` | no | no | kept |
| Back, or a link then Back | no | `beforeunload` question | restored by the engine |
| Reload | no | `beforeunload` question | lost; Firefox restores |

`closedby="none"` sent nothing for three Escapes and a click. A Back within one document left the dialog open.

**The third Escape.** "Held" counts refused Escapes.

| Between Escapes | Held |
|---|---|
| nothing, or six seconds | 1 |
| a letter, or a click on a button inside | 2 |
| a popover opened and closed | 3; Firefox 4 of 4; WebKit 2 |
| five earlier openings closed by button, then letters | 7 of 7; WebKit 2 |
| `cancel` opens a question, answered with Enter | 7 of 7 |
| the same, question answered with Escape | 1 |

**Read**, [close watchers](https://html.spec.whatwg.org/multipage/interaction.html#close-watcher-infrastructure): refusing needs two things. A key or click since the last refusal, and a spare unit in an allowance. Each handled close request spends one unit. A unit returns only with the first interaction after something new that closes on Escape opens. So "fresh interaction" is half the rule, and the engines follow the standard.

**The composition** (`closedby="none"`, Close sends `request-close`, `cancel` opens the question, Keep writing first): Close, Keep writing returns focus to Close; Discard returns it to the opener. Escape in the question keeps writing; a held Enter never discards. Two lines of script.

**A dead Escape** can be revived: a `keydown` listener calls `preventDefault()` and `requestClose()`. Without `preventDefault()` the same press closes the question again. Unguarded, it also asks when Escape was meant for an open popover or `select`. Returning early on `:popover-open, select:open` cured both.

**The lesser answer**: no question, 0 lines. A copy at each `input`, put back on load, 2 lines (a third to remove it on save).

| Copy | Still loses words on |
|---|---|
| none | reload (not Firefox), a new tab |
| `sessionStorage` | a new tab |
| `localStorage` | none tried |

`form.reset()` on `close` empties the words. With a copy, the reload brings them back, because reset sends no `input`.

**`beforeunload`**: the event fired and no question showed without an interaction; after typing it showed on tab close, reload, link, script navigation and Back. **Read**: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event) calls it unreliable on phones; its [data](https://github.com/mdn/browser-compat-data/blob/main/api/Window.json) says Safari on iOS has none.

**Read**, first versions ([dialog](https://github.com/mdn/browser-compat-data/blob/main/api/HTMLDialogElement.json), [button](https://github.com/mdn/browser-compat-data/blob/main/html/elements/button.json)); phones mirror desktop: `closedby` Chrome 134, Firefox 141, Safari 27.3 (14 December 2026); `requestClose()` 134, 139, 18.4; `request-close` 139, 144, 26.2.

## The near miss

**Reasoned.** No question for a draft if the person's browser keeps it until saved or discarded. None for a deletion if the server keeps the notebook, contents and sharing, for a stated time, for whoever may restore it, and tells the others. The doubtful step: that keeping is allowed and harmless.

- A draft where asking is right: a secret, or a shared computer, where a stored copy is the harm. A chosen file survives closing but script cannot put it back after reload.
- A deletion where asking is wrong: an empty notebook just made. Where asking stays right despite a bin: others are typing in it now, or erasure was requested and nothing may be kept.

## What surprised me

- A third Escape can be held after real interaction.
- Safari 26.2 to 27.2 has `request-close` and no `closedby`. There the `cancel` listener still asks, but six bare Escapes closed both dialogs, words still in the field.
- Playwright's `evaluate`, `isVisible` and `boundingBox` count as interaction. The map's "two Escapes are held" rests on that; its note and probe need correcting.
- Not covered by the composition: Back, reload, links, tab close. **Reasoned**: on Android, Back skips a `closedby="none"` dialog and leaves the page.

**Faults**: `dialog.md` omits `closedby`, and says `cancel` may be cancelled without saying a second Escape may not. The alert on `dialog.html` says closing loses the recipe, which is not so of a dialog's fields.

## What I could not settle

Installed Safari, the Android back gesture, a real `select` popup, and whether a reopened closed tab restores `sessionStorage`. Devices would settle them.
