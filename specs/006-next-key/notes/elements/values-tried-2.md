# Combobox and calendar plans, tried as handed

## The answer

Both plans repair their failing cases. Two things do not hold. The combobox change closes the list for good when an app empties the datalist and fills it a moment later, which the shipped kit survives. The calendar's forced-colours marks, and the sentence about them in its document, depend on the shared ring rule, although the plan says the calendar stands alone.

## What I saw

Each plan's own `git apply` line was run on a fresh copy of `cda1976`. It applied, the copy built, and 108 tests passed, for the combobox with and without the escape patch. Probes: [combobox](../../probes/tried-values-combobox.mjs), [calendar](../../probes/tried-values-calendar.mjs), and [the copy they share](../../probes/tried-values-copy.mjs). Chromium 153, Firefox 155, WebKit 26.6 under Playwright. All **observed** unless marked.

**Combobox**

- Every row of the plan's table about keys, refreshes, `readonly`, a moved element and the app's line came out as written. Composition was a synthetic `keydown`, with `isComposing` or `keyCode` 229, not an input method.
- With `empty=`, three clicks on the button send nothing, before and after. The module does not repair this. The new example does: three clicks send three times.
- Escape in a modal dialog, text field: the first closes the list only; the second closes the dialog and keeps the word. In a `type="search"` field Chromium and Firefox still empty it on the second press and keep the dialog. WebKit closes the dialog and keeps the word.
- A choice still sends `input`, then `change`. Without the escape patch, a second Escape still empties.
- Neighbours: `dev/field.html` has the same pixels in all three, `dev/listbox.html` in Firefox and WebKit. Chromium's listbox page differs from itself between runs, so pixels give no verdict there.

**The refreshed list that does not come back.** The app answers typing by `datalist.replaceChildren()`, then fills it when the reply arrives. With no `empty=`, as in the new example, the shipped list stays open and shows the reply. The changed one is shut and stays shut until she types or presses Down. The cause is the added line `if (!this.#list.childElementCount) this.#close()` in the datalist observer. Without that line, served as a patched module, the list returns, Enter on a vanished option still sends nothing, and Enter with nothing reached is still the form's. The line seems meant to prevent an open, empty list, which the shipped kit has now (**reasoned**). Whether that is visible I did not look.

**Calendar**

- Enter or Space twice on “Next month”, with the real clock on 27 December: shipped chooses the 27th, changed shows January and leaves the value.
- Down, Tab, Shift+Tab returns to the 19th. Page Down and two mouse clicks behave as before.
- The new example, taken from the patched document and run as written: clicks, keys, a typed date, the next month, and a day out of range all do what it says. Before the script the sentence shows.
- `form.reset()` empties the field and leaves the calendar on the old day. The example does not listen for `reset`.
- Neighbours: `dev/table.html` and `dev/pagination.html` have the same pixels; `dev/button.html` too in Firefox and WebKit; in Chromium it is unsteady.
- A plain day under the pointer differs by one channel step in 11 pixels (Chromium) and 52 (WebKit), its clear border being gone. The plan does not list plain days.

**The ring rule.** In forced colours the changed kit still paints a clear 2 px outline round every day, in Chromium and Firefox. So every day is boxed, and the chosen one is only heavier. The document says that only marked days have a box. That is true only once the shared rule of [forced colours](./forced-colours.md) is in. The plan's probe adds that rule before judging. Either the calendar lands after it, or `calendar.css` removes the outline from unfocused days itself (**reasoned**, not tried).

## What I had to guess

- How an app refreshes a list: in one step, as the plan tries, or in two.
- That the combobox's neighbour is the field's sheet and the calendar's are button and table, from [the dependencies](../../elements/dependencies.md).

## What I could not settle

A real input method, installed Safari, a screen reader, a real contrast theme. Not run: step 1's “seen to fail” and the four earlier probes.
