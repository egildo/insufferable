# Which box speaks for a row, and which for all of them

## The answer

The shipped rule is wrong on ordinary tables: it ticks a later *Paid* box and hidden rows, and the header goes stale after Reset and, in Chromium, after Back. The first-cell selector mends the plan's table in one line, but no choice of row boxes alone is enough: the header's box needs an owner too, or a press in a nested element ticks the outer rows, and "Show paid" ticks the choosing boxes. No consumer I searched would be broken by first cell plus an owned header box.

## What I saw

All **observed** in Playwright's Chromium 153, Firefox 155, WebKit 26.6, alike unless said. [Rules probe](../../probes/element-table-membership.mjs), [its patched copies](../../probes/element-table-membership-rules.mjs), [count probe](../../probes/element-table-membership-count.mjs). The two older `recipe-all-of-these` probes were rerun and pass.

Rules: **a** shipped. **b** the map's selector. **c** b, own table only. **d** the header box's column, own table; each header box governs its own. **e** (added) c, the header's box must be in the first cell of the own `thead`, and only it works in bulk.

### Case against rule

"Takes" is what a press on Select all ticks. `ch` is the choosing boxes, `pd` the paid ones. Rows with a bar equalled rows tinted everywhere. The tint follows the first cell under every rule, since no patch touched the sheet.

| Case | a | b | c | d | e |
|---|---|---|---|---|---|
| Control, one box in each first cell | ch | = | = | = | = |
| The plan's table, *Reserved* toggled alone | header mixed | unmoved, no tint | = b | = b | = b |
| Choosing box last | ch, pd; no tint | nothing, header clear | = b | ch; **no tint** | nothing; **header stays ticked** |
| Name first, box second | ch, pd | nothing | = b | ch; **no tint** | nothing, header stays ticked |
| Second header box over *paid* | it ticks and unticks ch and pd | it ticks and unticks **ch** | = b | governs its own column | does nothing in the kit |
| "Show paid" after Select all, pressed | ticks ch, pd | ticks **ch** | ticks **ch** | ticks **pd** | nothing |
| "Show paid" in a row above | it becomes "all"; ch, pd | it becomes "all"; ch | = b | ticks pd | nothing |
| Box in `label`, `th scope=row`, `span` | all | all | all | all | all |
| Two boxes in first cell | both | both | both | both | both |
| First cell with `rowspan` | ch, all pd | ch | ch | ch | ch |
| `colspan` header before the box | takes | nothing | nothing | nothing (`cellIndex` is off by one) | nothing, header stays ticked |
| `colspan` over box and *Order* | ch, pd | ch | ch | ch | ch |
| Hidden row, hidden body, class-hidden row | all four | shown and class-hidden | = b | = b | = b |
| Locked row (ticked, disabled) | stays ticked and tinted | = | = | = | = |
| Nested plain table in first cell, takes | outer and inner | outer and inner | outer | outer | outer |
| Same, only the inner box ticked | tint on outer row, header mixed | = a | tint on outer row, **header clear** | = c | = c |

Two bodies, then a row replaced, then a sort: all five agree. The header read ticked, mixed, mixed, ticked. Without `grid` the focus on a replaced row's box fell to the body; with `grid` it came back to that box.

No rule takes one of two first-cell boxes in silence. Every rule takes both, so a flag beside the choosing box is overwritten, and it alone tints the row.

**An element inside a cell of another**, whether that cell is first or later:

| | a, b, c | d, e |
|---|---|---|
| Press the inner header box | outer rows are ticked too | inner rows only |
| Outer has no header box | it adopts the inner one, and writes its count there | left alone |

The inner sort button points at the **inner** element on load. After one tick in the inner table it points at the **outer** one: the outer `#sync` ran last. The outer then receives the command and sorts the inner table. After the rows move, it points inward again. `commandfor` goes to whoever synced last. This is `#headers`, so I **stopped** and patched nothing. **Reasoned:** the outer also resets its own `aria-sort` marks then, and scoping `#headers` to the own table is the separate repair.

### Tint against script

| Selector in place of `:has(> :first-child input[type=checkbox]:checked)` | Result |
|---|---|
| `:has(> :first-child > input[type=checkbox]:checked, > :first-child > :not(table) > input[type=checkbox]:checked)` | agrees with c and e on nested tables, inner element included. Tried as a style. It sees one wrapper only: `span > label > input` would be missed |
| `…input:checked:not(td table input, th table input)` | **wrong**: an inner element loses its own tint |
| For d, one per column: `table:has(> thead > tr > :nth-child(N) input[type=checkbox]) > tbody > tr:has(> :nth-child(N) > input:checked)` | follows d; needs a written list of N, and breaks on `colspan` as the script does |

Under c or e the script should then look no deeper than the sheet, or the document should say one wrapper.

### No eligible row

All hidden, all disabled and no rows behave alike, except that a takes hidden rows.

| Header's box | Looks | A press |
|---|---|---|
| Clear (b to e) | an ordinary empty box | ends clear, nothing ticked |
| Ticked | says "all chosen" over nothing | stays ticked, nothing changes |
| Disabled | pale, like the rows' disabled boxes | nothing; out of the Tab order |

