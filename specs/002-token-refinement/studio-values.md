# The studio's values, mapped to the tokens

The studio at `/Volumes/dev/Codeberg/BelType/studio-app` will give its UI back to insufferable: its chrome becomes the kit's elements under its own prefix, cut from the kit's tokens by the studio's own config. This file says, for every value the studio's stylesheets hold today, which token of `data-model.md` takes its place, which override in the studio's own token file keeps it, or why it is dropped. It is the map the give-back batches (A to J in the studio's `notes/ui-giveback-plan.md`) read; it changes no token and no element.

## How it was read

The studio was read at its commit `30c970c` and the tokens at this branch's ground, `d25ac37`; nothing was written in the studio's folder. The files counted are the 89 sources under `src/` and `app/`, with `index.html` and `components.html`, in `.css`, `.js`, `.ts`, `.html` and `.mjs`; `node_modules`, `dist` and every build output were left out. Of these, 28 files hold a style value.

Three readings were made, each by a script over that list, so that a value is not missed by eye:

1. The custom properties the studio declares: every `--name:` in a style and every `setProperty('--name')`. There are 36 in `src/chrome/tokens.js` and 18 names more in the panes and the harness page, 54 names in all; each has a row below. The match also finds `--pane:` in `src/dock.js`, which is a command name (`command="--pane:source"`), not a property.
2. The raw colours: every hex, `rgb()`, `oklch()` and `light-dark()` outside a `var()`. There are 128 sites; those inside a custom property's declaration are answered by that property's row, and the 61 others are listed by file below.
3. The raw sizes and durations: every length, time and letter spacing in a declaration. There are 418 sites; 13 are the values of `--studio-*` properties, which their rows answer, and the 405 others fall into 281 groups of one file, one kind and one value, each with an answer.

The scripts read declarations, so a value a script holds in a constant and hands to the platform escapes them. Two were found by a second search over `backgroundColor`, `animate(`, `setTimeout` and `style.`: the Electron window's colour in `app/main.js` and the panes' slide in `src/components/studio-viewport.js`. Each has a row by hand, the first under "Raw colours" and the second under "Given by hand". The `setTimeout` delays that search also finds (the harness's waits in `app/main.js`, the values pane's 250 ms debounce, the source pane's note, the print frame's time limit) are behaviour, not motion, and have no token.

A token's value is read from the JSON at the ground (no stylesheet was built in this lane): 1 rem is 16 px, and the steps of the ladder are `ins.quanta.fi` (2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610, 987) and `ins.quanta.lu` (4, 7, 11, 18, 29, 47, 76, 123, 199, 322, 521).

"Gains" and "loses" say which way the studio's value moves when it takes the token; a value within a pixel of its token is taken without comment beyond that.

## The studio's config, as a draft

The rulings of 18 December 2026 settle the studio's theme, so the config can be drafted now. The accent is the studio's own blue, locked at step 600 of its brand family so that the light accent is `#1a56db` exactly (ruling 7); the hue is the blue's, about 262. The neutral is the kit's grey at hue 80, not the studio's 70 (ruling 7). The sans is the platform's face (ruling 8). The density is two overrides in the studio's own token file (ruling 9, the last section). The prefix is not settled; `studio` is written here as a placeholder.

```json
{
  "prefix": "studio",
  "icons": ["see studio-icons.md: 30 of Tabler's, and the ones the kit's elements draw"],
  "theme": {
    "brand": { "hue": 262, "lock": "#1a56db" },
    "neutral": { "hue": 80, "chroma": 0.005 },
    "fonts": { "sans": "system-ui" }
  },
  "tokens": ["studio.tokens.json"]
}
```

`fonts.sans` is written as `system-ui` alone: `scripts/theme.mjs` appends `system-ui, sans-serif` to whatever it is given, so the studio's own stack (`system-ui, -apple-system, 'Segoe UI', sans-serif`) loses `-apple-system` and `Segoe UI`, which every platform the studio runs on already answers through `system-ui`.

## The chrome's 36 custom properties

These are declared in `src/chrome/tokens.js`, lines 8 to 43, on `:host` of every shadow root that adopts the sheet and on the toolbar and palette through `tokensFor`. "Read" counts the `var()` sites in the 89 files, and the files they are in. Three are never read (`space-6`, `radius-l`, `shadow-1`) and are dropped for that reason alone.

