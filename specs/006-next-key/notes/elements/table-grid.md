# The grid: two faults and the choices that wait

## The answer

The grid does not keep her place in three untried cases: a script that arrives late, a column hidden under the Tab stop, and, inside a shadow root, an app that moves the focus away as it removes her row. Two lines mend the first and one line the third; the second takes three to six, and no candidate mends every way of hiding. Enter and Escape for a cell of several controls cost about twenty lines and held for buttons, text fields, selects, a dialog and a removed row, with the losses listed below.

## What I saw

All **observed** in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 unless said, on served copies of `dist/components/table.js` ([patches](../../probes/element-table-grid-lib.mjs)). The earlier probe `recipe-read-work-or-write-repairs.mjs` reran and held.

### The script arrives while she is inside

[Probe](../../probes/element-table-grid.mjs). In `#syncGrid` of `table.ts`, before `const row = grid.findIndex(`:

```ts
const focused = grid.flat().find((cell) => cell.contains((this.getRootNode() as Document | ShadowRoot).activeElement));
if (focused) { this.#cell = focused; this.#held = true; }
```

Tried with a late script, `grid` added later, and the app in one shadow root. All three behave alike.

| Her focus | Kit today: `tabindex="0"`, Down | Patched: `tabindex="0"`, Down | Tab, both |
|---|---|---|---|
| Text field | header box, stays in field | its cell, stays in field | next control in the row |
| One of two buttons | header box, not taken | its cell, not taken | next cell's field |
| Sort button | header box, not taken | the button, first order | first field |
| Link, second `tbody` | header box, not taken | the link, next order | that row's field |

The patch never moved the focus on arrival, never took Down from a field, and left an outside focus alone.

**Moved in the page.** `append` drops the focus to the page, patched or not; the stop stays on her cell. `moveBefore` (Chromium, Firefox) keeps the focus but sends no `focusin`: today, removing her row afterwards drops the focus to the page. The patch cures that. The patch first proposed (only when the grid has no cell yet) would not (**reasoned**).

**Shadow root, another fault.** The app focuses a search field outside and removes her row in the same task. In the light DOM the field keeps the focus. In a shadow root the grid takes it back, because the root's `activeElement` is null. One line in `#syncGrid`, and a focus that really fell is still brought back:

```ts
const fell = !document.activeElement || document.activeElement === document.body;
```

### A column hidden under the Tab stop

[Probe](../../probes/element-table-grid-hidden.mjs). Today Tab passes the grid by. If she is on the hidden cell, the focus falls to the page.

| | A sentence: let the box scroll | Observe the element | Observe the stop's cell | Cell, and `hold` |
|---|---|---|---|---|
| Built lines added | 0 | 3 | 5 | 8 |
| Window narrowed, Tab enters | yes, if obeyed | yes | yes | yes |
| Hidden by a class, height changes | yes, if obeyed | yes | yes | yes |
| Hidden by a class, same size | yes, if obeyed | **no** | yes | yes |
| She was on the cell, Firefox and WebKit | stays | same row, next shown column | same | same |
| She was on the cell, Chromium | stays | **page** | **page** | same row, next shown column |
| Runs over 51 widths, 900 to 390 px | none | 51 | 43 to 52 | 52 |

Lines, after `this.#stops`, for the element:

```ts
#resize = new ResizeObserver(() => this.#sync());
// connectedCallback:    this.#resize.observe(this);
// disconnectedCallback: this.#resize.disconnect();
```

For the cell:

```ts
#resize = new ResizeObserver(() => { if (this.checkVisibility() && this.#cell && !this.#cell.checkVisibility()) this.#sync(); });
#watch() { this.#resize.disconnect(); if (this.#cell) this.#resize.observe(this.#cell); }
// this.#watch() in #syncGrid before `const stop`, and at the end of #onFocusin; disconnect as above
```

`hold`, for Chromium, which sends a blur when the cell stops showing:

```ts
#onFocusout = (event: FocusEvent) => {
  if (!(event.target as HTMLElement).checkVisibility()) return;
```

- The cell observer raised "ResizeObserver loop completed with undelivered notifications" in WebKit, an error an app's logging would catch.
- `hold` without an observer pulled the focus back after she had clicked outside.
- None cures a control hidden inside a cell that still shows. `visibility` is not covered either (**reasoned**).
- A first sync of 1,000 rows took 7 ms, 88 ms in Firefox.

