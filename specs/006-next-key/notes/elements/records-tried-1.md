# Table, tried from the plan's own words

**The answer.** Membership and sorting work as written. The grid's three cases are repaired, but two of the plan's sentences about hidden columns are false. The seven built choices behave as the table says.

I typed the three changes from the prose into [`tried-records-patch.mjs`](../../probes/tried-records-patch.mjs) before comparing: the code matches the three patches but for comments and two private names. On a private copy of `cda1976`, built with all three, the kit's 108 tests pass. Probes: [membership and sorting](../../probes/tried-records-table.mjs), [grid and choices](../../probes/tried-records-grid.mjs). Both exit 0; the grid's expectations now record what happened, not what the plan says.

## What I saw

All **observed**, Chromium 153, Firefox 155, WebKit 26.6 under Playwright, unless said.

- Every failing case of membership reproduces, and the change repairs it. The plan's table of two orders and one hidden holds, with and without `grid`. So do the labelled box, the two boxes, the disabled row, a box set by script with no header box, and a header of two rows.
- Back is stale only in Chromium, and is repaired.
- Sorting reproduces and is repaired, script late included. A written `type="submit"` stands. Neighbour `button.css`: the heading button's size and look do not change.
- Grid: script late, the narrowed window, and the shadow root's stolen focus reproduce and are repaired. Neighbours: arrows inside a popover in a cell stay there; a dialog opened as the row goes keeps the focus. `dev/table.html` loads without error under the patched module for membership and sorting.
- Choices: 21 stops, and 1 with a column to each button; `disabled` passed over, `aria-disabled` reached and its press sent; no `aria-selected`, `aria-multiselectable` or `aria-readonly`; role only after the script; focus taken back only when the row goes in the same task as she leaves. Leaving plain headings out does send Down from *Weight* to the wrong column.

## What does not hold

1. **"In Chromium … Tab enters again" is not true for the last column.** She stands on a cell of column 3 of 3; the window hides it; focus falls; the next Tab passes the table by. The stop has moved to the column before, which lies behind the place Tab starts from. Shift+Tab enters. The last column is the one a narrow window usually drops. Repair: say "Tab or Shift+Tab", or "may pass the table by".
2. **"Hide a column with a media or a container query" (the patch's line for `table.md`) promises too much.** In a 300 px pane with a header of set height, a media query hides the column that holds the stop, the element's size does not change, and Tab passes by, as today. The plan's "not mended" names only a class. Repair: say that whatever hides a column without changing the element's size is not noticed.
3. **"Firefox and WebKit: the next column of her row"** is the column before when hers was last.

## What surprised me

- The inner table's Select all ticks **every** row of the outer table, not only the row that holds it. Worse than written.
- "After a Reset the header's box is stale" needs a partly ticked table: `indeterminate` survives a Reset. After Select all, Reset leaves it right.
- A plain `<table>` with `aria-sort`, in a cell and with no element of its own, still erases the outer mark. Odd markup; not worth code.

## What I had to guess

- **Inserted literally, the grid's first block does not compile:** `#syncGrid` already declares `const active` lower down (TS2451). The second declaration must go, and `this.contains(active)` then wants `active &&` before it. The prose says neither.
- The names of the reset handler and the remembered root; that the `ResizeObserver` starts in `connectedCallback` and is disconnected with the others.

## What I could not settle

- Installed browsers, a finger, a screen reader: none tried.
- The unbuilt sides of the choices (Enter to go in, Escape to come out; `aria-selected`): their prices stay **reasoned**.
- Whether finding 1 is the same in an installed Chrome. Opening the case in one would say.
