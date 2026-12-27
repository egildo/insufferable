# Take it away, and let me have it back: the specimen

## The answer

Put the focus on the removed line. A held Enter or Space then removes one batch, "Put it back" is one Tab away, and no engine lost the person. Going to the next batch while ignoring the repeated key did as well, at the price of more script. The same choice for **Take theirs**, focus on the field, is unsafe when the field is in a form: each repeat sends it.

Specimen: [`let-me-have-it-back.html`](../../recipes/let-me-have-it-back.html). Probes: [page](../../probes/recipe-let-me-have-it-back-page.mjs), [held key](../../probes/recipe-let-me-have-it-back-held.mjs).

## What I saw

**Observed** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 (Option+Tab), alike unless said. A held key is repeated `keydown`, with `event.repeat` checked true.

A held Enter on the first batch of five, on pages of the probe's own. Each cell is removed / put back.

| Focus goes to | 1 repeat | 2 repeats | 5 repeats | End state turns on the count |
| --- | --- | --- | --- | --- |
| the line | 1 / 0 | 1 / 0 | 1 / 0 | no |
| the line's "Put it back" | 1 / 1 | 2 / 1 | 3 / 3 | yes, odd or even |
| the next batch's button | 2 / 0 | 3 / 0 | 5 / 0 | yes, all five go |
| the same button, new words | 1 / 1 | 2 / 1 | 3 / 3 | yes, odd or even |
| next batch, repeat ignored | 1 / 0 | 1 / 0 | 1 / 0 | no |

- A held Space acted once everywhere it was tried.
- Removal by Enter, Space or pointer: focus on the line, status "Taken off: Quince jelly, 8 jars.", one Tab to "Put it back".
- The line's ring is the engine's outline, not the kit's.
- A held Enter on "Put it back" acts once too, since focus returns to the line. Putting back out of order, before and after a reload, is correct.
- **Take theirs**, then focus on the field: taken once, "You had typed 600 g" offered. With no form, repeats do nothing. In a form with a submit button, 1, 2 and 5 repeats sent it 1, 2 and 5 times. **Put mine back** works and returns to the field.
- The notebook: focus on Cancel. A second Enter or Escape keeps the notebook and returns to the opener, except in WebKit after a pointer click (body).
- A held Enter from the opener never deleted. It opens and cancels in turn, so after 2 repeats the dialog is left open. Control: with `autofocus` on Delete, one repeat deletes.
- After deleting, focus is on the heading that says it is gone.
- The note: Escape and Close keep the words, the opener says a draft is waiting, and both survive a reload.
- All four parts work with the stylesheet blocked. Nothing scrolls sideways at 320 pixels.
- Tree: the removed item becomes its sentence and "Put it back: Quince jelly, 8 jars".

Scripts off:

- **Dead:** taking off, putting back, Take theirs, Keep mine, Empty the draft, and the delete itself. Delete closes the dialog, nothing is deleted and nothing says so.
- **Alive:** both dialogs open and close. A draft lasts until reload (longer in Firefox).
- **With a server** (the probe's): `form method="post"` removes and deletes, and `formmethod="dialog"` on Cancel posts nothing. After the redirect focus is on body; `autofocus` on the line puts it there.

## What surprised me

- **Reasoned:** with lines that stay, even the cascade is visible and repairable, one press each, so the brief's question alone does not rule it out. The line wins by not doing the harm.
- After Take theirs, a field in a form needs ignored repeats or another home for the focus.
- **Reasoned:** the line's price is two Tabs to the next batch's button, paid at every removal.
- "Empty the draft" is a removal with no way back.

## What I could not settle

- A real finger: repeat delay and rate, and whether a system setting or assistive technology changes them. A physical keyboard would settle it.
- What a screen reader says at the focused line, whether it repeats the status, and whether "Put mine back" is found. VoiceOver and NVDA.
- Installed Safari, and touch.