A locked row stayed ticked and tinted in all three. If the box has the focus when the last row is filtered away, disabling drops it to the body; with `grid` it lands on the header cell.

The element tells its own `disabled` by remembering it. An app's `disabled` was left alone. It fails in one order: the app disables the box while the element already holds it disabled, rows return, and the element enables it.

### The count that stays true

| | Shipped | Patched |
|---|---|---|
| Tick, leave, Back (with and without a form) | stale in Chromium; right in the others | right |
| Reset: unticked or ticked in markup, `form.reset()`, `form="…"` | stale | right |
| Two forms, one reset | - | the other table keeps its mixed header |
| Whole app in one shadow root, Reset | stale | right |
| Listener on `document`, same | - | stale |
| Recount at once, or in a microtask, on Reset | - | stale |

After removal no `reset` or `pageshow` listener remained; after being moved, two again.

### Consumers

Searched, source only: tabularius (`src/inspect`), practical-pig (`app`), giufa (`src`), BelType (studio-app `src` and `app`, essay, testbench, caster), almendron (`packages/app/src`), and by `package.json` also docsibar, lend, skeleton, the archived studio and Lazeby's website. **Read:** only tabularius uses the element. Of its tables only *Carves* has boxes: first cell, none in the header, `checked` set as a property. I found no header's box and no selecting box outside a first cell. Copied as a case, it behaves alike under all five rules, and the tint follows the property.

## The patches, and what each costs

**b**, one line in `#boxes`. The writer keeps the choosing box first; nested tables are taken.

```ts
return [...this.querySelectorAll<HTMLInputElement>('tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)')];
```

**c**, in `#boxes`:

```ts
const table = this.querySelector('table');
return [...(table?.querySelectorAll<HTMLInputElement>(':scope > tbody:not([hidden]) > tr:not([hidden]) > :first-child input[type=checkbox]:not(:disabled)') ?? [])].filter((box) => box.closest('table') === table);
```

**e** is c plus two lines. The writer pays: a header box anywhere else is dead, and says ticked when pressed.

```ts
// #all
return this.querySelector('table')?.querySelector<HTMLInputElement>(':scope > thead > tr > :first-child input[type=checkbox]') ?? null;
// #onChange, in place of box.closest('thead')
if (box === this.#all) for (const row of this.#boxes) row.checked = box.checked;
```

**d** costs about twenty lines (a `#column(header)` method, a loop in `#sync`, a new test in `#onChange`; exact text in the rules file) and a selector per column in the sheet. It is the only one that serves a choosing box elsewhere, and the only one where "Show paid" ticks paid flags.

**Disabled when nothing is eligible**, in `#sync` after the counting, with a field `#off: HTMLInputElement | null = null`. Write only on a change: `disabled` is observed.

```ts
if (boxes.length === 0 && !all.disabled) { all.disabled = true; this.#off = all; }
else if (boxes.length > 0 && this.#off === all) { all.disabled = false; this.#off = null; }
```

**The count.** The smallest lines that worked, apart from any rule:

```ts
#root!: Node;
#again = () => setTimeout(() => this.#sync());
// connectedCallback
this.#root = this.getRootNode();
this.#root.addEventListener('reset', this.#again);
window.addEventListener('pageshow', this.#again);
// disconnectedCallback
this.#root.removeEventListener('reset', this.#again);
window.removeEventListener('pageshow', this.#again);
```

## Where "first cell" is spelled today

| Place | What it says |
|---|---|
| [`table.ts`](../../../../src/components/table.ts) | Nothing. `#all` and `#boxes` do not know it; `#onChange` takes any box in any `thead`; the head comment says "a checkbox in it" |
| [`table.css`](../../../../src/components/table.css) | the comment above `insufferable-table`, and the bar's selector |
| [`table.tokens.json`](../../../../tokens/table.tokens.json) | `row`, `parts.selection.selected` (the tint). `marker`'s "first cell" is where the bar is drawn |
| [`table.md`](../../../../src/components/table.md) | *Reads*, the platform's states. *Writes* and *Reads* also say "every enabled box in the bodies" |
| [`dev/table.html`](../../../../dev/table.html) | no mention; "A row whose checkbox is checked", and the page script counts every `tbody` box |
| `test/` | no test of membership |
| `table.component.kdl`, `tablecell.component.kdl` | no mention |
| `dist/`, and consumers' copies of the sheet and module | generated; they follow a release |

## What surprised me

- The row-box rule is the smaller half. The brief's c still lets an inner header box tick outer rows.
- Under b and c the element ticks and unticks "Show paid" itself when that box comes first.
- Nothing here argues against the brief's first cell. The tint and the script never disagreed under b where they agreed under d; the reverse happened.
- In Chromium, under d and e, an outer row was not tinted by a ticked inner header box in its first cell; the other two tinted it. Seen once, not chased.

## What I could not settle

- Back in installed browsers, and Back for an app drawn inside a shadow root. A visit with Chrome, Safari and Firefox would settle it.
- How a screen reader speaks a header box that turns disabled.
- A grid on a nested element: not exercised.
- The count lines together with a membership patch in one copy: each was run alone. **Reasoned** to combine, since they touch different lines.
