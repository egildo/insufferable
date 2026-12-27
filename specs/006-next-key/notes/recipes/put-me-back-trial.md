# Put me back where I was, tried

## The answer

With little script every act ends on a sensible place in all three engines. It fails in what is seen and reached: after a click there is mostly no ring, the platform's return does not scroll, and a kit toolbar with everything unavailable has no Tab stop.

## What I saw

**Observed** with [the probe](../../probes/recipe-put-me-back-trial.mjs) on [the specimen](../../recipes/put-me-back.html): Playwright Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6, "Nothing written" is the control.

| Case | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| Question from a row, Escape or Cancel, nothing written | opener | opener | opener by key, body after click |
| Confirmed, nothing written | body | body | body |
| From a menu as shipped, nothing written | body | body | body |
| Row or chip removed, place written | next, else previous, else heading or field | same | same |
| Middle row removed, nothing written, Tab | next row's Delete | same | by key the same; after click nothing visible |
| Redraw: by record / by place / nothing | that record / another / body | same | same |
| Record gone | the row now in its place | same | same |
| Undo runs out: `aria-disabled` / `disabled` | stays / body | same | same |
| Two plain buttons, the same | stays / body | same | same |
| Then Tab: toolbar as shipped / Tab stop altered | Redo / leaves | same | same |
| Dialog or menu inside a dialog, one Escape | one layer, back to its button | same | by click, back to the dialog itself |
| Ring after click on the place the app chose | none, but the field | same | same, except candidate (b) |
| Returned place scrolled away | stays out of view | same | same, unless the app moves the focus |
| Next row scrolled away | scrolls into view | same | same |

- After a confirmed Delete, a later Escape leaves `returnValue` as `delete` in Firefox and WebKit; Chromium empties it. An app must empty it before asking, or it deletes on Escape. The specimen does.
- With Undo and Redo both `aria-disabled`, as at load, neither has `tabindex="0"`.
- In a `grid` table the app wins: the record focused at once or a task later keeps the focus and the Tab stop. Nothing written, the grid takes the old place.
- Without JavaScript the question, Cancel and the menu work; the rest is dead, and Add reloads.

## The two candidates

Both need a `command` listener and a line turning a menu item into its opener.

| | (a) focus the remembered button on `close` | (b) focus it before the dialog opens |
| --- | --- | --- |
| Lines | 1 | 1, plus 1 to close a menu |
| Row button | returns in all | returns in all |
| Menu as shipped | returns in all | `event.source.focus()` alone: body in all |
| Listener hides the menu, focuses the source | not needed | returns by key; body after click in WebKit |
| Listener hides the menu, focuses its opener | not needed | returns in all |
| Menu closes before its item acts | not needed | returns by key; body after click in WebKit |
| Script opens it from a key | platform returns | platform returns |
| Script opens it from a click | 1 line, else body in WebKit | `this.focus()` before `showModal()` |
| Ring after a click in WebKit | none | drawn |

(b) works: the dialog remembers a scripted focus.

**View.** Use (a). It does not care how the menu closes and draws no ring for a pointer. (b) would win if the app had dialogs whose `close` it never hears.

**Least script.** `nextPlace` in the specimen, two lines, is the only statement of the order, asked before the removal. The redraw by record takes about five. Undo needs none for focus: `aria-disabled` and a handler that returns.

## What surprised me

- Nothing written is better on Tab than on screen: Chromium and Firefox carry on from the removed row. The last row and a redraw do worse.
- WebKit after a click is the worst: Tab starts from the closed dialog's button, past the content (the cause is **reasoned**).
- A toolbar with everything unavailable cannot be reached. The fault is in `toolbar.ts`.

## What I could not settle

- What a screen reader says when the focus falls to the body or moves: VoiceOver, NVDA.
- Installed Safari's click and ring, and touch.
- Whether a pointer user wants a ring: a ruling, or a test.
