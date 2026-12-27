# Icon, the build

## The answer

The build is wrong: an ordinary `icons` list silently removes five marks the kit draws. It should always add them, to the font and `icons.js`, for about 460 bytes. A second fault: when the config sets `out`, her own `icons/` folder is not read. A square drawing off the grid I would scale; one with no `viewBox` I would refuse.

## The list

All five are Tabler's. Found by script in the sheets and modules.

| Icon | Needed by | How |
| --- | --- | --- |
| `selector` | [table.css](../../../../src/components/table.css), unsorted heading | character `eb1d` |
| `arrow-up` | table.css, ascending | character `ea25` |
| `arrow-down` | table.css, descending | character `ea16` |
| `chevron-right` | [tree.css](../../../../src/components/tree.css), node that opens; [breadcrumb.css](../../../../src/components/breadcrumb.css), between steps; [calendar.ts](../../../../src/components/calendar.ts), next month | character `ea61`; name |
| `chevron-left` | calendar.ts, previous month | name only |

## What I saw

[Probe](../../probes/element-icon-build.mjs), Playwright's Chromium 153.

**Naming only `check`**

- **Observed.** The font lacks all five; the build prints only the stylesheet's size. With them listed, none is missing.
- **Observed.** Sort, tree and breadcrumb marks and both calendar arrows are [gone](icon-build-only-check.png); [control](icon-build-kit-list.png). They are blank, not boxes. The console warns for the two calendar arrows only.
- **Read.** The [guide](../../../../guide.md) says the list is replaced, not that the sheets depend on it.

**Repairs**

| | Result (observed) | Price |
| --- | --- | --- |
| Always add the five | Nothing missing; calendar silent once `icons.js` has them | woff2 744 to 1204 bytes, CSS 336 more; less if she lists some already |
| Read them from the sheets | Finds four; misses `chevron-left`, which only a script names | no list for the sheets, one still for modules |
| Only warn | One warning a mark | she types them; an app with none of these elements is nagged |

- **Reasoned.** Reading the sheets means reordering `buildCss` and buys little. A five-name list, held by a test that scans sheets and modules, is smaller.
- **Observed.** Her `icons/arrow-up.svg` keeps character `ea25`, so it becomes the table's mark; with the repair, even unlisted.
- **Observed.** Adding the five moves no private character.

**`out`**

- **Observed.** With `"out": "out"`, `quince-mark` stops the build: it looks in `out/icons`. An own `arrow-up.svg` is silently ignored. With `out` as `.`, both work.
- **Read.** [config.mjs](../../../../scripts/config.mjs) writes the composed resolver into `out`, and the build looks for `icons/` beside the resolver. `build.test.ts` puts its resolver beside `icons/`, so it cannot see this.

**Off the grid** (observed; glyph box in font units, x1 y1 x2 y2; the em is 0 to 1000 across, −100 to 900 up). The build says nothing about size.

| Drawing | Box | `viewBox` check catches it |
| --- | --- | --- |
| 24, stroked (control) | 94 −5 906 806 | passes, rightly |
| 24, filled | 123 26 873 774 | passes; draws well |
| 512, filled | 2677 −17767 18661 −1769 | yes |
| no `viewBox`, width 512 | the same | yes, if absence is refused |
| `-12 -12 24 24` | −406 494 406 1305 | yes |
| 24, drawn past it | 135 −965 1865 765 | no; the box must be measured |
| 2048, filled | written corrupt: x from −34501, asked 10694 | yes |

- **Observed.** All 5203 Tabler outlines are on `0 0 24 24` and stay inside the em, so neither check would refuse one.
- **Observed, outside the build.** Scaling by the `viewBox`, stroke included, puts the 512 circle at 125 25 875 775 and the off-centre one on the control's box. A filled logo then just works; refusal sends her to a drawing program.
- **Reasoned.** Drawing past a `viewBox` is rare enough to leave. I would refuse instead if the author means "strokes on 24" as a contract.

**Read.** `figcraft.mjs` reads only the shipped list.

## What surprised me

- The `out` fault.
- The marks vanish without even a box, against the brief.
- **Observed.** A stroked drawing that omits `fill="none"` becomes a solid disc. The warning speaks only of merged colours.
- **Read.** Of the apps' configs, practical-pig lists all five, tabularius four (no calendar), and BelType's studio only `chevron-right`.

## What I could not settle

- Whether installed Safari or Firefox show blank or a box.
- How scaling should centre a `viewBox` that is not square.
- Why the 2048 glyph corrupts. I reason it passes the font format's number limit, about 32767.
