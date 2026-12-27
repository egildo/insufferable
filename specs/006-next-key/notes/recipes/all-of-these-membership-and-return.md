# All of these, and only these: which boxes, and when the header stops being true

## The answer

Neither first-cell rule is right on every page. The header also lies after Reset, a script-set property and, in Chromium, Back. Recounting on `pageshow` and a task after `reset` mends Back and Reset.

## What I saw

All **observed** in Chromium 153, Firefox 155, WebKit 26.6; alike unless said.

### Three rules ([probe](../../probes/recipe-all-of-these-membership.mjs))

Cells list what the press took; `n1`, `n2` are a nested row's two boxes.

| Case | As shipped | Selector | Shows |
|---|---|---|---|
| Box in a later cell | row and later | row | row |
| Row `hidden`, or whole `tbody` hidden | a b | a | a |
| Row hidden by a class | a b | a b | a |
| Nested table in first cell | a n1 n2 b | a n1 n2 b | a n1 n2 b |
| Nested table in later cell | a n1 n2 b | a n1 b | a n1 b |
| Two boxes in first cell | both | both | both |
| "Show paid" box in the `thead`, changed | ticks the rows | ticks the rows | ticks the rows |
| Locked row (ticked, disabled): header after press | ticked | ticked | ticked |
| Every row `hidden` | takes it | nothing, clear | nothing, clear |

A labelled box in `th scope="row"` and no eligible row: alike under all three. A second press leaves the locked row ticked under a clear header.

The app writes `checked` on the only visible row of an unseen table (right answer: ticked):

| Other row | As shipped | Selector | Shows |
|---|---|---|---|
| `hidden`, in closed `details` | mixed | ticked | ticked |
| Class-hidden, in closed `details` | mixed | mixed | mixed, still after opening |
| Hidden `tbody`, in `hidden` panel | mixed | ticked | **mixed**, still after opening |

**Right on the press, stale on the mark:** tick `a`, then hide `b` by class. Under "shows" the header stays mixed until the press, because the observer hears no `class`.

**Tint and bar** follow any checked box inside the first cell: they mark the locked row, unseen rows, and the outer row for an inner tick. Neither first-cell rule is tied to the row's own table.

### When the header lies ([probe](../../probes/recipe-all-of-these-return.mjs))

Same at once and after 300 ms. The next tick mends all.

| Change | Kit | Plain |
|---|---|---|
| Row added; ticked or unticked row removed; rows replaced | right | wrong |
| `checked` property set by script | wrong | wrong |
| Reset, boxes unticked or ticked in markup | wrong, stays mixed | wrong |
| Reload | right (Firefox restores ticks, kit counts them) | wrong in Firefox |
| Link, then Back | **wrong in Chromium**, right in the others | wrong |

### What the browser brings back

On a loaded page: ticks on 1 and 3, a typed note, then a filter that hides and disables rows 3 and 4.

| | Back | Reload |
|---|---|---|
| Chromium, WebKit | ticks, filter text, note | nothing |
| Firefox | the same | the same |
| Firefox, page sent with `Cache-Control: no-store` | nothing | nothing |

The way out, control names and a `<form>` changed nothing. An app without `no-store` should expect ticks back.

**The filter's text comes back and the filter has not run.** No row is hidden or disabled, the field says "open" over every order, and the form sends 1 and 3. `disabled` was never restored, so no row came back locked.

Chromium restores after `load`; the others before the module runs. **`pageshow` is late enough in all three**: filter again, then send `change` from a row box, and header, rows and form agreed, with the kit and the plain script.

**Reset:** the `reset` listener and a microtask are too early; one `setTimeout` is late enough. Reset empties the filter field but leaves rows 3 and 4 hidden and disabled.

`autocomplete="off"` on the form loses the ticks, the filter text and the note.

## What surprised me

- The grid's fallback reads `hidden` on the row and not on its body, so there it does worse than the map's selector.
- Reset is right in no engine: it leaves `indeterminate`.
- The lead did not reproduce: Chromium and WebKit restore on Back from `about:blank` too. **Reasoned:** that run went Back after a Reload or Reset, with nothing left to save.
- `probes/browser.mjs` crashed once, mid-run: its heartbeat `utimesSync` throws if another run has removed the slot folder. The rerun was clean.

## What I could not settle

- Installed Chrome, Safari and Firefox. They may keep the page alive on Back, so no script reruns. Ticking, following a link and going Back in each would settle it.
- Restoration of rows that a script draws after load. Not tried.
