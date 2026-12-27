# Keep this beside me, then put it away: what closing keeps

## The answer

Hiding a pane keeps what was typed and owes no question, but its fields still act in their form: an empty required one silently stops Submit, and a filled one is sent. Removing or replacing loses the words unless something else holds them. That fact separates the cases: does anything still hold what was typed, where the person can get back to it.

## What I saw

Probes: [keeps](../../probes/recipe-keep-this-beside-me-closing-keeps.mjs), [form and leaving](../../probes/recipe-keep-this-beside-me-closing-form.mjs), [follow-up](../../probes/recipe-keep-this-beside-me-closing-followup.mjs). Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6.

| Way | Words | Caret, scroll | Form | What the person is owed |
| --- | --- | --- | --- | --- |
| Hide (`hidden`, closed popover or dialog) | kept: observed | both kept: observed. Undo lost in Firefox: observed (`hidden`, popover, dialog) | still validated and sent: observed | nothing at closing: reasoned. At Submit, to see the field: reasoned |
| Remove, make again from markup | lost, ticks too: observed | both lost: observed | neither validated nor sent: observed | a question first, if something is typed and not stored: reasoned |
| Replace with the next record (`innerHTML`) | lost, also on coming back: observed | scroll lost: observed; caret lost: reasoned | only the new fields count: reasoned | a question, unless the words are kept per record: reasoned |
| Close the browser tab | lost: reasoned | lost: reasoned | not submitted: reasoned | only the browser's own prompt: read |

The same element put back keeps words and caret, loses scroll, and loses undo in Chromium and Firefox: observed.

**Three remedies for replacing**, observed in all three:

| Remedy | Script in the probe | Leaves undone |
| --- | --- | --- |
| One panel for each record touched | about 8 lines | ids repeat unless renamed; panels pile up; a kept panel goes stale; nothing survives reload |
| Write the words back | about 8 lines | covers only the `input` and `textarea` it lists (not `select` or radio groups); caret, scroll, open `details`, undo lost; an old draft can override a newer value |
| Refuse while something is pending | about 4 lines | the person cannot move on; needs a way to say so and a way to discard |

**A pane inside a form.**

- Required and empty under `hidden`, closed `details` or closed popover: not sent, only a console line "not focusable": observed. The open control shows Chromium's bubble.
- One capture-phase `invalid` listener that opens the wrapper works for all three: focus lands on the field, and Chromium shows the bubble. For `details`, WebKit also needs layout forced (`getBoundingClientRect()`), or the first press does nothing: observed.
- The standard builds the [entry list](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-form-data-set) with no test for being rendered: read. When [validating](https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#interactively-validate-the-constraints), the browser must report at least one problem, and may focus the field: read.

**Leaving.**

- Reload with a word in the pane: Firefox restores it; Chromium and WebKit do not. Away and Back: all three restore it. Hiding made no difference (observed, static markup).
- `beforeunload` asked on tab close only after a click, in all three: observed. The [standard](https://html.spec.whatwg.org/multipage/browsing-the-web.html#steps-to-fire-beforeunload) requires sticky activation (the person has interacted once) and fixes the message: read.

**The author's tools.**

- **tabularius loses no typed value.** Closing sets `aria-expanded` (`src/inspect/app.js` 1574). Redrawing replaces a side pane's body (1556 to 1560, 120, 1906), which holds no text field; the find field (`page.html` 25) is outside it. Folds the person opened would close (reasoned). Read.
- **practical-pig keeps drafts across picks.** `app/pick.html` 1950 stores each keystroke; 1847 and 1860 write it back on redraw. Decisions likewise (1602, 1570). Reload or closing the tab loses them: there is no `beforeunload`. Read, not run.
- **BelType** removes the pane. `pending` is typed text the document lacks: a block that does not parse (`source-pane/element.js` 60), or an edited value (`components/store-inspector.js` 87). `settle` writes values, `idle` waits for the writes. The source pane has no `settle`, so it goes straight to `confirm`. Read.

## What surprised me

- Against "hidden keeps everything": Firefox drops undo when the field stops being drawn; blur alone does not (observed).
- Neither tool loses a value on picking another record.

## What I could not settle

- Whether Firefox or WebKit paint the message: only focus was observable. Try by hand.
- A phone that discards a background tab: whether any event runs, and what returns. Try a real iPhone and Android.
- Restoring of fields that a script builds, and of `contenteditable`.
- `inert` panes and form-associated custom elements were not run.
