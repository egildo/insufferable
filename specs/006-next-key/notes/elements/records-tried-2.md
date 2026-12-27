# Records, tried: headings, card, empty, chips

## The answer

Headings and card do what they say. Empty's sheet and link work, but one sentence of its document cannot be followed. Chips is not ready: the long value still pushes the cross out of a card, a flex row and a fieldset, a held Enter after the last chip sends the form, and the exit check the plan names cannot pass on a built kit.

## What I saw

All **observed** in Chromium 153, Firefox 155 and WebKit 26.6 under Playwright: the shipped kit against a built copy of `cda1976` with the four patches. Probes: [headings, card, empty](../../probes/tried-records-headings-card-empty.mjs), [chips](../../probes/tried-records-chips.mjs), [the copy](../../probes/tried-records-lib.mjs). The chips probe exits 1, for the two script faults below.

**Headings: works.**
- Shipped, the row's name is 13 px, second grey, about 6 px higher than its cell. Patched, it matches the cell. Column headers, and a `th` without `scope`, are unchanged.
- The sort glyph leaves the names (Chromium's tree; elsewhere only Playwright's computation). The mark is still drawn.
- Neighbour, calendar: unchanged.

**Card: works, with one gap in the words.**
- The example's button is named “Share Quince paste”, sends nothing in a form, and the title leads to its page.
- A stranger who follows “`ul`, `li`, `article`” gets bullets, a 40 px indent and a 16 px margin. The document does not say to remove them. Removing the bullets then meets the WebKit list rule of the chips document (**reasoned**).

**Empty: one sentence fails.**
- `h5` and `h6` now look as `h4`, wide and narrow. The link works with no script. The page's buttons keep their size.
- “Else to the list's own heading”: `heading.focus()` does nothing without `tabindex="-1"`, and the focus stays on the page. The sentence must ask for it.

**Chips: does not hold.**
- The cross stays in a 280 px pane in a plain block and a flex column. It leaves it in a card (a grid), a flex row, a fieldset and a table cell. `break-word` does not lower the narrowest width a box asks for (**reasoned**).
- The printed script works for a middle chip, a refusal, a redraw with the same `id`, and a held Enter with chips left.
- Held Enter on the **last** chip in a form: the focus reaches the field and the repeats send the form three times. Naming the field in the `keydown` line cures it, and a fresh Enter still sends (tried).
- An app that does not draw an empty list gets an error, and the focus falls to the page.
- [`element-records-chips.mjs`](../../probes/element-records-chips.mjs) passes on the shipped kit and fails on the patched one in all three: its row called `shipped` reads the built sheet, which now holds the cure. The plan says to stop when both pass. That row should inject the old rules, or be read only before the patch.

## Cures I tried for the chips' width

| Added to the patch | Card | Flex row | Fieldset, cell | A short value beside a long text |
| --- | --- | --- | --- | --- |
| nothing | out | out | out | whole |
| `.card > ul.chips { min-inline-size: 0 }` | held | out | out | whole |
| `ul.chips { min-inline-size: 0 }` | held | held | out | broken in a flex row, 6 lines |
| `overflow-wrap: anywhere` on the value only | held | held | held | broken, 2 to 6 lines |

I would add the `.card` rule, and have the document say that the other places are the page's to solve.

## What surprised me

The lead's [pages probe](../../probes/element-records-pages.mjs) passes with these four names. The plan's objection to `anywhere` holds even on the value alone.

## What I had to guess

- That serving a built patched copy in place of `dist/` and `dev/` counts as the override.
- “The last three lines” of the chips script: I did not test a late redraw.
- “The field that adds” where a page has none, as after the last chip on `demo` and the example app: their handlers leave the focus on the page.

## What I could not settle

No screen reader or installed browser. Whether any real page puts a long value in a flex row or fieldset.
