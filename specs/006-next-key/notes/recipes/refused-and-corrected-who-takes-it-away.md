# Who takes the reason away

## The answer

A reason stops being true when what it judged changes, or the world it was judged against does. A constraint can be judged again at every change, so recheck it. A server's reason the page can only compare with the refused value: show mark and words while they are equal, and do not let it block sending.

## What I saw

Probes: [server](../../probes/recipe-refused-and-corrected-server.mjs), [pair](../../probes/recipe-refused-and-corrected-pair.mjs). Observed: Chromium 153, Firefox 155, WebKit 26.6 under Playwright; descriptions Chromium only. With `BROKEN=1` both faults fail: a listener on the second field only, and a forgotten reference, which stays described even with the words `hidden`.

**The author's tools** (read, none run)

| Tool, commit | Reason stands | Removed by | Mark with words | Field tied |
| --- | --- | --- | --- | --- |
| practical-pig `aa04623` | in the value's row, or at the foot | the next write of any value; not by typing | yes | no |
| studio table cell `e744bef` | under the cell | typing, Escape, opening a cell, a new selection or document | yes; the last path clears words only | `describedby` |
| studio store inspector `e744bef` | in the row | typing, Escape, "Take it", a document update | yes | no |
| testbench `801f941` | foot of form | the next Start | no mark | no |
| Lazeby new tab `3bde727` | one line in the dialog | typing in either field, closing | no: the other field stays marked, wordless | no |

In practical-pig's `writeCell`, typing the old value back and pressing Enter clears `Q.error` but returns before redrawing, so the old words stay (read).

**A server's reason**, "Vranja" corrected to "Vranja 2" (observed)

| Removed | While correcting | Refused name typed again |
| --- | --- | --- |
| at the first key | gone at the space | nothing |
| on `change` | stays until the field is left | nothing |
| at the next submission | stays beside the new value | shown, true |
| while equal to the refused value | gone at the space | shown again |

**By `fetch`, held with `setCustomValidity`** (observed)
- Nobody clears it: "Vranja 2" is never sent. The form is shut.
- Cleared at every input: all goes; the refused name can be sent again, and the server decides.
- Cleared unless the value is the refused one: once somebody frees the name, this page still cannot send it.

**Two answers that disagree** (observed, dates and numbers)

| Case | `setCustomValidity`, listener on the form | second's `min` follows the first |
| --- | --- | --- |
| second wrong, then first repaired | refused, then clean | same |
| second empty | "fill out" message | same |
| first emptied | clean | same |
| first changed after both were right | second blamed, red only after Send | same |
| page arrives already wrong | **sent** | **sent** |
| from 1.5, to 3 | your own test, accepts | **refused**: `min` moves the step grid |

Two addresses, second empty: it is both missing and different, and `validationMessage` is the custom one in all three. Guard the test with `b.value &&`.

**Changes without `input`** (observed; `aria-invalid` from the HTML stayed on every corrected value)

| Change | Custom message | Pair checked before sending |
| --- | --- | --- |
| script breaks the pair | absent | no, sent wrong |
| script repairs it | stale, blocks | `submit` never fires |
| reset | stale, blocks | same |
| reload | lost. Firefox restores the typed values; the others show the HTML's | Firefox sends a wrong pair |
| Back | lost; all three restore values | sends a wrong pair |

The check that works runs before validation: on the submit button's `click`, which Enter also fires, and clears a stale message (observed). Also at load and `pageshow`, deferred; that caught Firefox's restored pair. `requestSubmit()` fires no click, so its caller must check first (reasoned). Reset needs the same deferred check (reasoned).

## What surprised me

- `min` is not enough: decimals break on the step grid, and it would overwrite a real `min` (reasoned).
- No tool keeps a server's reason exactly as long as it is true. None does better than comparing with the refused value.
- Clearing on the next `input`, as the map says of the app's mark, loses a server's reason when the refused name returns.

## What I could not settle

- What the server counts as the same name (spaces, case). Only it knows; a trailing space hides the words here.
- Back and reload in installed browsers. Playwright's Back is not theirs.
- What a screen reader says when words return.