## The choices that wait

[Probe](../../probes/element-table-grid-choices.mjs). Sources are **read**: [`grid`](https://www.w3.org/TR/wai-aria-1.2/#grid), [`aria-selected`](https://www.w3.org/TR/wai-aria-1.2/#aria-selected), [`aria-disabled`](https://www.w3.org/TR/wai-aria-1.2/#aria-disabled), [the grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/). The [`gridcell`](https://www.w3.org/TR/wai-aria-1.2/#gridcell) section adds nothing on these.

| Choice | The source | Today | The other side's price | Unknown |
|---|---|---|---|---|
| Cell of several controls | ARIA: authors *should* give a way in. Pattern: Enter or F2 in, Escape out, as convention; arrows between widgets, Tab wrapping optional | Ten rows of two buttons: 21 stops; Done on 4 then Print on 5 takes 10 keys. A column each: 1 stop, 8 keys | Enter goes in: 1 stop, 11 keys, +26 −7 built lines. Losses below | Screen reader; IME; radio group or menu inside |
| Unavailable control | ARIA: `aria-disabled` *should* look disabled; disabled things *might not* take Tab | `disabled`: the cell takes the focus, Enter does nothing. `aria-disabled`: the button is reached, and Enter **still clicks, submits and sorts**; the app must refuse. Both drawn the same grey. Beside an enabled button, a `disabled` one lets the arrow land on the other | Kit refusing: not tried | Whether a reader says why |
| Row chosen | ARIA: in a multiselectable container, selectable descendants *should* say true or false; a grid with several selected *should* set `aria-multiselectable`. Pattern: a selected row has `aria-selected="true"` | Box only. Chromium's rows carry no selected state | Rows get `selected=true/false`, the grid `multiselectable=true`; a plain table ignores it. The element must rewrite it on every box change (**reasoned**) | What is spoken. Hearing one checked row, both ways, would settle it |
| Header as first row | Pattern: header cells with no function *need not* be focusable | Tab, Down reaches the first order (2 keys). Box to Total: 3 Rights | Plain headings left out: still 2 keys, Total in 2 Rights, but Down from Total lands in the wrong column; columns would need their own count. A header with no control at all would give 1 key (**reasoned**) | Whether readers miss the headings |
| Role by the script | Nothing found | No role before the script; removed with `grid`; back, with keys, after remove and reinsert | Page-written role: a promise with no keys before the script | |
| Focus back only if held | Nothing found | Outside click, button held 120 ms: stays out if the row goes on `mouseup` or `click`. **Taken back** if the app removes the row on `focusout`, or calls `blur()` first | No one-line guard found | Touch, where the events arrive together |
| `aria-readonly` | Not asked. Pattern: a grid without editing includes none | None written; Chromium reports `readonly=false` | | What a reader makes of that |

**Enter goes in: what was lost** ([the patch](../../probes/element-table-grid-lib.mjs), `inside`)

- A cell with one text field or select leaves the Tab order, so Tab no longer runs field to field.
- Escape from a search field goes to the cell and no longer clears it (Chromium, Firefox clear it natively).
- If the table is moved out of the element, its controls stay at `tabindex="-1"`.
- A removed row leaves her on the next row's cell, outside: Enter again.
- Held: a `select`'s first Escape closes its picker (Chromium, WebKit) and the second leaves; in a dialog, the first leaves the cell and the second closes the dialog; a mouse click elsewhere takes the controls out again; no script or no `grid` leaves no `tabindex`.

**Controls.** Without `grid`, patched or not: no role, no `tabindex`, no key moves. Alt with Left is not taken; whether the browser then goes Back was not run.

## What surprised me

- The role can stand without keys twice: a table moved out of the element keeps it, and a grid with no cells gets `role="grid"`, no stop, and keeps the role after `grid` is removed (`#stops.size === 0` returns early).
- A sort button in a form without `type="button"` does nothing on Enter. A grid inside a form, as in the recipe, needs the type. This is sorting's, not the grid's.
- None of the patches touches `#boxes`, `#all` or `keyOf`.

## What I could not settle

- Screen readers, installed Safari, touch.
- Firefox's `select` popup: under Playwright it stayed "open" while Escape reached the page, so what a real popup does with Escape is unknown.
- How often the observers run in a real drag; I stepped the width, one step per two frames.
