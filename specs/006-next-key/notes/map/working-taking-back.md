# Taking back

## The answer

Native undo carries a person through their own typing and the browser's editing commands. The app must own the history from the first script write (`.value`, `setRangeText()`: a reset, **Take theirs**, an accepted suggestion) or change to the text's elements. A toolbar press mostly keeps the selection and loses the focus.

## What I saw

*observed*: [`working-taking-back.mjs`](../../probes/working-taking-back.mjs), Playwright Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6. Undo is Meta+Z and redo Meta+Shift+Z in all three; Control+Z does nothing on an untouched field (the control).

**After a script wrote**

| Then undo | Chromium | Firefox | WebKit |
| --- | --- | --- | --- |
| `.value` or `setRangeText()` | value stays, caret jumps to the start; redo makes `THEIRSquincequince` | nothing happens, no event | as Chromium |
| `execCommand('insertText')` | the person's word returns | returns | field empties, their word skipped |
| accepted in `insufferable-combobox` | `Quince` stays; redo corrupts it | nothing | as Chromium |

- Two fields: Chromium undoes B, then moves focus to A and undoes there. Firefox keeps to the focused field. WebKit often took both fields' words in one press.
- Ticking a checkbox is not undone. In Chromium and WebKit, Meta+Z then removes the words typed earlier in another field.
- `beforeinput` with `historyUndo` is cancelable and cancelling works. With nothing left to undo, no event fires at all.
- `execCommand('bold')` undoes cleanly. Wrapping the words in `<b>` by script does not undo, and the words typed before it can no longer be undone either.

**Bold and the chosen words**

| | Chromium, Firefox | WebKit |
| --- | --- | --- |
| Click Bold, `contenteditable` | selection kept and drawn; focus on the button; typing does nothing | kept; focus on the button; typing **replaces** the words |
| Shift+Tab to Bold, Space | as above | selection lost |
| `textarea` | offsets kept; focus on the button; drawn in Chromium, not in Firefox | offsets kept; not drawn |
| App calls `focus()` afterwards | words chosen again | yes, except the Shift+Tab `contenteditable` case |
| Button cancels `mousedown` | focus and words stay, typing continues | same |

- The control, a click on other text, loses the selection.
- With a `<select>` in the toolbar there are two Tab stops (Bold, then the select). Right from Bold skips to Italic. Arrows on the select stay with it: they change it or open it.

**Someone else's value**

- The notice arriving on a timer disturbs nothing.
- **Take theirs** by keyboard leaves focus on `body` in all three. With `.value`, undo never brings back the person's `1405,0`.
- When the app instead focuses the field, selects and uses `insertText`, Chromium and Firefox return `1405,0` on one undo. WebKit jumps to the original `130,72`.

**An answer, or none** (accessibility snapshot, not a screen reader)

No two rows read identically; none says "inherited". An undeclared row showing `11` and a declared one holding the inherited `11` differ only by the mark. A `placeholder` shows an inherited value only while empty; an `output` can state the effective value; words beside the name can say where it comes from.

## Read

- `ins` and `del` map to the insertion and deletion roles ([HTML-AAM](https://w3c.github.io/html-aam/)). One tester reports JAWS, NVDA and iOS VoiceOver convey them and macOS VoiceOver does not ([Vispero](https://vispero.com/resources/screen-readers-support-for-text-level-html-semantics/)).
- So (*reasoned*): two whole versions suit choosing one to keep; one marked text suits reviewing small edits, but by ear the marks may be lost; a list of changes in words suits accepting them one by one.
- `execCommand`'s [status note](https://w3c.github.io/editing/docs/execCommand/) says it is unfinished and steers authors away from most of it.
- Editors have `contenteditable` with [`plaintext-only`](https://html.spec.whatwg.org/multipage/interaction.html#contenteditable), [Input Events](https://w3c.github.io/input-events/), CSS highlights, `getComposedRanges()` (present in all three, *observed*). `EditContext` is in Chromium only (*observed*). I found no other way than `execCommand` to put a script's change on the undo stack.
- A closing tab can be warned about with [`beforeunload`](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event): only after the person has interacted, with the browser's own words, and unreliably on phones.

## What surprised me

- After `.value`, redo in Chromium and WebKit produces text nobody typed.
- An app listening only for `beforeinput` cannot hear Meta+Z once nothing is left to undo.

## What I could not settle

- Installed browsers, Safari's undo grouping above all. Playwright's keys are not the system's.
- Whether installed Chrome draws an unfocused textarea's selection.
- What screen readers say now about `ins` and `del`.
