# Who owns the arrow keys

## The answer

The fact rightly says where the arrows cannot go, not that a grid pays: with one checkbox a row, the saving is only the rows after the last tick. The map's menu button for two actions fails as built: Down moves a row and opens the menu of the row just left. A column for each button works today.

## What I saw

All **observed** with [the probe](../../probes/recipe-read-work-or-write-arrows.mjs) in Playwright's Chromium 153.0.8010.12, Firefox 155.0 and WebKit 26.6, alike unless said. WebKit's Tab here is Alt+Tab.

**What breaks the rule or the map**

- **Menu button in a grid.** After *Done* on row 4, Down then Enter prints order **4**, not 5: the grid moves on, and the menu, not checking that the key was taken, opens on row 4. A patched copy of `menu.js`, served to the probe only, printed the right orders.
- **Checkbox column, rows 2, 5 and 12.** Grid 17 keys, plain 16.
- **Radio group down a column.** The cell takes the focus, but Tab enters one group for the whole column: three Downs chose row 4. With row 1 chosen, Tab from row 3's cell leaves the grid; with none chosen it enters row 3, except in Firefox.
- **A closed `details` holding a link** counts as two controls, so the cell takes the focus.

**Twelve orders, act on rows 2, 5, 9, then leave** (digits apart; varying column first; shortest found)

| Page | Keys | Sequence | Down on row 5's control |
|---|---|---|---|
| Checkbox, plain | 16 | Tab×2, Space, Tab×3, Space, Tab×4, Space, Tab×4 | stays |
| Checkbox, grid | 14 | Tab, Down×2, Space, Down×3, Space, Down×4, Space, Tab | row 6 |
| Number, plain | 13 | Tab×2, type, Tab×3, type, Tab×4, type, Tab×4 | figure 1 to 0 |
| Number, grid | 14 | Tab×3, type, Tab×3, type, Tab×4, type, Tab×4 | figure 1 to 0 |

By arrows (Down, Tab in, Shift+Tab out) the number grid takes 19. The probe's written predictions held.

In WebKit, plain Tab never reaches a checkbox in the plain table. In the grid it reaches the first header cell, from which arrows go on.

**Mixed rows** (checkbox, link, figure, field), from one row's checkbox to the next: 4 keys plain, 6 in the grid, where Tab from the field goes to the next *field*. This table is written in.

**Two buttons, ten orders:** *Done* on row 4, then *Print* on row 5, from row 1's first cell

| Arrangement | Tab stops | Keys | Focus after | Down on the landed control | Width, px |
|---|---|---|---|---|---|
| (a) both in one cell, grid | 21 | 9 | row 5 *Print* | scrolls the page | 294 |
| (b) menu button, grid | 1 | 12 (Left, then Down) | row 5 menu button | moves **and** opens | 248 |
| (c) a column each, grid | 1 | 8 | row 5 *Print* | next row | 317 |
| (d) both in one cell, plain | 20 | 11 | row 5 *Print* | scrolls the page | 294 |

(c) is Down×3, End, Enter, Down, Left, Enter. With the patched menu, (b) takes 10.

**Controls between, one to a cell.** From a focused cell, Down reaches the next row every time.

- *Arrow lands on the control, own key works, Down goes on:* switch, `details` with text only, file field. Tab from these leaves the grid.
- *Arrow lands on the cell; Tab goes in, then Tab reaches the next row:* text field, `select` (Down opens its list in Chromium and WebKit), range (Down changes the value), `details` with a link.
- *Hard:* a date field has parts, so the next row is 4 Tabs away (WebKit 3). A radio group has no one-key way to the next row but Down, which chooses.

**`grid` removed and restored, row 7.** On a checkbox: focus stays; role and `tabindex` go and return; Tab stops 1, 12, 1; Down works again. On a number *cell*: focus falls to the page and does not return. The Tab stop does return to row 7.

## What surprised me

- All three surprises happened, the third only partly: three of twelve is 2 keys quicker.
- (c) does what Enter and Escape were wanted for, when rows share a few buttons; longer labels widen it (**reasoned**).
- **Reasoned:** the checkbox saving is rows after the last tick, minus one. So a second fact matters: how much there is to pass over.

## What I could not settle

- Effort: looking for the row and knowing that arrows work are not counted.
- Screen readers, installed Safari, a real `select` popup, textarea.
