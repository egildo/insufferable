# Reading, citing and printing bare HTML

## The answer

For reading, the defaults and the kit are enough, except that two things push the whole page sideways on a phone: a long `pre` line, and in Chromium and WebKit a long address. For paper they are not enough: the long line shrinks every page and is still cut off, the status marks lose their fills, and headings, figures and table rows come apart. Every page would want those mended; printing a link's address or an abbreviation's expansion is one page's choice.

Specimen: [reading-prose-and-paper.html](../../probes/reading-prose-and-paper.html). Probe: [reading-prose-and-paper.mjs](../../probes/reading-prose-and-paper.mjs). **Observed** means that probe: Playwright's Chromium 153, Firefox 155 and WebKit 26.6; printing is Chromium only, on A4 with 15 mm margins.

## What I saw

**The kit against no stylesheet** (observed)

- Better: type, heading hierarchy, table, note, key caps, dark scheme.
- Worse: `pre` goes from 13 to 16 px, so the sideways scroll at 320 grows from 968 to 1189 px; status words are hidden behind marks; at 320 the table inside the `figure` breaks "500 g" over two lines.

**Width** (observed)

- At 320 the `pre` is the main cause. Without it Chromium and WebKit still scroll (417 px with the kit), because of the address; Firefox breaks the address. Without both, no engine scrolls. At 1280 nothing does.
- The `sup` widens one line step: with the kit, 24 px becomes 27.3 (Chromium), 26.4 (Firefox), 27.4 (WebKit). Bare, the same happens. Without the `sup` all steps are equal.

**Paper** (observed, Chromium)

- The long line shrinks the whole document: "Quince paste" prints at 67% of its size without the `pre` (bare, 71%). With the kit the line still loses `itchen/quince.txt`; bare, it prints whole.
- With backgrounds off (the default) ok, off and new are all rings, told apart only by colour, and near-identical in grey. The danger square is hollow and the warning triangle breaks into fragments. With backgrounds on, the shapes return.
- The note keeps its bar with backgrounds off and loses only its tint. `mark` disappears entirely, bare or kit.
- Pushed down by a filler, a heading was stranded, a figure split and a table row split, bare and kit. With the break rule added, as a control, none split.
- Paper shows link text only: "The Preserving Pan" leads nowhere. The PDF file itself keeps the link. The `abbr` expansion and the quotation's `cite` address are absent.
- A browser context in dark still printed light. A page that sets `color-scheme: dark` itself printed pale grey on white with backgrounds off (#9c9a98, 2.8:1), and a dark sheet with white margins with them on.

**Quoting and copying** (observed: the selection's text, not the clipboard)

- The `pre` line and the block quotation come out exact.
- A copied `q` loses its quotation marks in Chromium and WebKit, and keeps them in Firefox, bare or kit.

**Sources** (read): HTML suggests [no print rules](https://html.spec.whatwg.org/multipage/rendering.html#print-media). Under [`economy`](https://www.w3.org/TR/css-color-adjust-1/#print-color-adjust), the initial value, a browser may drop backgrounds and darken text. The built stylesheet has no print rule (observed).

## Element by element

With the kit. "Enough" means no failure seen.

| Element | Verdict |
| --- | --- |
| `div role="note"`, `p`, lists, `dl`, `dfn`, `hgroup`, `hr`, `code`, `cite`, `small`, `kbd`, `time` | Enough |
| `h1`–`h4` | Stranded at a page foot |
| `figure`, `figcaption` | Caption parts from its figure; side margins squeeze a phone |
| `table` | Rows split across pages; narrow cells at 320 |
| `blockquote` | Indent only; a copy drops the source |
| `q` | Copied without marks in two engines |
| `pre` | Scrolls the page; shrinks and cuts the print |
| `mark` | Lost on paper, backgrounds off |
| `abbr` | No expansion on paper |
| `sup` | One uneven line |
| Link | A long address scrolls a phone; a named one is lost on paper |
| `small.status` | Kinds blur on paper |

## What surprised me

- The bare page prints the code line whole and the status words; the kit's does neither.
- The person writes no class, yet `small.status` needs one.
- Cause of the larger `pre`, reasoned: browsers shrink only the generic `monospace` to 13 px, and the kit names a face, so code inherits 16 px.

## What I could not settle

- Page breaks and backgrounds in Firefox, Safari and installed Chrome: needs printing by hand.
- What the clipboard gets, and how a finger selects a line wider than the screen: needs a real device.