| Property (line) | Light / dark | Read | Becomes | Why, and what is lost |
|---|---|---|---|---|
| `--studio-desk` (8) | `#736f68`, one value | 1 (1) | `color.pasteboard` | The mid-grey behind the pages is the pasteboard of ruling 5; the kit's is `gray.100` light and the desk dark, so the studio's darker grey is lost and the pages are told from it by their edge and shadow. |
| `--studio-bg` (9) | 96.4 % / 23 % at hue 70 | 2 (2) | `color.desk` | The app's ground, behind the bar and the viewport; `desk` keeps that meaning (ruling 5). |
| `--studio-surface` (10) | 98.6 % / 25 % | 14 (12) | `color.surface` | A pane's ground. |
| `--studio-raised` (11) | 99.6 % / 28.5 % | 11 (5) | `color.raised` | A field's and a popover's ground. |
| `--studio-sunk` (12) | 92.6 % / 19 % | 12 (6) | `color.sunk` | The segmented group's and the chip's ground, below the surface (ruling 5). |
| `--studio-hover` (13) | 91 % / 31 % | 13 (7) | `color.fill` | The hover fill of a button and a row. |
| `--studio-press` (14) | 84 % / 38 % | 5 (4) | `color.fillDeep` | The pressed fill, deeper than the hover (ruling 5). |
| `--studio-line` (15) | 88.5 % / 32 % | 28 (11) | `color.line` | The hairline. |
| `--studio-line-strong` (16) | 79 % / 42 % | 9 (5) | `color.lineStrong` | A field's hovered border. The kit's is `gray.500`, darker, held at 3:1 against the surface for a control's edge; the studio's lighter line is lost. |
| `--studio-text` (17) | 25 % / 93 % | 28 (10) | `color.text.1` | The main text. |
| `--studio-text-2` (18) | 42 % / 78 % | 44 (13) | `color.text.2` | The secondary text. |
| `--studio-text-3` (19) | 50 % / 67 % | 32 (9) | `color.text.2`, and `color.text.disabled` where it marks a disabled or empty thing | Ruling 6: the studio's third grey sits beside the kit's second, since the kit keeps no third grey for reading. Its uses for a placeholder or a thing that cannot be used take `text.disabled`. Two greys of text where there were three is the loss. |
| `--studio-accent` (20) | `#1a56db` / oklch(74 % 0.12 262) | 23 (10) | `color.accent` | Through the config's brand lock (ruling 7). The dark accent becomes the brand family's step 400, cut by the palette, not the studio's hand-set value; the two are near but were not compared here. |
| `--studio-accent-wash` (21) | accent at 11 % / 18 % | 9 (8) | dropped as a role: `color.accentTint` for a selected or current row, and the kit's solid pressed button for a pressed toggle | Ruling 5 keeps no translucent wash; the opaque `accentTint` serves its nine uses. Ruling 11: the pressed state is the solid accent (`button.pressed`), since the wash measured 1.16:1 against its ground and did not read as pressed. |
| `--studio-on-accent` (22) | `#fff` / 18 % at hue 262 | 1 (1) | `color.onAccent` | Text on the accent. |
| `--studio-space-1` (23) | 4px | 18 (10) | `space.1` (5) | Gains 1 px. |
| `--studio-space-2` (24) | 8px | 40 (10) | `space.2` (8) | Exact. |
| `--studio-space-3` (25) | 12px | 33 (11) | `space.3` (13) | Gains 1 px. |
| `--studio-space-4` (26) | 16px | 12 (7) | `space.3` (13) | The ladder has no 16: it is 3 px from 13 and 5 px from 21, so it takes 13 and merges with `space-3`. One step of the studio's spacing is lost. |
| `--studio-space-5` (27) | 24px | 1 (1) | `space.4` (21) | Loses 3 px. |
| `--studio-space-6` (28) | 32px | 0 | dropped | Never read. (`space.5` is 34, were it needed.) |
| `--studio-radius-s` (29) | 6px | 23 (7) | `radius.1` (8) | The corner of a control; gains 2 px. |
| `--studio-radius-m` (30) | 10px | 5 (3) | `radius.2` (13) | The corner of a sheet (a popover, the palette): taken by role, the kit's sheets are `radius.2`, though 8 is nearer by number. Gains 3 px. |
| `--studio-radius-l` (31) | 14px | 0 | dropped | Never read. (`shortcuts.js` writes its dialog's 14 px raw; its row is below.) |
| `--studio-font` (32) | `system-ui, -apple-system, 'Segoe UI', sans-serif` | 10 (7) | the config's `theme.fonts.sans: "system-ui"`, read as `font.family.sans` | Ruling 8. The named fallbacks go (see the config). |
| `--studio-mono` (33) | `ui-monospace, 'SF Mono', Menlo, Consolas, monospace` | 11 (7) | `font.family.mono` (`ui-monospace, monospace`) | The named fallbacks are lost; `ui-monospace` is SF Mono where the studio runs. |
| `--studio-text-s` (34) | 12px | 39 (14) | `font.size.sm` (13), through `typography.small` or `typography.label` | Ruling 9 cuts the studio's text from the ladder at 13, so its 12 gains 1 px and its two sizes become one (the density section says how). |
| `--studio-text-m` (35) | 13px | 16 (13) | the override `ins.font.size.md` = `{ins.quanta.fi.13}` | Ruling 9, the density section. |
| `--studio-hit` (36) | 28px | 16 (8) | the override `ins.size.control` = `{ins.quanta.lu.29}` | Ruling 9, the density section. Gains 1 px. |
| `--studio-bar` (37) | 40px | 2 (1) | no token: held for the app bar of batch A | The bar's height is the app bar's own (it holds the window's traffic lights); `index.html` and `src/main.js` repeat the 40 to paint the window before the script runs. Its nearest steps are lu.47 and fi.34, neither of which a role names; batch A decides whether the bar is `size.control` plus padding or a token of its own. |
| `--studio-shadow-1` (38) | — | 0 | dropped | Never read. |
| `--studio-shadow-2` (39) | two layers, 0.10 / 0.16 light, 0.40 / 0.50 dark | 4 (2) | `shadow.raised` | The shadow of a sheet. The kit's is lighter (0.09) and clears to none in the dark, where a sheet is told by its line; the studio's dark shadow is lost. |
| `--studio-ring` (40) | `2px solid` the accent | 12 (7) | `ring.color` and `ring.width` (2) | Exact in colour and width. The studio sets `outline-offset: 1px` beside it (line 69 and 14 more sites); the kit's `ring.outset` is 2, so the ring stands 1 px further out. |
| `--studio-fast` (41) | 120ms, 0 under reduced motion | 30 (8) | `motion.fast` (144) | 24 ms slower. The kit's elements answer `prefers-reduced-motion` themselves, so the studio's zeroing (line 45) goes with it. |
| `--studio-slow` (42) | 200ms, 0 under reduced motion | 2 (1) | `motion.medium` (233) | 33 ms slower; `motion.slow` is 377, too slow for a cover's fade. |
| `--studio-ease` (43) | `cubic-bezier(0.2, 0.8, 0.2, 1)` | 30 (8) | `motion.ease`, `cubic-bezier(0.25, 0.1, 0.25, 1)` | The studio's curve decelerates hard; the kit's is the CSS `ease`. The curve changes, and with it the feel of every hover. |

## The panes' own custom properties

Five panes and the harness page declare short names of their own. Most are aliases of the chrome's properties, kept so a pane's sheet reads `var(--ink)`; they go with the sheet, and the role they alias takes their place. The ones with values of their own are the warning, error and success colours, which the kit has as roles, and the values pane of the ADM2 provider, which carries a palette of its own, not the chrome's.

| Property | Declared in (line) | Value | Becomes | Why |
|---|---|---|---|---|
| `--ink` | `amendments-pane.js` (19), `structure/element.js` (21) | `var(--studio-text)` | `color.text.1` | An alias; dropped with the sheet. |
| `--muted` | `amendments-pane.js` (19), `structure/element.js` (21) | `var(--studio-text-2)` | `color.text.2` | An alias. |
| `--faint` | `amendments-pane.js` (19), `structure/element.js` (21) | `var(--studio-text-3)` | `color.text.2` (ruling 6) | An alias of the third grey. |
| `--line` | `amendments-pane.js` (19) | `var(--studio-line)` | `color.line` | An alias. |
| `--accent` | `amendments-pane.js` (19), `structure/element.js` (21) | `var(--studio-accent)` | `color.accent` | An alias. |
| `--wash` | `structure/element.js` (21) | `var(--studio-hover)` | `color.fill` | An alias of the hover fill. |
| `--guide` | `structure/element.js` (21) | `var(--studio-line)` | `tree.indent.borderInlineStartColor` (the line) | The tree's guide line is the tree element's own. |
| `--warn` | `amendments-pane.js` (19), `structure/element.js` (21), `components/store-inspector.js` (20), `resources/element.js` (16) | `light-dark(#8a5000, oklch(78% 0.13 70))` | `color.warn` | The same amber written four times; the kit's role takes it once. |
| `--err` | `components/store-inspector.js` (20) | `light-dark(#b3261e, oklch(72% 0.16 25))` | `color.danger` | A refused value. |
| `--ok` | `components/store-inspector.js` (20) | `light-dark(#3a8f5c, oklch(74% 0.13 150))` | `color.ok` | A synced value. |
| `--lvl` | `structure/element.js` (33, and `setProperty` at 232) | the depth of a row, a number | dropped | Geometry, not a look: the kit's tree indents a row by its nesting, so the depth need not be written. |
| `--depth` | `components/store-inspector.js` (`setProperty` at 215) | the depth of a scope, a number | dropped | Geometry, as `--lvl`. |
| `--vp-gap` | `components/studio-viewport.js` (23) | `${GAP}px`, GAP = 10 | dropped for the splitter's own width | The gap between panes is the splitter's hit area (batch B); the kit's `splitter` draws it. `DEFAULT_MIN` 160, `DEFAULT_SIZE` 280, `DEFAULT_MAIN_MIN` 62, `STEP` 16 and `BIG_STEP` 64 beside it are a pane's sizes and the keyboard's steps, behaviour, not look; `size.sideMin` (233), `size.measure.2` (322, once `size.side`) and `size.measure.3` (521, once `size.sideMax`) are the kit's for a side pane, should batch B take them. |
| `--pane` | `providers/adm2/variables-pane.js` (17) | `light-dark(#fcfcfa, oklch(18% 0.010 70))` | `color.surface` | The ADM2 values pane is a provider's own pane drawn with its own palette; it takes the chrome's roles like any pane. Its own palette is lost. |
| `--ink` | `providers/adm2/variables-pane.js` (17) | `light-dark(#1f1f1c, oklch(95% 0.002 70))` | `color.text.1` | As above. |
| `--muted` | `providers/adm2/variables-pane.js` (17) | `light-dark(#6b6b66, oklch(72% 0.007 70))` | `color.text.2` | As above. |
| `--faint` | `providers/adm2/variables-pane.js` (17) | `light-dark(#97978f, oklch(54% 0.009 70))` | `color.text.2`; `color.text.disabled` for its hints | As above. |
| `--line` | `providers/adm2/variables-pane.js` (17) | `light-dark(#e3e2dc, oklch(28% 0.010 70))` | `color.line` | As above. |
| `--field` | `providers/adm2/variables-pane.js` (17) | `light-dark(#fff, oklch(21% 0.010 70))` | `color.raised`, through `field` | A field's ground. |
| `--wash` | `providers/adm2/variables-pane.js` (17) | `light-dark(#f0efe9, oklch(24% 0.010 70))` | `color.fill`, through `tag` | The ground of a type's tag. |
| `--accent` | `providers/adm2/variables-pane.js` (17) | `light-dark(#2a58c5, oklch(80% 0.09 235))` | `color.accent` | A second blue; the studio's one accent takes it. |
| `--warn` | `providers/adm2/variables-pane.js` (17) | `light-dark(#9a5a00, oklch(76% 0.14 70))` | `color.warn` | A second amber. |
| `--sheet` | `components.html` (8) | `light-dark(#fff, #2b2b28)` | dropped | The harness page for `npm run viewport` is a test bench, not the studio's chrome; it keeps its own look. The six names below are the same. |
| `--backdrop` | `components.html` (8) | `light-dark(#e9e8e3, #1a1a18)` | dropped | The harness's. |
| `--ink` | `components.html` (8) | `light-dark(#1f1f1c, #e7e7e2)` | dropped | The harness's. |
| `--muted` | `components.html` (8) | `light-dark(#737370, #929289)` | dropped | The harness's. |
| `--line` | `components.html` (8) | `light-dark(#dddcd6, #3b3b36)` | dropped | The harness's. |
| `--mark` | `components.html` (8) | `light-dark(#2a58c5, #8fabff)` | dropped | The harness's. |

## Raw colours

These are written in a declaration, not through a property. Two families are not the chrome's and stay where they are: the document's own marks (the selection, the veneer, the caret in the pages, a spreadsheet's selected cell), which the document view draws on the paper the chrome never reaches, and the diff's and the editor's syntax colours, which mean something about the text and have no role in the kit.

| File (line) | Value | Becomes | Why |
|---|---|---|---|
| `index.html` (11, 12) | `#736f68`, and oklch 96.4 % / 23 % at hue 70 | `color.pasteboard` and `color.desk` | The window painted before the script runs, the desk and the bar's strip; they follow `--studio-desk` and `--studio-bg`. |
| `src/main.js` (87) | `#736f68` | `color.pasteboard` | The pasteboard again, written where the viewport is made; follows `--studio-desk`. |
| `app/main.js` (15, read at 150) | `#736f68` | `color.pasteboard` | The Electron window's `backgroundColor`, so the window is never white before the page paints; follows `--studio-desk`. The main process reads no stylesheet, so the built value is written here by hand, or read from the built sheet at build time. |
| `src/main.js` (96) | `#1a56db` | `color.accent` | The caret in the document; the studio's accent, through the brand lock. |
| `src/fragmented.js` (60) | `#1a56db` (caret, a selected cell's outline), `rgb(26 86 219 / .08)` (the cell's ground), `#fff` (a placeholder page), `rgb(0 0 0 / .3)` (the page's shadow) | the caret and the outline: `color.accent`; the rest dropped | The paged view draws on the paper, outside the chrome. The caret and the cell's outline are the accent and read it; the cell's wash, the page and its shadow are the document view's own. |
| `src/selection.js` (19) | `#b3d4fc` | dropped | The text selection in the document, the platform's own blue; the document's, not the chrome's. |
| `src/veneer.js` (30) | `rgb(255 196 0 / .38)` | dropped | The veneer's highlight on the document; the document's. |
| `src/markdown/render.js` (27) | `#cc0000` | `color.danger` | KaTeX's colour for a formula it cannot set, inside the Markdown pane's preview; a failure, so the danger role. |
| `src/markdown/changes.js` (18, 19, 21, 22) | eight oklch values: greens at hue 150 and reds at hue 25, two lightnesses each for light and dark | the added line's ground: `color.okTint`; the deleted line's: `color.dangerTint`; the stronger marks of a changed word: dropped | The diff's line grounds are the success and danger tints. The word-level marks inside them are stronger than any tint and have no role; batch H keeps them as the diff's own. |
| `src/source-pane/theme.js` (9 to 38) | two palettes for CodeMirror, light and dark: `bg`, `text`, `muted`, `faint`, `line`, `raised`, `accent`, `selection`, `warn` (`#8a5000`), `danger` (`#b3261e`), and the syntax colours `sage`, `slate`, `ember`, `pending` | `bg` → `color.surface`; `text` → `color.text.1`; `muted` and `faint` → `color.text.2`; `line` → `color.line`; `raised` → `color.raised`; `accent` → `color.accent`; `selection` → `color.accentTint`; `warn` → `color.warn`; `danger` → `color.danger`; `sage`, `slate`, `ember` and `pending` dropped | The editor's chrome reads the roles (batch G cuts the CodeMirror theme from `--ins-*`). The four syntax colours name kinds of Markdown, not states, and have no role; they stay the editor's own. |
| `src/toolbar.css` (72) | `oklch(22% 0.01 70 / .22)` | `color.shade` | The palette's backdrop. |
| `src/shortcuts.js` (64) | `rgb(0 0 0 / .25)` | `shadow.raised` | The dialog's shadow, through `dialogFloating.boxShadow`. |
| `src/components/store-inspector.js` (64) | `#fff` (the switch's knob), `oklch(0% 0 0 / .25)` (its shadow) | dropped for `switch` | The switch draws its own knob. |
| `src/chrome/studio-bar.js` (52) | `#fff` | `color.onAccent` | Text on the accent cover. |
| `src/providers/adm2/index.js` (32) | `#1a56db`, `#fff` | `color.accent`, `color.onAccent` | The provider's badge on the accent. |
| `src/providers/adm2/variables-pane.js` (25) | `light-dark(#3a8f5c, oklch(74% 0.15 150))` | `color.ok` | The synced dot. |
| `src/print/caster-print.js` (68) | `%238a857d` in a data URL | dropped for `field` | The select's drawn caret, a stroke in an SVG; the kit's field draws its own. |
| `src/amendments-pane.js` (292) | `#000000` | not a style | The value a colour input falls back to when a declaration has none; it is data, so it has no token. |

## Raw sizes, durations and type

Grouped by file, then by kind and value; "Lines" gives each site with its property. Where a group's sites differ in role, the answer names the lines. A value measured against the viewport or the text (`vh`, `vw`, `dvh`, `ch`, `em`, `rem` but for the popovers' bounds) is geometry, and a value of 1 to 3 px that nudges a mark into line is geometry too: neither is a step of the ladder, and the element the piece becomes draws its own. The few values the extractor cannot see, because a script computes them or they carry no unit, are given by hand after the table.

### `components.html`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 12 box-shadow, 16 border-bottom | `border.1`, the hairline: exact. |
| `3px` | border | 18 text-underline-offset | `border.2` (an underline offset reads the border family); loses 1 px: the ladder has no 3. |
| `2px` | ring | 20 outline | `ring.width` (2) in `ring.color`: exact. |
| `-2px` | ring-offset | 20 outline-offset | `ring.inset`: exact. |
| `1.4em` | size | 11 min-height | Dropped: geometry measured against the viewport or the text (em), not a step of the ladder; the element the piece becomes draws its own. |
| `560px` | size | 12 max-width | Dropped: the harness's sheet of paper, not the studio's chrome. |
| `.4em` | space | 13 margin, 14 margin | Dropped: geometry measured against the viewport or the text (em), not a step of the ladder; the element the piece becomes draws its own. |
| `1px` | space | 16 padding | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `1.2em` | space | 13 margin | Dropped: geometry measured against the viewport or the text (em), not a step of the ladder; the element the piece becomes draws its own. |
| `4px` | space | 16 padding | `space.1` (5); gains 1 px. |
| `10px` | space | 11 margin | `space.2` (8); loses 2 px. |
| `12px` | space | 19 padding | `space.3` (13); gains 1 px. |
| `16px` | space | 10 padding | `space.3` (13); loses 3 px. |
| `36px` | space | 12 padding | Dropped: the harness's sheet of paper, not the studio's chrome. |
| `40px` | space | 12 padding | Dropped: the harness's sheet of paper, not the studio's chrome. |
| `11px` | type | 11 font, 15 font-size, 19 font | Dropped: the harness's readout and source box, not the studio's chrome. |
| `12px` | type | 10 font | Dropped: the harness's pages label, not the studio's chrome. |
| `13px` | type | 12 font | Dropped: the harness's sheet of paper, not the studio's chrome. |

### `index.html`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `40px` | size | 11 background, 12 background | `--studio-bar` (40) written again, so the window is painted before the script: follows that row. |

### `src/amendments-pane.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `-1px` | border | 31 box-shadow | `border.1`, the hairline: exact. |
| `1px` | border | 42 border, 69 border, 74 border, 79 border | `border.1`, the hairline: exact. |
| `.06em` | letter-spacing | 27 letter-spacing | `font.letterSpacing.wide` (0.5 px) through `typography.caps`; the em becomes a fixed half pixel. |
| `-2px` | ring-offset | 33 outline-offset | `ring.inset`: exact. |
| `1px` | ring-offset | 78 outline-offset, 82 outline-offset | `ring.outset` (2); gains 1 px: the ladder has no 1 px offset. |
| `5ch` | size | 71 flex, 71 width | Dropped: geometry measured against the viewport or the text (ch), not a step of the ladder; the element the piece becomes draws its own. |
| `8ch` | size | 59 flex | Dropped: geometry measured against the viewport or the text (ch), not a step of the ladder; the element the piece becomes draws its own. |
| `9.5em` | size | 62 grid-template-columns | Dropped: geometry measured against the viewport or the text (em), not a step of the ladder; the element the piece becomes draws its own. |
| `22px` | size | 37 min-block-size, 38 width, 38 height | The chip and its remove button: `chips.chip` and `chips.chip.remove` (`size.icon`, 21; loses 1 px). |
| `24px` | size | 42 height, 75 height | `size.control`; under the studio's partial 29 (gains 5 px). |
| `32px` | size | 27 height | The group heading's band: `size.control` (29 under the partial); loses 3 px. Its type reads `typography.caps`. |
| `44px` | size | 74 width | Dropped: the colour input's width, geometry of the property row (batch C/E). |
| `2px` | space | 62 padding, 74 padding | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `4px` | space | 36 gap, 65 gap | `space.1` (5); gains 1 px. |
| `5px` | space | 50 padding | `space.1` (5); exact. |
| `6px` | space | 27 padding-bottom, 30 gap, 62 gap, 69 padding, 75 padding | `space.1` (5); loses 1 px. |
| `8px` | space | 30 gap | `space.2` (8); exact. |
| `11px` | type | 27 font-size, 37 font | `font.size.xs` (11); exact. |
| `13px` | type | 38 font | The chip's remove mark (×): `chips.chip.remove`, which draws the icon `x` at `size.icon`. |
| `16px` | type | 37 font | A line height of 16 px under 11 px type: `font.lineHeight.normal` (1.5, 16.5 px). |

### `src/chrome/studio-bar.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 12 border-block-end, 37 border-inline-end | `border.1`, the hairline: exact. |
| `0s` | duration | 52 transition | Dropped: the cover's `visibility` flip after its fade, zero by design. |
| `0.02em` | letter-spacing | 52 letter-spacing | `font.letterSpacing.normal` (0); loses a trace of tracking on the cover's line. |
| `0.04em` | letter-spacing | 41 letter-spacing | `font.letterSpacing.normal` (0); loses a trace of tracking on the chord's keys. |
| `1px` | ring-offset | 27 outline-offset, 49 outline-offset | `ring.outset` (2); gains 1 px: the ladder has no 1 px offset. |
| `14px` | size | 37 line-height | Dropped: a line height in px for a one-line readout; `typography.small`'s own line height. |
| `52vw` | size | 22 max-inline-size | Dropped: geometry measured against the viewport or the text (vw), not a step of the ladder; the element the piece becomes draws its own. |
| `560px` | size | 22 max-inline-size | `size.measure.3` (521) for the title's bound; loses 39 px. Batch A's app bar names it. |
| `2px` | space | 22 gap, 41 margin-inline-start | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `5px` | space | 45 gap | The print button's gap between picture and word: `button.gap`, `space.2` (8) in the kit; gains 3 px. |
| `6px` | space | 22 padding, 31 margin-inline-start | `space.1` (5); loses 1 px. |
| `10px` | space | 22 padding | The title chooser's start padding: `space.2` (8); loses 2 px. Batch A's app bar names it. |
| `70px` | space | 14 padding-inline-start | Dropped: the room for macOS's traffic lights, the platform's; batch A gives the app bar the Window Controls Overlay inset. |
| `12px` | type | 24 font-size | The title chooser's chevron: the icon `chevron-down` at `font.size.icon` (21), or the small step `font.size.sm` (13); batch A decides. |
| `18px` | type | 46 font | `font.size.icon` (21) through `typography.icon`; gains 3 px. |

### `src/chrome/tokens.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 73 border, 78 border, 80 border-block-end | `border.1`, the hairline: exact. |
| `2px` | border | 78 border-block-end-width | No kbd element yet (batch J): `border.2` for the keycap's lower edge: exact. |
| `2px` | radius | 71 border-radius | The segmented group's outer radius (`segmented`), `radius.1`; the studio's "inner radius plus padding" is not kept. |
| `4px` | radius | 78 border-radius | No kbd element yet (batch J): `radius.1` (8) nearest of the ladder, or `radius.0`; 4 has no step. |
| `1px` | ring-offset | 69 outline-offset | `ring.outset` (2); gains 1 px: the ladder has no 1 px offset. |
| `1px` | size | 58 width, 58 height | Dropped: geometry (a hairline drawn as a box, or the visually hidden pattern); a hairline becomes `border.1`. |
| `1em` | size | 60 inline-size, 60 block-size | Dropped: geometry measured against the viewport or the text (em), not a step of the ladder; the element the piece becomes draws its own. |
| `18px` | size | 78 min-inline-size, 78 block-size | No kbd element yet (batch J): the keycap's 18 px has no step; nearest fi.21, which no role names. |
| `22px` | size | 76 block-size | The chip (`chips.chip`, or `tag` for a value that is not removed): its height follows its type and padding, and has no token. |
| `36px` | size | 80 block-size | `size.control` (ruling 12: the pane head is the control height); 29 under the partial, loses 7 px. |
| `-1px` | space | 58 margin | Dropped: geometry, a negative margin that pulls a hairline or a caret into line. |
| `2px` | space | 71 gap, 71 padding | The segmented group (`segmented`): its own gap and padding, `space.0` and the option's; the 2 px quantum has no role. |
| `4px` | space | 78 padding | No kbd element yet (batch J): `space.1` (5) nearest; gains 1 px. |
| `5px` | space | 63 padding | The icon button: `iconButton.inlineSize` is `size.control`, so it is square at 29 under the partial and has no padding of its own; the 5 px goes. |
| `11px` | type | 78 font | No kbd element yet (batch J): `font.size.xs` (11) in the monospace face: exact. |
| `18px` | type | 60 font | `font.size.icon` (21) through `typography.icon` on `<ins-icon>`; gains 3 px. The studio prefix's icon element replaces `[data-icon]`. |

### `src/components/store-inspector.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 32 border-top, 57 border, 64 box-shadow | `border.1`, the hairline: exact. |
| `1.5px` | border | 78 border-right, 78 border-bottom | Dropped: a chevron or mark drawn in CSS strokes; it becomes an icon (studio-icons.md), drawn at `border.icon` (1.5). |
| `2px` | border | 47 text-underline-offset, 64 box-shadow, 82 border-left | Line 82, the list's start rule: `border.2`, exact; line 64, the knob's shadow (the `switch`'s own); line 47, an underline offset, `border.2`, exact. |
| `.05em` | letter-spacing | 85 letter-spacing | `font.letterSpacing.wide` (0.5 px) through `typography.caps`; the em becomes a fixed half pixel. |
| `12px` | motion-offset | 66 transform | The switch knob's travel, drawn by `switch`; dropped. |
| `1px` | other | 27 vertical-align | Dropped: the status dot's nudge onto the text's middle, geometry. |
| `2px` | radius | 84 border-radius | `radius.0`: a mark this small reads square; loses 2 px of rounding. |
| `3px` | radius | 72 border-radius | `radius.0`: a mark this small reads square; loses 3 px of rounding. |
| `9px` | radius | 63 border-radius | `radius.round`: half the 18 px track, a pill. |
| `-1px` | ring-offset | 60 outline-offset | `ring.inset` (−2); the ring moves 1 px further in. |
| `1px` | ring-offset | 72 outline-offset | `ring.outset` (2); gains 1 px: the ladder has no 1 px offset. |
| `2px` | ring-offset | 67 outline-offset | `ring.outset`: exact. |
| `1px` | size | 34 width | Dropped: geometry (a hairline drawn as a box, or the visually hidden pattern); a hairline becomes `border.1`. |
| `4px` | size | 78 width, 78 height | Dropped: a chevron drawn in CSS strokes; it becomes the icon `chevron-right`. |
| `6px` | size | 27 width, 27 height | `size.dot` (8); gains 2 px. |
| `14px` | size | 64 width, 64 height | The switch's knob: drawn by `switch` from its own block size; dropped. |
| `18px` | size | 63 height | The switch: `switch.blockSize`, `size.box` (16); loses 2 px. |
| `30px` | size | 63 width | The switch: `switch.inlineSize`, `size.track` (29); loses 1 px. |
| `32px` | size | 35 height | The scope heading's band: `size.control` (29 under the partial); loses 3 px. |
| `84px` | size | 54 grid-template-columns | Dropped: the key column's floor, geometry of the property rows (batch C, `properties`). |
| `1px` | space | 78 margin, 78 margin | Dropped: the CSS chevron's margin; the icon `chevron-right` replaces it. |
| `2px` | space | 64 top, 64 left, 82 margin, 84 padding | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `3px` | space | 34 left, 83 padding | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `4px` | space | 85 margin-right | `space.1` (5); gains 1 px. |
| `5px` | space | 63 margin | `space.1` (5); exact. |
| `6px` | space | 27 margin-right, 35 gap, 40 padding, 43 gap, 45 margin-left, 47 margin-left | `space.1` (5); loses 1 px. |
| `7px` | space | 78 margin | Dropped: the CSS chevron's margin; the icon `chevron-right` replaces it. |
| `14px` | space | 32 padding, 34 left | The indent of a scope's depth (lines 32 and 34): `tree.indent.paddingInlineStart`, `space.2` (8), or `space.3` (13) nearest; batch C names it. |
| `10px` | type | 85 font-size | `font.size.xs` (11) through `typography.caps` for an upper-case kind; gains 1 px. |

### `src/components/studio-viewport.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 29 border | `border.1`, the hairline: exact. |
| `1px` | radius | 36 border-radius, 45 border-radius | `radius.0`: a mark this small reads square; loses 1 px of rounding. |
| `2px` | radius | 40 border-radius | `radius.0`: a mark this small reads square; loses 2 px of rounding. |
| `2px` | size | 36 width, 45 width | The splitter's and the drop mark's width: `border.2`, the kit's mark width; exact. |
| `4px` | size | 40 height | The reorder grip's bar thickness (batch B): geometry the splitter draws. |
| `28px` | size | 40 width | The reorder grip's bar (batch B, `splitter`): geometry the splitter draws. |
| `40px` | size | 36 height, 39 width | The splitter's lit bar and the grip's hit box (batch B, `splitter`): geometry the splitter draws. |
| `64px` | size | 38 height | The splitter's lit bar while dragged (batch B, `splitter`): geometry. |
| `100dvh` | size | 23 height | Dropped: the viewport fills the window, geometry of `insufferable-shell`. |
| `-20px` | space | 39 margin-left | Dropped: centres the grip on its point, geometry. |
| `-1px` | space | 45 margin-left | Dropped: geometry, a negative margin that pulls a hairline or a caret into line. |

### `src/fragmented.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 60 box-shadow | Dropped: part of the page's shadow, the document view's. |
| `2px` | ring | 60 outline | Dropped: a selected spreadsheet cell inside the pages, the document's mark, not the chrome's ring. |
| `-2px` | ring-offset | 60 outline-offset | Dropped: a selected spreadsheet cell inside the pages, the document's mark. |
| `4px` | shadow | 60 box-shadow | Dropped: the page's own shadow on the pasteboard, the document view's (ruling 5: paper is told by its edge or its shadow, which is the app's). |
| `24px` | space | 60 gap | Dropped: the gap between pages on the pasteboard is the document view's, not the chrome's (the pages are light DOM, outside the shadow root). |

### `src/main.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `40px` | size | 82 height | `--studio-bar` (40) written again: follows that row. |
| `100dvh` | size | 82 height | Dropped: geometry measured against the viewport or the text (dvh), not a step of the ladder; the element the piece becomes draws its own. |
| `24px` | space | 87 padding | `space.4` (21) for the pages' margin on the pasteboard; loses 3 px. The pasteboard is the studio's own, so a value of its own sheet may keep 24. |
| `40px` | space | 82 margin-top | `--studio-bar` (40) written again: follows that row. |

### `src/markdown/changes.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 15 border-top | `border.1`, the hairline: exact. |
| `2px` | radius | 21 border-radius, 22 border-radius | `radius.0`: a mark this small reads square; loses 2 px of rounding. |
| `13px` | type | 12 font | `typography.code`, `font.size.sm` (13) in `font.family.mono`: exact. The diff's text (batch H). |

### `src/markdown/pane.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `2px` | radius | 38 borderRadius | `radius.0`: the written stretch's mark reads square; loses 2 px of rounding. |
| `13px` | type | 36 fontSize | `typography.code`, `font.size.sm` (13) in `font.family.mono`: exact. The editor's text (batch G). |

### `src/markdown/render.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `-10000px` | space | 41 left | Dropped: an off-screen box for Mermaid to measure in, not a look. |

### `src/print/caster-print.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 50 border, 62 border, 73 border, 84 border-top, 95 border-top, 102 border-top | `border.1`, the hairline: exact. |
| `3px` | border | 81 text-underline-offset, 107 text-underline-offset | `border.2` (an underline offset reads the border family); loses 1 px: the ladder has no 3. |
| `-4px` | motion-offset | 51 translate | Dropped: the popover's drop from its button; `popover` opens its own way. |
| `2px` | radius | 97 border-radius, 111 border-radius, 112 border-radius | `radius.0`: a mark this small reads square; loses 2 px of rounding. |
| `3px` | radius | 106 border-radius | `radius.0`: a mark this small reads square; loses 3 px of rounding. |
| `1px` | ring-offset | 64 outline-offset | `ring.outset` (2); gains 1 px: the ladder has no 1 px offset. |
| `1.45em` | size | 96 min-height | Dropped: geometry measured against the viewport or the text (em), not a step of the ladder; the element the piece becomes draws its own. |
| `4px` | size | 97 height, 111 height | The progress and timing bars: `progress.blockSize`, `size.dot` (8); gains 4 px. |
| `6px` | size | 68 background-size | Dropped: the select's drawn caret, the platform's or `field`'s own. |
| `8px` | size | 68 background-position | Dropped: the select's drawn caret, the platform's or `field`'s own. |
| `10px` | size | 68 background-size | Dropped: the select's drawn caret, the platform's or `field`'s own. |
| `13em` | size | 68 max-width | Dropped: geometry measured against the viewport or the text (em), not a step of the ladder; the element the piece becomes draws its own. |
| `16px` | size | 70 width, 70 height, 71 grid-template-columns | `size.box` (16) for the checkbox (`checkbox`): exact. |
| `18px` | size | 88 inline-size | The disclosure's chevron box: `size.icon` (21); gains 3 px. `disclosure` draws it. |
| `22px` | size | 109 block-size | A claim of the result: `tag`, whose height follows its type and padding. |
| `32px` | size | 77 block-size | The primary button: `button.solid` at `size.control`, 29 under the partial; loses 3 px. The studio's primary is taller than its other buttons; the kit's is not. |
| `34vh` | size | 90 max-height | Dropped: geometry measured against the viewport or the text (vh), not a step of the ladder; the element the piece becomes draws its own. |
| `96px` | size | 77 min-inline-size | Dropped: the primary button's floor; the kit's button has no minimum width. |
| `-6px` | space | 85 margin-inline | Dropped: geometry, a placement of the box, not a space between things. |
| `1px` | space | 61 margin-top, 72 margin-top, 91 gap | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `2px` | space | 71 gap, 81 padding, 85 gap, 90 padding, 90 padding | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `4px` | space | 58 padding-block-start, 85 padding-inline, 110 gap | `space.1` (5); gains 1 px. |
| `6px` | space | 85 padding-inline, 100 gap, 108 gap, 118 margin | `space.1` (5); loses 1 px. |
| `10px` | space | 122 padding | `space.2` (8); loses 2 px. |
| `24px` | space | 68 padding-inline-end | Dropped: room for the select's drawn caret; `field` holds its own. |
| `11px` | type | 93 font | `font.size.xs` (11); exact. |
| `12px` | type | 122 font | The refusal's monospace block: `typography.code` (13); gains 1 px, as every 12 the studio wrote (ruling 9). |
| `14px` | type | 88 font | The disclosure's chevron (`caret-right`): `font.size.icon` (21) through `typography.icon`; gains 7 px. `disclosure` draws it. |

### `src/print/dock.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `16px` | size | 83 width | Dropped: the window's margin, geometry. |
| `54px` | size | 83 max-height | Dropped: the bar and two margins, geometry. |
| `100vw` | size | 83 width | Dropped: geometry measured against the viewport or the text (vw), not a step of the ladder; the element the piece becomes draws its own. |
| `100vh` | size | 83 max-height | Dropped: geometry measured against the viewport or the text (vh), not a step of the ladder; the element the piece becomes draws its own. |
| `380px` | size | 83 width | `size.measure.2` (322) as the print popover's width; loses 58 px. Or `size.measure.3` (521), `popover.maxInlineSize`; batch I names it. |
| `8px` | space | 83 right | Dropped: the popover's place at the window's edge; batch I anchors it. |
| `46px` | space | 83 top | Dropped: the popover's place under the bar (40 + 6); a native anchored popover (batch I) places itself. |

### `src/providers/adm2/index.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `4px` | radius | 32 border-radius | Dropped: a provider's debug badge, not the chrome. |
| `4px` | space | 32 padding | Dropped: a provider's debug badge, not the chrome. |
| `8px` | space | 32 bottom, 32 padding | Dropped: a provider's debug badge, not the chrome; it can take `tag` if it stays. |
| `12px` | type | 32 font | Dropped: a provider's debug badge, not the chrome. |

### `src/providers/adm2/variables-pane.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 26 border-top, 34 border | `border.1`, the hairline: exact. |
| `4px` | radius | 29 border-radius | `radius.1` (8); gains 4 px: a control's corner. |
| `5px` | radius | 34 border-radius | `radius.1` (8); gains 3 px: a control's corner. |
| `2px` | ring | 36 outline | `ring.width` (2) in `ring.color`, the accent whole, not at 45 %: exact width. |
| `6px` | size | 23 width, 23 height | `size.dot` (8) for the sync dot; gains 2 px. |
| `64px` | size | 30 grid-template-columns | Dropped: the key column's floor, geometry of the property rows (batch C, `properties`). |
| `2px` | space | 30 padding | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `3px` | space | 30 gap | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `4px` | space | 27 margin, 34 padding | `space.1` (5); gains 1 px. |
| `5px` | space | 31 padding-top | `space.1` (5); exact. |
| `6px` | space | 23 margin-right, 26 padding, 27 gap, 29 padding | `space.1` (5); loses 1 px. |
| `8px` | space | 20 gap, 20 padding, 30 gap, 34 padding | `space.2` (8); exact. |
| `10px` | space | 26 padding, 33 margin-left | `space.2` (8); loses 2 px. |
| `12px` | space | 20 padding | `space.3` (13); gains 1 px. |
| `14px` | space | 20 padding, 26 padding | `space.3` (13); loses 1 px. |
| `56px` | space | 19 padding-bottom | Dropped: room below the last field, geometry of the pane's scroll. |
| `10.5px` | type | 38 font-size | `font.size.xs` (11); gains 0.5 px. |
| `11px` | type | 22 font-size, 28 font, 29 font-size, 31 font-size, 37 font-size | `font.size.xs` (11); exact. |
| `11.5px` | type | 27 font-size | `font.size.xs` (11); loses 0.5 px. |
| `12px` | type | 17 font | The pane's body text: `font.size.sm` (13) through `typography.small`; gains 1 px (ruling 9). |
| `13px` | type | 21 font-size | The pane's name: `pane.head.title.font`, `typography.label` (13): exact. |

### `src/resources/element.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `.06em` | letter-spacing | 25 letter-spacing | `font.letterSpacing.wide` (0.5 px) through `typography.caps`; the em becomes a fixed half pixel. |
| `1px` | ring-offset | 43 outline-offset | `ring.outset` (2); gains 1 px: the ladder has no 1 px offset. |
| `1.5px` | shadow | 37 box-shadow, 38 box-shadow | `border.1`, a ring drawn round a status dot; loses 0.5 px. |
| `7px` | size | 36 width, 36 height | `size.dot` (8); gains 1 px. |
| `22px` | size | 41 block-size | A count in a row (`count` or a plain `button`): `size.control` if it is a button, 29 under the partial; else its type and padding give its height. |
| `28px` | size | 25 height | The group heading's band: `size.control` (29 under the partial); gains 1 px. Its type reads `typography.caps`. |
| `6px` | space | 25 padding | `space.1` (5); loses 1 px. |
| `11px` | type | 25 font-size, 35 font | `font.size.xs` (11); exact. |
| `16px` | type | 35 font | A line height of 16 px under 11 px type: `font.lineHeight.normal` (1.5, 16.5 px). |

### `src/sheet-pane.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `13px` | other | 20 overflow | `typography.code`, `font.size.sm` (13) in `font.family.mono`: exact. The editor's text (batch G). |

### `src/shortcuts.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 16 border | `border.1`, the hairline: exact. |
| `2px` | border | 16 border-bottom-width | No kbd element yet (batch J): `border.2` for the keycap's lower edge: exact. |
| `0.06em` | letter-spacing | 12 letter-spacing | `font.letterSpacing.wide` (0.5 px) through `typography.caps`; the em becomes a fixed half pixel. |
| `0.1em` | letter-spacing | 16 letter-spacing | No kbd element yet (batch J): `font.letterSpacing.wide` (0.5 px); the em becomes a fixed half pixel. |
| `5px` | radius | 16 border-radius | No kbd element yet (batch J): `radius.1` (8) nearest; gains 3 px. |
| `14px` | radius | 64 border-radius | The dialog: `dialog.borderRadius`, `radius.2` (13); loses 1 px. |
| `12px` | shadow | 64 box-shadow | The dialog's shadow: `dialogFloating.boxShadow`, `shadow.raised`, the whole shadow. |
| `32px` | shadow | 64 box-shadow | The dialog's shadow: `dialogFloating.boxShadow`, `shadow.raised`, the whole shadow. |
| `80vh` | size | 64 max-height | Dropped: geometry measured against the viewport or the text (vh), not a step of the ladder; the element the piece becomes draws its own. |
| `90vw` | size | 64 width | Dropped: geometry measured against the viewport or the text (vw), not a step of the ladder; the element the piece becomes draws its own. |
| `520px` | size | 64 width | The dialog's width: `dialog.inlineSize`, `size.measure.3` (521); gains 1 px. |
| `2px` | space | 13 gap | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `3px` | space | 16 padding | No kbd element yet (batch J): the keycap's block padding; dropped as geometry. |
| `6px` | space | 16 padding | No kbd element yet (batch J): `space.1` (5); loses 1 px. |
| `20px` | space | 9 padding | The dialog's padding: `dialog.padding`, `space.5` (34) in the kit, or `space.4` (21) nearest; the dialog's own token decides. |
| `24px` | space | 9 padding | The dialog's padding: `dialog.padding`, `space.5` (34) in the kit, or `space.4` (21) nearest; the dialog's own token decides. |
| `11px` | type | 16 font | No kbd element yet (batch J): `font.size.xs` (11): exact. |
| `15px` | type | 11 font-size | The dialog's title: the dialog header's heading, `typography.heading` (21) in the kit; by the ladder `font.size.sm` (13) is nearest. |

### `src/source-pane/element.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 14 border-top | `border.1`, the hairline: exact. |
| `24px` | size | 14 height | The pane's status line (batch G): no token of its own; `size.control`, 29 under the partial, or its type's line; open for batch G. |
| `23px` | type | 14 font | A line height that centres one line in the 24 px status bar: geometry; dropped with the bar's height. |

### `src/source-pane/follow.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `4px` | space | 6 gap | `space.1` (5); gains 1 px. |

### `src/source-pane/pane.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `13px` | type | 39 fontSize | `typography.code`, `font.size.sm` (13) in `font.family.mono`: exact. The editor's text (batch G). |

### `src/source-pane/theme.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 54 border | `border.1`, the hairline: exact. |
| `2px` | border | 48 borderLeftWidth | The caret's width: `border.2`, exact. |
| `6px` | radius | 54 borderRadius | The editor's tooltip: `radius.1` (8); gains 2 px, as `popover`'s is `radius.2`. |
| `1px` | ring | 53 outline | `border.1`: a mark, not a focus ring; exact. |
| `8px` | space | 46 padding | `space.2` (8): exact. The CodeMirror theme cut from `--ins-*` (batch G) reads it. |
| `12px` | space | 47 padding | `space.3` (13); gains 1 px. |

### `src/structure/element.js`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1.5px` | border | 41 border-right, 41 border-bottom | Dropped: a chevron or mark drawn in CSS strokes; it becomes an icon (studio-icons.md), drawn at `border.icon` (1.5). |
| `2px` | border | 36 box-shadow, 53 text-underline-offset | `border.2` (an underline offset reads the border family): exact. |
| `3px` | border | 54 text-underline-offset | `border.2` (an underline offset reads the border family); loses 1 px: the ladder has no 3. |
| `0s` | duration | 75 transition, 76 transition-delay | Dropped: zero is no duration (a reduced-motion zeroing or a `visibility` flip); the kit's own elements answer reduced motion. |
| `.18s` | duration | 73 transition, 75 transition | `motion.fast` (144); 180 ms becomes 144. The fold's motion is batch D's. |
| `1px` | radius | 38 border-radius | `radius.0`: a mark this small reads square; loses 1 px of rounding. |
| `3px` | radius | 40 border-radius | `radius.0`: a mark this small reads square; loses 3 px of rounding. |
| `4px` | radius | 67 border-radius | `radius.1` (8); gains 4 px: a control's corner. |
| `1px` | size | 77 width | Dropped: geometry (a hairline drawn as a box, or the visually hidden pattern); a hairline becomes `border.1`. |
| `2px` | size | 38 width | The selection bar's width: `border.2`, the kit's mark width; exact. |
| `3px` | size | 43 width, 43 height | `size.dot` (8); gains 5 px. |
| `4.5px` | size | 41 width, 41 height | `size.dot` (8); gains 3.5 px. |
| `5ch` | size | 67 min-width | Dropped: geometry measured against the viewport or the text (ch), not a step of the ladder; the element the piece becomes draws its own. |
| `12ch` | size | 60 min-width | Dropped: geometry measured against the viewport or the text (ch), not a step of the ladder; the element the piece becomes draws its own. |
| `16px` | size | 40 width, 40 height, 70 min-width | The twisty's box and the count's floor: `size.box` (16), exact; the twisty becomes the icon `chevron-right`. |
| `18ch` | size | 63 max-width | Dropped: geometry measured against the viewport or the text (ch), not a step of the ladder; the element the piece becomes draws its own. |
| `2px` | space | 27 gap | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `3px` | space | 38 top, 38 bottom | Dropped: the selection bar's inset from the row's ends, geometry of the tree's current mark (batch D). |
| `5px` | space | 57 gap, 67 padding | `space.1` (5); exact. |
| `6px` | space | 34 gap, 34 padding, 77 left | Line 34: the row's gap and start padding, `tree.row.gap` and `tree.row.paddingInline` (`space.2`); line 77: the guide line's place, geometry. |
| `8px` | space | 77 left | The guide line's place under the twisty: geometry of `tree.indent`. |
| `14px` | space | 34 padding, 77 left | The indent of a level (lines 34 and 77): `tree.indent.paddingInlineStart`, `space.2` (8) in the kit; loses 6 px a level. |
| `10.5px` | type | 63 font | `font.size.xs` (11); gains 0.5 px. |
| `11px` | type | 45 font-size, 70 font-size | `font.size.xs` (11); exact. |
| `16px` | type | 63 font | A line height of 16 px under 10.5 px type: `font.lineHeight.normal` (1.5). |

### `src/toolbar.css`

| Value | Kind | Lines (property) | Becomes |
|---|---|---|---|
| `1px` | border | 5 border, 45 border, 70 border, 74 border-bottom, 96 border | `border.1`, the hairline: exact. |
| `2px` | border | 96 border-bottom-width | No kbd element yet (batch J): `border.2` for the keycap's lower edge: exact. |
| `0.1em` | letter-spacing | 96 letter-spacing | No kbd element yet (batch J): `font.letterSpacing.wide` (0.5 px); the em becomes a fixed half pixel. |
| `6px` | motion-offset | 71 translate | Dropped: the palette's rise into place; the kit's dialog opens its own way. |
| `5px` | radius | 96 border-radius | No kbd element yet (batch J): `radius.1` (8) nearest; gains 3 px. |
| `1px` | ring-offset | 33 outline-offset | `ring.outset` (2); gains 1 px: the ladder has no 1 px offset. |
| `1px` | size | 42 width | Dropped: geometry (a hairline drawn as a box, or the visually hidden pattern); a hairline becomes `border.1`. |
| `10rem` | size | 48 min-width | `size.measure.1` (199) as the popover list's floor; gains 39 px. |
| `20rem` | size | 45 max-width | `size.measure.2` (322) as the popover's bound; gains 2 px. |
| `20px` | size | 96 min-width, 96 height | No kbd element yet (batch J): the chord chip's 20 px; `font.size.xs` text with `space.1` padding gives the kit its own height. |
| `30px` | size | 39 height | `size.control`; under the studio's partial 29 (loses 1 px). |
| `32px` | size | 84 height | `size.control`; under the studio's partial 29 (loses 3 px). |
| `50px` | size | 74 height, 78 height | The palette's query box (batch J): no step at 50; `size.control` if it is a field (29 under the partial), else lu.47 nearest, which no role names. Open for batch J. |
| `66vh` | size | 78 height | Dropped: geometry measured against the viewport or the text (vh), not a step of the ladder; the element the piece becomes draws its own. |
| `92vw` | size | 70 width | Dropped: geometry measured against the viewport or the text (vw), not a step of the ladder; the element the piece becomes draws its own. |
| `400px` | size | 78 height | `size.measure.2` (322) for the palette's list; loses 78 px. Batch J may prefer `size.measure.3` (521). |
| `560px` | size | 70 width | `size.measure.3` (521); loses 39 px. |
| `-1px` | space | 40 margin-inline | Dropped: geometry, a negative margin that pulls a hairline or a caret into line. |
| `1px` | space | 47 gap | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `2px` | space | 5 gap | Dropped: geometry; the ladder's first space is 5 and the quantum fi.2 has no role. The element the piece becomes keeps its own spacing. |
| `3px` | space | 42 margin | The separator's margin: `divider` inside `toolbar` draws its own; dropped. |
| `4px` | space | 80 padding | `space.1` (5); gains 1 px. |
| `5px` | space | 15 padding, 42 margin | Line 15: as the bar's `.btn`, the icon button, square at `iconButton.inlineSize` (`size.control`); line 42: the separator's margin, `toolbar` draws its own divider (`divider`). |
| `6px` | space | 38 gap, 38 padding-inline, 78 padding, 78 scroll-padding-block, 79 margin-top, 96 padding | `space.1` (5); loses 1 px. Line 96 is the chord chip (batch J). |
| `8px` | space | 80 padding | `space.2` (8); exact. |
| `10px` | space | 80 padding, 84 gap, 85 left, 92 left | `space.2` (8); loses 2 px. Lines 85 and 92 place the picture in a palette row (geometry of batch J). |
| `14vh` | space | 70 inset | Dropped: the palette's place in the window, the dialog's geometry (batch J). |
| `36px` | space | 84 padding | Dropped: room held for the picture before a row's words in the palette (batch J), a sum (10 + 18 + 8), not a step. |
| `11px` | type | 96 font | No kbd element yet (batch J): `font.size.xs` (11): exact. |
| `12px` | type | 40 font-size | The face's caret, the icon `caret-down` (`marks.js` 19): an icon, not text, so it takes the same answer as the title chooser's chevron (`src/chrome/studio-bar.js` 24): `font.size.icon` (21) through `typography.icon`, or the small step `font.size.sm` (13); batch A decides both together. |
| `15px` | type | 74 font | The palette's query (batch J): `font.size.sm`/`md`, 13 under the partial; loses 2 px. Or `font.size.lg` (18) if the query stays larger than the rows. |
| `18px` | type | 56 font-size, 92 font | `font.size.icon` (21) through `typography.icon`; gains 3 px. |

### Given by hand

| File (line) | Value | Becomes | Why |
|---|---|---|---|
| `src/chrome/tokens.js` (55) | line height `1.35` | `font.lineHeight.snug` (1.2) for a control's one line, `font.lineHeight.normal` (1.5) for running text | The studio uses one line height for both; the kit's typography styles carry their own. |
| `src/chrome/tokens.js` (68) | `opacity: 0.4` on a disabled button | `button.disabled.color`, the disabled grey (`color.text.3` at the ground, `color.text.disabled` once ruling 6 is carried out) | The kit greys a disabled control by its colour, not by fading it. |
| `src/providers/adm2/variables-pane.js` (173) | `scrollHeight + 2` px | dropped | A text area grown to its content, plus its two border pixels: geometry, computed. |
| `src/print/caster-print.js` (342) | `FRAME_SIZE`, 1200 × 1600 px | dropped | The hidden frame Caster measures the print in; it is never seen. |
| `src/components/studio-viewport.js` | `GAP` 10 and the pane sizes | see `--vp-gap` above | |
| `src/components/studio-viewport.js` (154) | `duration: 180, easing: 'ease-out'` in an `animate()` call | `motion.fast` (144) and `motion.ease` | The panes slide into place when they are reordered; 180 ms becomes 144, as the structure pane's `.18s`, and `ease-out` becomes the kit's curve. The call already skips under reduced motion. A script cannot read a token directly: it reads the custom property with `getComputedStyle`, or batch B's `splitter` takes the slide over. |

## The studio's density

The studio is denser than the kit: its controls are 28 px high where the kit's are 34, and its text is 13 px for a control and 12 px beside it where the kit reads 16 and 13. Ruling 9 makes density an app partial: the studio overrides two tokens in its own token file, and each override is a step of the ladder, so the studio stays on the kit's grid and loses only what the nearest step does not hold. Every other element follows from the two, since the kit's elements read them and not a size of their own.

### The control height: 29 px, `lu.29`

The studio's `--studio-hit` is 28 px. The steps of the ladder near it are `fi.21`, `lu.29` and `fi.34`; `lu.29` is 1.8125 rem, which is 29 px exactly at the root's 16 px. The studio's 28 is the step's 29 less a pixel, so each of its controls grows by 1 px and nothing else is lost. The kit's own `size.track` (a switch's width) is already `lu.29`, so the studio's controls and the switch are then one measure.

`ins.size.control` is read by the button (`button.minBlockSize` and the icon button's `iconButton.inlineSize`, so an icon button stays square), the field (`field.minBlockSize`), the avatar, the calendar's day, the pagination's item, the skeleton's circle and the pane head (`pane.head.minBlockSize`). The last is ruling 12: the pane head is the control height, so the studio's 36 px pane head becomes 29 and loses 7 px. That is the one large change the override brings, and it is the ruling's choice, not the ladder's.

### The text size: 13 px, `fi.13`

The studio's `--studio-text-m` is 13 px and its `--studio-text-s` 12. The ladder's step at 13 is `fi.13`, 0.8125 rem, 13 px exactly; the steps around it are `lu.11` and `lu.18`, so 12 has no step of its own and is 1 px from 13 and 1 px from 11. Ruling 9 takes 13 for it ("13 for its 12"), so the studio's two sizes become one.

The override is `ins.font.size.md`, not `sm`. The kit's controls read their text in two ways: the button, the tabs, the menu, the segmented group, the pane head's title and a field's label read `typography.label`, which is `font.size.sm`, already `fi.13`; the field's input, the choice, the tree's row, the table, the calendar, the breadcrumb, the pagination, the choices and the page read `typography.body`, which is `font.size.md`, 16 px. Setting `md` to `fi.13` brings the second kind down to the first, so every control in the studio reads 13 px. Under the partial `md` and `sm` are one size, which is the studio's design and not a loss: its text was never more than 13. What is lost is the 12, wherever the studio wrote it small (the tallies, the chips, the tree's rows, the property rows): those grow by 1 px.

The steps that stay the kit's are `xs` (11, the caps and the captions) and everything above `md`: `lg` 18, `xl` 21 (a dialog's heading), `xxl` 29 and the display size. The studio uses none of the larger ones in its chrome but the shortcuts dialog's 15 px title, which becomes a heading of the kit.

### The studio's token file

The two overrides are the whole of `studio.tokens.json`, beside the config; they use the paths of the kit's own files, as the example app's `shape.tokens.json` does. Each reads a step of `ins.quanta`, so the value is the ladder's and changes if the ladder does. The quanta are in rem, so the 29 and the 13 hold at a root of 16 px; a user who enlarges the browser's text enlarges the studio with it, as the kit intends.

```json
{
  "ins": {
    "size": {
      "control": {
        "$value": "{ins.quanta.lu.29}",
        "$description": "The studio's controls are denser than the kit's: 29 px, the ladder's step next to its old 28, by ruling 9."
      }
    },
    "font": {
      "size": {
        "md": {
          "$value": "{ins.quanta.fi.13}",
          "$description": "The studio's text is 13 px in every control, so the size the inputs and rows read comes down to the labels' step, by ruling 9."
        }
      }
    }
  }
}
```

The density was not checked by eye: no stylesheet was built and no page opened in this lane. That the two steps give 29 and 13 px is read from `tokens/scales.tokens.json` (`lu.29` = 1.8125 rem, `fi.13` = 0.8125 rem).
