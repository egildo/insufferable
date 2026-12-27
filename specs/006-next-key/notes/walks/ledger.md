# Walk: work a ledger

## The answer

Today's kit moves about a list of orders, opens one, ticks rows and sorts them. It falls short where rows change: *Select all* ticks filtered-out rows, a re-rendered list puts focus on a different order, and a row hidden by styling can take the grid out of the Tab order. Editing in a cell is not offered: a column of fields cannot be sorted, and an editable cell loses its caret keys.

## What I saw

Probes: [`walk-ledger.mjs`](../../probes/walk-ledger.mjs) on [`dev/table.html`](../../../../dev/table.html), and [`walk-ledger-edit.mjs`](../../probes/walk-ledger-edit.mjs) on its own markup. Real keys and clicks, in Playwright's Chromium 153, Firefox 155 and WebKit 26.6 (Alt with Tab in WebKit). Unless a line says otherwise, **observed**, the same in all three.

### Today, step by step

| Step, on `#worked` | Focus | Ticked | Order |
|---|---|---|---|
| Right, Right from the link *Order 41* | the cell "12" | none | 41 42 43 44 |
| Down, Down, to compare | the cell "105" | none | unchanged |
| Space on that cell | unchanged; the page scrolls about 475 px | none | unchanged |
| Space on the first box, Down | the box of 42 | 41; header box mixed | unchanged |
| Shift and click on the third box | that box | 41, 43; no range | unchanged |
| Enter on *Kilograms* | stays on the button | 41 stays with its row | 42 44 41 43, `ascending` |
| Enter again | stays | 41 | 43 41 44 42, `descending` |
| Enter on *Done, order 42* (unsorted) | *Done, order 43*, same place | as the rows go | 41 43 44 |
| Enter again | *Done, order 44* | as the rows go | 41 44 |

- **Comparing** two amounts means holding one in the head. `#worked` has no row header (`th scope="row"`): every cell in a body row is a plain grid cell. **Reasoned:** a screen reader going down *Kilograms* may therefore not say whose figure it is.
- **Ranges and totals.** Shift with Down moves as Down does. Control or Command with A ticks nothing. A total of the ticked rows is the app's to write.
- **Done** can be repeated by accident. Holding Enter (first press and two repeats) removed three orders. There is no undo.

### A link and Back

I ticked 42, followed a link and went Back. The page loaded again, focus on the body, the Tab stop on *Select all*, the tick restored. In Firefox and WebKit the header box showed mixed; in Chromium it showed unticked over a ticked row. **Reasoned:** Chromium restores the box after the element has counted, and sends nothing the element hears.

### Losing a row to a filter

The kit has no filter. I played the app, which can filter today with `hidden`.

- With `hidden` on the focused row: focus goes to the row that takes its place. The hidden row stays ticked, with no ticked row in sight and the header box mixed.
- *Select all* with a row hidden ticks the hidden one too. [The element's page](../../../../src/components/table.md#writes) says "every enabled box"; a person means the ones shown.
- All rows hidden: focus goes to the *Kilograms* button in the header.
- A row hidden with `style.display` while focus is in a search field before the grid: Tab skips the whole grid. The same with `hidden` enters it. The element watches `hidden`, not `style` or `class`.
- Rows rendered again in another order, with focus on the box of 42: focus is on the box of 43. It follows the place, not the order. Ticks not written in the new markup are gone.

### The controlled table, `#ledger`

The app cancels the sort and writes `aria-sort`. The header says `ascending`, then `descending`; the rows stay Champion, Vranja. **Reasoned:** in an app, the header would claim an order for as long as the rows are on their way, and nothing in the kit says "waiting".

### The plain reading table beside it

Without `grid`, the same markup has the native table role, 15 Tab stops against 1, and arrows that do not move the focus. For a list that is read, this is the adequate answer.

### Changing a value: extends today's kit

[The element's page](../../../../src/components/table.md#not-built) lists edited cells as not built. In my probe:

- **A number field in each cell.** Enter, F2 and typing on the cell do nothing. Tab goes into the field, where arrows change the number. Escape and Enter do nothing; Shift with Tab returns to the cell. Three rows make four Tab stops. A `change` event saves it, with no kit code.
- **Sorting that column** does nothing to the order: an input has no text and no `data`. The same figures as `data` sort correctly.
- **`contenteditable` on the cell itself.** With `grid`, Right does not move the caret; without it, it does. A `contenteditable` element inside the cell keeps its keys.
- **The least that works** is likely a reading table of labelled fields in a form (**reasoned**, not tried).

The [grid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/grid/#keyboardinteraction) suggests Enter or F2 to go into a cell and Escape to come out (**read**).

## What surprised me

- The sort mark is part of the button's name. The button for *Order* is not found by the name "Order"; Chromium's own tree gives *Kilograms* followed by the icon font's private character. The marks are CSS `content` with no spoken alternative. CSS lets one write an empty one, `content: '\eb1d' / ''` ([CSS Content](https://drafts.csswg.org/css-content/#alt), **read**, not tried here). The Practices' [sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) hides its mark with `aria-hidden`.
- The grid pattern lists Shift with Space to select a row (**read**). Here the key is left to the browser.

## What I could not settle

- What VoiceOver and NVDA say at any step, above all for the sort, the removed row and the private character.
- Whether an installed browser's Back keeps focus and the header box right. Playwright did not keep the page alive.
- Touch, and held Enter on a physical keyboard.
- Whether *Select all* should mean the shown rows or every record. It is the app's meaning; the kit needs a rule that lets the app say which.
