# Tell me what happened: the specimen

[The page](../../recipes/tell-me-what-happened.html), [the main probe](../../probes/recipe-tell-me-what-happened-specimen.mjs), [the log probe](../../probes/recipe-tell-me-what-happened-specimen-log.mjs). Chromium 153, Firefox 155, WebKit 26.6.

> The lead changed the page after this note. The echo of a save is now a line beside its button, and only a removal and a restoration use the toast. The print sentence names the failed label as soon as it fails. The probe follows the page.

## The answer

Yes, with native HTML, the kit's stylesheet, no module and about a hundred lines of script. Three hypotheses bent: the print log must be silent, an untouched price is not announced, and focus cannot stay on a button that goes away.

## What I saw

Regions counts changes in the document, not speech.

| Event | Home, as it worked | Regions | Focus after |
| --- | --- | --- | --- |
| Saved | list, history, toast in `.toasts[role=status]` | 1 | stays |
| Removed | Removed batches with Restore, history, toast saying so | 1 | next batch's Remove |
| Restored | list, history, toast | 1 | restored batch's Remove |
| Refused, and again | `<div role="alert" class="danger">`, its `<p>` replaced, its button kept | 1 | stays |
| Try again succeeds | callout removed, then as Saved | 1 | Save the batch |
| Price, untouched | the value, a history line | **0** | stays |
| Price, being typed | `<div role="alert" class="warn">` in the row, two buttons naming both values | 1 | stays |
| Take theirs, Keep mine | history line holding the other value | 0 | the price field |
| Recount, dialog open, same batch | `role="note"` inside the dialog's `role="status"` | 1 | stays; Seen goes to Jars |
| Recount of another batch | history | 0 | stays |
| Each of 12 labels | `<p role="status">` | 1 | stays |

- **observed** Controls: the history given `role="log"` makes a save change two. The print log left live makes a label change two.
- **observed** "Being typed" means the field has the focus or differs from its `defaultValue`.
- **observed** After 30 s the toasts have gone and their facts still read; callouts and sentence remain. Control: a fact only a toast held is gone.
- **observed** Two quick saves: two toasts in one region, atomic by its role. Two refusals: one callout, two history lines. Nothing is pushed out.
- **observed** Under a modal dialog, the message inside takes click and focus. The same button in the outer region takes neither.
- **observed** Scripts off: batches and history read and nothing claims a save. Print and Remove are dead; Save only reloads.
- **observed** Paper: the callout prints with its dead Try again. With the kit alone **a toast prints**; the page adds `display: none` for print and unclips the log.
- **observed** At 320 by 256 every message reads whole. Three toasts cover 61% of the window; six push the oldest off the top.

**The live log.** `<div role="log" aria-live="off" aria-label="Print run" tabindex="0"><ol class="log">`, following only if it was at the end before the line arrived.

- **observed** At 2 px the place held and following resumed with single lines, tall lines and growing words, at scale 1 and 1.5, 20 and 100 px up.
- **observed** With 32 px, a reader 20 px up is pulled down, by 48 to 107 px. At 100 px up it holds.
- **observed** WebKit reaches the box by keyboard only with `tabindex="0"`; Chromium and Firefox also without. PageUp scrolls it.
- **observed** Chromium's tree: log, list and items, named. Control: `role="log"` on the `ol` loses the list.

## What surprised me

- **observed** A status sentence beside a live log changes two regions per label. With `aria-live="off"`, `role="log"` only names the box.
- **reasoned** The toast is not nothing: unseen, it is the only announcement of a save.
- **reasoned** An untouched price changes silently, against "each is announced once".
- **reasoned** A print run that ends under a modal dialog updates an inert sentence, and nothing repeats it.

## What I could not settle

- What screen readers say for two toasts, an inserted alert, or a repeated sentence. Run NVDA, JAWS, VoiceOver.
- Installed Safari, real zoom, touch.
- This buttonless toast does not pause under the pointer.
