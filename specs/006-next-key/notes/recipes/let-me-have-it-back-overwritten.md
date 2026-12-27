# Let me have it back: written over

## The answer

The app copies the old words before it writes and offers a button that puts them back; no way of writing lets the browser's undo do it in all three engines. In the field it wrote, replacing the field with a fresh one (same id, label, value) is the only way tried that never made words nobody wrote and still undid a later letter. Chromium and WebKit can still undo words in another field.

## What I saw

All **observed**: Playwright Chromium 153, Firefox 155, WebKit 26.6 ([fields](../../probes/recipe-let-me-have-it-back-overwritten-fields.mjs), [one field](../../probes/recipe-let-me-have-it-back-overwritten-alone.mjs), [reset and history](../../probes/recipe-let-me-have-it-back-overwritten-history.mjs)).

**Focus.** On `dev/properties.html` both buttons, by Enter or pointer, put focus in the field with the caret at the end. On `dev/studio.html` (Chromium, Firefox) focus falls to the body: it has no `focus()` call. `decisions.md` and the map each describe one page.

**`execCommand`** (typed 1405,0 over 130,72, then wrote 131,04; three runs each, `input` and `textarea`)

| Variant | Chromium: undo, undo | Firefox | WebKit |
| --- | --- | --- | --- |
| Plain; blur and focus; 2 s pause; caret moved; other field and back; real button click | 1405,0, 130,72 | same | 130,72, stays |
| `delete` then `insertText` | 1405,0, 130,72 | empty, 1405,0 | 130,72 |
| Typed in two goes (pause, blur, or arrows) | 1405,0, then 130,72 or 140 | 1405,0, 130,72 | 130,72 |

No variant holds in WebKit.

**The app's button: what Command and Z does in the written field**

| Way | One field: words nobody wrote? | Later letter undone? | Second field |
| --- | --- | --- | --- |
| Leave alone | yes: `THEIRSnote`, `THEIRSmy wordsmy words` (Chromium, WebKit) | yes | emptied by Chromium, WebKit |
| Cancel `historyUndo`/`Redo` | no | **no** | Chromium spared; WebKit emptied |
| Cancel until the person types | not run alone | yes | emptied by the next undo (Chromium, WebKit) |
| Replace the field | no | yes | emptied by Chromium, WebKit |

Firefox never touched the second field or made new words. The button brought 1405,0 back every time.

**Reset.** Undo restored no answer in any engine. A listener copying `value`, `checked` and `indeterminate` of every control returned all of text, `textarea`, `select`, checkboxes, radios and the mixed box. A `FormData` copy loses the unticked box (it came back ticked) and holds no mixed state. Reset itself leaves `indeterminate`, `aria-invalid` and the custom message, now stale. A cancelled reset changed nothing. After `fill()` (not a person's typing), undo after Reset made a `textarea` read `notenote`; defaulting a field by `.value` did the same with real keys.

**One history** (22 lines: `keydown`, `beforeinput`, a stack fed by `change`). Row, tick, field b and field a came back in order in all three. Its grain is a whole visit to a field; a half-typed word goes back to what the field held on arrival. No redo. In WebKit a script-issued `undo`, standing in for the Edit menu, undid two steps: WebKit had sent `historyUndo` to two fields.

**Button naming the act** (7 lines). Native undo stays. After the row's removal, Command and Z does not return it: in Chromium and WebKit it removes words from fields, in Firefox it does nothing. The button still works.

**The studio's guard** (refuse undo sent to an unfocused field). It saved the other field in Chromium when the person stood in b. It also **refused wanted undos**: typed a, then b, back in a, three presses did nothing in Chromium; typed, clicked away, undo refused (Chromium, WebKit). In WebKit, standing in a, it undid a and kept b. After the row's removal nothing at all was undone.

## What surprised me

- Replacing the field is harmless to Chromium: it skips the gone field's entries, and goes on into the next field.
- The guard can block the focused field's own undo for good, because Chromium's one stack has another field on top.
- **Read** in the two pages: `dev/page.js` throws on every Take theirs and Keep mine on `properties.html` (`getRootNode().getElementById` on the removed notice; the error is **observed**). The studio does not start in WebKit (CSS import attribute).

## What I could not settle

Installed Safari. In a text field there, over any script that sets it:

1. Select all of a filled field, type 1405,0.
2. Run the write (Take theirs on `properties.html` uses `.value`; test `execCommand` in the console).
3. Press Command and Z once, then again: note both values, then Shift and Command and Z.
4. Edit menu, Undo, with two fields typed: does one choice undo both?

Also not run: IME composition, `select multiple`, file inputs, a screen reader, the replaced field inside a kit element.
