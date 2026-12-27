# A row's header, and the sort mark's voice

[Comparison page](./table-headings.html), served from the repository root. Probe: [element-table-headings.mjs](../../probes/element-table-headings.mjs), Chromium 153.0.8010.12, Firefox 155.0, WebKit 26.6.

## The answer

As shipped, a row's name is drawn exactly like a column's heading: the smallest and greyest text in its row, off the cells' baseline, over a second grey of line. It can be fixed with one selector and no new token, `th:not(:where([scope=row]))` on the header's mixin; the look is the author's to choose. The sort mark should be silent: `content: '\eb1d' / ''`, after a plain `content: '\eb1d'` for older browsers.

## The row's header

**Observed**, three engines, light and dark.

| | Shipped `th` | `td` beside it |
|---|---|---|
| Colour, light | `text.2`, rgb 112 110 107 | `text.1`, rgb 28 26 24 |
| Size, weight | 13 px, 500 | 16 px, 400 |
| Line under it | `lineStrong` | `line` |
| First baseline | 19.5 to 21.1 px from the top | 25.5 to 26.3 px |

- The baselines disagree by 5 to 6 px, and the line between rows is two greys.
- In a chosen row the name is 4.79:1 on the tint in light (6.43 dark), the cells 16.35 (14.20). It passes, but `table.md` does not list the pair.

| Look | Costs |
|---|---|
| A, as shipped | the above |
| B, a cell | At 320 px the name column grows from 87 to 100 px, and a long name's row from 126 to 185 px. Keys, variants and properties no longer read as labels. A theme's `table.header` overrides stop reaching row headers |
| C, medium weight | As B, one pixel wider, plus a token |

**Which selector.** **Observed.**

| Selector | Misses | Wrongly takes |
|---|---|---|
| `th[scope=row]` | a row header with no `scope`; `rowgroup` | nothing |
| `tbody th` | `tfoot`; a script-built table with no `tbody` | column headings written without `thead` (the parser puts them in a `tbody`); `rowgroup` |
| `:is(tbody, tfoot) th` | the script-built table | the same as `tbody th` |
| `tr:has(> td) > th` | `rowgroup` | a column heading after an empty corner `td` |

**No new token for B.** **Observed** on a patched copy of the built sheet: without the header's mixin, the row header computes as its cell does (the cell's `font` also replaces the browser's bold), and column headers are unchanged. C needs `ins.table.rowHeader.fontWeight` = `{ins.font.weight.medium}`, with a `$description` on the group. **Reasoned** from `test/rules.test.ts`, not run, that the rules allow it.

**Tabularius** (`.panel th[scope="row"]` in its `page.css`). Outside any layer, it beats any selector of the kit's. **Observed:** under B its `border-color` merely repeats the kit. Its padding and `vertical-align` stay needed, since the header holds a button (**read**, `app.js`).

**The kinds of table.** In a table of records (`pick`, "Read it", a total) the header names the thing, and quiet is wrong. In a properties table or a list of keys it names what follows, and quiet reads well. The markup is the same in both, so no selector can tell them apart. The kit's own [properties](../../../../src/components/properties.md) element draws names in `text.1`. The Quince study avoided `th` and made a `td` medium instead (**read**).

## The mark's voice

- **Observed**, Chromium's own tree: the private character is in the button's name *and in the column header's name*, which a screen reader may repeat on moving between cells (**reasoned**). With `/ ''` both are clean.
- **Observed**, three engines: the declaration is accepted and the buttons screenshot identically; an emptied mark would show.
- **Observed**, control: the breadcrumb chevron is absent from the tree, and appears when its `/ ''` is removed.
- **Read** ([MDN's compatibility data](https://bcd.developer.mozilla.org/bcd/api/v0/current/css.properties.content.alt_text.json)): Chrome 77, Firefox 128, Safari 17.4. An older browser drops that declaration. Written after a plain line, it falls back to today's mark (**observed** with a deliberately invalid second line). Without the plain line the mark vanishes, which is the breadcrumb's exposure today. The build does not merge the two (**read**, `scripts/build.mjs`).

## Files that name this look

| File | What |
|---|---|
| `src/components/table.css` | head comment; the `th` rule; three `content` lines |
| `tokens/table.tokens.json` | `$description` of `ins.table` and `header` |
| `src/components/table.md` | "Reads" (a row's header "is drawn as a header too"); the `th` sentence under "Default"; the contrast table's `text.2` rows |
| `src/components/tablecell.component.kdl`, `table.component.kdl` | "header" should say column header; C adds a kind |
| `dev/table.html` | anatomy, "A header cell" |
| `dev/*.html` | 50 row headers on 17 pages change look, with no edit |

## What surprised me

The mark is in the column header's name too. The obvious `tbody th` is the worst short selector.

## What I could not settle

What any screen reader says. Firefox's and WebKit's own accessibility trees. A real browser older than the syntax.
