# Status

## The answer

No: the document's spelling, `<small class="status ok">Synced</small> Synced`, gives the word twice to a listener and in copied text, and the doubling buys nothing. An empty mark beside the word gives it once, at the same size and place. Under forced colours and on paper the picture says less than the word; drawing filled marks by their border alone restores most of it.

Probes: [the word](../../probes/element-status-word.mjs), [the shape](../../probes/element-status-shape.mjs). Engines: Playwright Chromium 153, Firefox 155, WebKit 26.6.

## What I saw

**The word, counted** (observed; engines agree).

| Spelling | Tree | `innerText` and selection | Chromium PDF | Without the stylesheet (all four) |
| --- | --- | --- | --- | --- |
| filled mark, word beside (the document's) | 2 | 2 | 1 | 2 |
| empty mark, word beside | 1 | 1 | 1 | 1 |
| filled mark `aria-hidden`, word beside | 1 | 2 | 1 | 2 |
| mark alone, word inside | 1 | 1 | 0 | 1 |

Only Chromium's tree is the browser's own. The empty mark matches the filled one in size and place; its copy starts with a space.

**How it is used** (read; counted per place in the source).

| Where | Alone | Same word beside | Different sentence | In a button or `summary` |
| --- | --- | --- | --- | --- |
| `dev/`, 64 marks | 31 | 8 | 22 | 3, all dock buttons |
| practical-pig, `pick.html` | 1 (dock) | 4, the word in a tag | 1 | 2 buttons; summaries in 4 places |
| tabularius, `src/inspect` | the row dot, and one in a button | none with a filled mark | 0 | `#status-btn`, `#log-sum` |

- Practical-pig's mark-and-tag pairs: decision and specification summaries, the checked element's button, `unsaved()`.
- Tabularius's `standing()`, presence line and log summary write the mark empty and `aria-hidden`, with the word beside. The document does not say to.
- Most lone marks in the kit's pages are specimens. The tables in `shell.html` and `studio.html` are not: "Synced" and "Not used" are only inside the mark. The advice is conditional, so its letter holds.

**Shape without colour** (observed). "Lost" means the two pictures are the same.

| Condition | Today | `print-color-adjust: exact` | Border candidate |
| --- | --- | --- | --- |
| light and dark | all told apart | same as today | differs from today only in `warn`: 24 pixels (WebKit 12) |
| forced colours, Chromium and Firefox | none, `ok`, `off`, `new` are one ring; `warn` is a broken triangle | no change | none, `ok`, `new` are one disc; `off` a ring; `warn` whole |
| Chromium PDF, no backgrounds | six outlines; none, `ok`, `off`, `new` differ by colour only | all kept | all kept, as with `exact` |

The candidate gets back `ok`/`off`, `off`/`new` and none/`off`, and moves or resizes none of the 34 marks of `status.html`.

It would touch (reasoned) the filled kinds' width in `status.tokens.json` (4 px; the border scale stops at 2) and the drawing's inside stroke. `off` keeps 2 px. `dock` in `shell.css` needs nothing.

**The neighbours** (observed).

- Forced colours: the callout's three kinds are one picture, and so are the toast's.
- Paper: the bars stay, in three colours and one shape. With backgrounds on, the toast's grounds add some lightness difference; warning and danger are still one shape.
- A mark before a callout's words tells all three apart in forced colours and on paper, today's marks included. The line keeps its height and the kit needs nothing new. A filled mark reads "Warning Warning: the file changed."; an empty one says it once.

## What surprised me

- The unkinded grey dot, `ok` and `new` are one shape even in ordinary colours. "Each status has its own shape" is not true of them.
- Phase 1's "`ok`, `off` and `new`" leaves out the grey dot.
- The PDF drops the clipped word, so the doubling never shows on paper.
- The border candidate printed no worse than the ground it replaces.

Proposed sentence: "A page that wants the word seen writes it beside, and leaves the mark empty." `status.html` and `index.html` would follow; a mark without a word beside keeps it inside. The shape is a separate choice: rely on the word, or take the border and tell `off` without it.

## What I could not settle

- Emulated forced colours are not a Windows theme; WebKit's is left out.
- Only Chromium prints here. No grey printer was used: "one shape" compares ink against no ink.
- No screen reader was heard.
- The candidate's edges were compared at double size only.
