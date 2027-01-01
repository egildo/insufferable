# Card: let-me-have-it-back

A reader's card of [the recipe](../../../006-next-key/recipes/let-me-have-it-back.md), 1 January 2027. Line numbers are that file's.

**Question.** Should I ask for confirmation before deleting, or offer undo?

**Answer.** Keep what need not go, otherwise act and leave a lasting way back where the thing was, and ask first only when nobody will hold it or nobody should.

**Advice.** split: a short page and a longer one. The keep, act-and-offer-back, ask table is a short page with wide appeal; undo after script writes, Escape allowance and held-Enter focus are each worth their own depth.

## Samples

| Line | Lines of code | What | The kit | A server | Proved by |
| --- | --- | --- | --- | --- | --- |
| 23 | 93 | Remove and restore, a conflicting value swap, a draft kept in localStorage and a confirmation before an unrecoverable delete | no | yes | recipe-let-me-have-it-back-lead.mjs (takes both html blocks from the .md, own server that rewrites the list, no kit, scripts on and off); also -break.mjs and -break-second.mjs. Not rerun by me. |
| 164 | 25 | A dialog showing a key once, closedby=none, that asks before closing | no | no | recipe-let-me-have-it-back-lead.mjs (second block, css:false, no kit) |

## Sentences of the study

| Line | Words | Do |
| --- | --- | --- |
| 156 | The BelType studio refuses an undo sent to a field without the focus. | drop |
| 156 | as in a studio | reword |
| 210 | practical-pig's ends when its server stops | drop |
| 212 | In practical-pig, Undo refuses when another hand has changed the value since. | reword |
| 222 | The specimen is the same page on the kit's stylesheet, with the browser's storage in place of the server | move to the evidence |
| 222 | The question is <dialog class="small" role="alertdialog">. The notice is a callout | move to the kit |
| 222 | Nothing new is needed. | drop |
| 224 | Two of the kit's pages teach otherwise today. | move to the kit |
| 232 | All the markup on this page, copied out of it, with a small server | move to the evidence |
| 235 | Four places for the focus, and a fifth | move to the evidence |
| 239 | Practical-pig was read, not run. | drop |
| 239 | On dev/properties.html, select the figure under importo, type 1405,0, press Take theirs | move to the evidence |
| 243 | The app pays most: it stores what was removed | reword |
| 245 | I found no study that compares it with a question. | keep |
| 247 | Two more things would change my mind | reword |

## General facts

| Line | Fact | Standing |
| --- | --- | --- |
| 15 | Closing a dialog does not empty its fields. | stated bare |
| 127 | autofocus that should mark a changed line is overridden by a section fragment in the URL or an earlier autofocus. | read, with a source |
| 129 | A dialog focuses its first focusable descendant, so a link or (in Chromium) a scrolling list steals focus from Cancel unless it has autofocus. | read, with a source |
| 135 | After a removal, focusing the line that reports it limits a held Enter to one removal; focusing the next delete button lets it empty the list. | observed |
| 152 | After a script sets value, undo and redo in Chromium and WebKit can produce text nobody typed, and Firefox does nothing. | observed |
| 154 | Replacing the field with a clone avoids stale undo but loses listeners, and undo in Chromium and WebKit may then act on another field. | observed |
| 158 | Form reset cannot be undone and leaves aria-invalid, custom messages and mixed checkboxes. | observed |
| 200 | A page can refuse Escape only a limited number of times between user acts; closedby="none" disables Escape altogether. | observed |
| 202 | Safari supports closedby only from version 27.3 (December 2026). | read, with a source |
| 210 | WCAG asks that deleting a user's data be reversible, checked or confirmed, and sets no retention period. | read, with a source |
| 245 | A randomised trial with 4,028 clinicians found a one-click confirmation cut wrong-patient orders by 16% and re-entry of details by 40%. | read, with a source |

## Said elsewhere

- src/components/dialog.md:24 closing keeps what was typed; ask when something is lost; autofocus on the other button: agrees
- src/components/toast.md:12 an Undo does not go in a toast: agrees
- src/components/properties.md:26 Take theirs / Keep mine in a property row: agrees on markup; it leaves the value to the app and does not offer a way back
- src/components/table.md:144 offer a way back and ignore repeated Enter: agrees
- dev/properties.html:110-127 and dev/studio.html:281-286: still overwrite the value and focus the field, as the recipe says

## Missing for a stranger

- Why an alert already in the HTML is there: it is not announced on load, said only later at line 212
- The server's half as a contract: addresses, redirect with autofocus on the changed line, the seen field, the saved element
- That the fixed initial HTML is a state after one removal, not a starting page
- The closedby support consequence in one place at the sample
- CSS: none

## No longer true of the kit

Nothing found.
