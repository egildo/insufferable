# Changelog

## 0.5.1 — 2026-12-21

- **`insufferable build` runs from the package again.** Since 0.3.0 the theme imports `scripts/palette.mjs`, and the package's `files` left it out, so 0.4.0 and 0.5.0 stopped on the first build with `ERR_MODULE_NOT_FOUND` in every app that installed them. It is shipped now, and a test holds that every script a shipped script imports is shipped too.

## 0.5.0 — 2026-12-20

- **The house serif is IBM Plex Serif, and code has a font of its own, Geist Mono.** The display and the title, `h1` and `h2`, are set in Plex Serif at 500 where they were set in Fraunces; code, `samp`, `pre`, a log's time and a property's name are set in Geist Mono where they took the platform's own monospace. An app that uses the kit's fonts sees a different serif and a real monospace. Its `fonts/` folder changes too: the `fraunces-*.woff2` files are gone, and `ibm-plex-serif-*.woff2`, at one weight, and `geist-mono-*.woff2`, variable, come, upright and italic, in five and six character sets. An app that names its own serif or monospace in its config keeps it.
- **Code takes the weight of the text around it.** Geist Mono ships every weight from 100 to 900, so code in bold text or in a heading is drawn in a true face of that weight, not thickened by the browser.
- **A property's name is in the code style.** `ins.properties.name` reads `ins.typography.code` where it set only the monospace over the label style, so the name is now regular, 400, where it was medium, 500, at the same 13 px, with the normal line, 1.5, where it had the snug one.
- **A text style's letter spacing is read.** `@toghen/postcss` 0.2.1 writes it beside the `font` shorthand wherever an element reads a style, so the display and the title are tracked −0.5px, as their tokens always said, and the caps 0.5px. The test of what is declared and never read passes.
- **The library's drawings follow the browser.** The log line's time, a property row's name and a choice row's description are drawn in the code style, and the display and the title in Plex Serif Medium, the weight the browser draws. `@toghen/figma` 0.1.22 starts `figcraft-cli` headless by itself, so `scripts/figcraft-cli.sh` is removed: given the same flags twice, `figcraft-cli` would not start. The tracked library, `figcraft/insufferable.figcraft`, is synced: three layers it held changed, the breadcrumb's current label and the toast's two members, are written from the drawings again, and a second plan asks for nothing.
- **Smaller.** The package is about 928 000 bytes packed, where it was 1 228 272: the serif's one static weight weighs less than a variable font with every axis, and no woff fallback is shipped.

## 0.4.0 — 2026-12-19

- **A key is a keycap.** `<kbd>` is drawn as a cap, by its own stylesheet and its own tokens, `ins.kbd`; a `<kbd>` that holds one `<kbd>` per key is a chord, and only the inner ones are drawn. No class, no script. It left the monospace of `code`, `samp` and `pre`, so a page that wrote a key in running text changes its look: the cap is `size.icon` (21 px) tall, taller than a line of small print.
- **Every element has a document beside its code,** `src/components/<element>.md`, and the package ships them. A basic element's document has the same eleven headings, from what the element writes to what is not built; its figures follow their tokens, and a test holds both.
- **Every stylesheet has a page of its name in `dev/`,** on one frame, `dev/page.css` and `dev/page.js`: the scheme, the direction and the theme are three switches on every page, the markup stands under every sample, and every command is written to one log. A basic element's page has seven sections, from its anatomy to its events. New pages: `count`, `kbd`, `log`, `meter`. The index is a map of the three groups; the demo takes the frame, and with it the theme, so the themed page, `dev/theme.html`, is removed.
- **Six tests hold the standard,** in `test/standard.test.ts`: a page for every stylesheet, a document for every basic element, its headings, no colour by hand on a page, every figure agreeing with its token, every class variant a row of its page's state table, the seven sections.
- **Corrected in the documents, against the code.** A dialog that is not modal is opened by the app's script with `show()`: the platform has no `show` command. A tab or a toolbar button with `aria-disabled="true"` still sends its command when clicked; only the default refuses it. A group of disclosures that share a `name` keeps at most one open, and the reader may close them all.
- **The drawings, and the library synced.** The count and the key have a component file; the field's draws the select and the textarea beside the input, on a new axis, `control`, so its eight members of before are gone and an instance of one loses its variant. The log line's time is drawn in the sans: FigCraft has no font for `ui-monospace`. `pnpm figcraft` starts FigCraft without a window through `scripts/figcraft-cli.sh`.
- **Mended in the kit.** A checkbox or a radio keeps its size beside a label that wraps. A field is as tall as a button, `size.control` (34 px): its edge comes out of its padding, so its text stands 1 px nearer the edge, and a list box is 2 px shorter. A list disabled by `aria-disabled` greys its options, and a disabled field its placeholder. A menu item under the pointer takes the sunk ground, which shows in dark where the fill did not; the menu's separator is drawn across it; the menu writes its label again each time it opens. The tooltip is no wider than its token, `size.measure.1` (199 px). A pane's header grows with what wraps in it. A hidden button is not drawn. The icon warns once of a name it does not ship. A chip's remove button, held down, takes the deep fill.
- **A `commandfor` the app wrote stands,** in the toolbar, the tabs and the table: each element rewrites only the one it wrote itself. The toolbar and the tabs follow `aria-controls` when it changes.
- **The contrast gate holds eleven more pairs:** the focus ring on the raised, the sunk and the deep grounds, and the callout's text, links and bar on its danger and warn tints. An app's theme that sets `warnTint` is now measured on it.
- **A key in a chord stands apart from the sign,** by `kbd.chord.gap`, and a chord wraps between its keys.
- **The frame.** A state table wider than the page scrolls in a region with a name and a tab stop. A column takes the class `fill` to give its children its width. The frame's rules reach only the header it writes.
- **The studio benchmark,** `dev/studio.html`, is drawn in one shadow root, names the studio piece each block stands for, and lists what the kit's parts could not do.

## 0.3.0 — 2026-12-18

- **The tokens are in four layers, and eleven rules hold them.** Primitives, scales, roles and elements: an element's token is an alias of a role or of a scale, reads its own family, is keyed by a logical property, and nests its sub-elements. A stylesheet reads tokens of its own element only, and names no colour but `currentColor` and no easing by keyword but `linear`. `test/rules.test.ts` holds the rules and names the token that breaks one.
- **Breaking: names changed.** An app that sets one of these custom properties, or overrides the token behind it, renames it. A sub-element that was only nested, as `ins.dialogHeader` to `ins.dialog.header`, changed its token's path and not its custom property.

  | Was | Is |
  |---|---|
  | `--ins-color-text-3` | `--ins-color-text-disabled` |
  | `--ins-border-inset` · `outset` | `--ins-ring-inset` · `outset` |
  | `--ins-size-hint` | `--ins-size-measure-1` |
  | `--ins-size-toast` · `list` · `side` · `dialog-small` | `--ins-size-measure-2` |
  | `--ins-size-measure` · `side-max` | `--ins-size-measure-3` |
  | `--ins-size-dialog-large` | `--ins-size-measure-4` |
  | `--ins-motion-hint-hide` | `--ins-motion-fast` |
  | `--ins-motion-toast` | `--ins-motion-medium` |
  | `--ins-motion-hint-show` · `drawer` | `--ins-motion-slow` |
  | `--ins-typography-tag` | `--ins-typography-caps` |
  | `--ins-typography-dock` | `--ins-typography-caption` |
  | `--ins-icon-button-…` | `--ins-button-icon-…` |
  | `--ins-avatars-…` | `--ins-avatar-stacked-…` |
  | `--ins-breadcrumb-current-…` | `--ins-breadcrumb-page-…` |
  | `--ins-toasts-…` | `--ins-toast-region-…` |
  | `--ins-…-border-bottom-…`, on the table and the tabs | `--ins-…-border-block-end-…` |
  | `--ins-spinner-border-top-color` | `--ins-spinner-border-block-start-color` |
  | `--ins-log-time-font-family` | `--ins-log-time-font` |

- **New roles.** The focus ring, `ins.ring`: colour, width and two offsets, read by every outline. Five colours: `text.disabled`, `fillDeep`, `sunk`, `pasteboard` and `okTint`, the grounds measured for contrast with the text they carry. Three text styles: `caps`, `caption` and `code`. Four measures, `ins.size.measure.1` to `4`, in place of a width named after each surface. Three paces, `ins.motion.fast`, `medium` and `slow`, and one easing, `ins.motion.ease`. The sizes `icon`, `iconLarge` and `grip`, and the steps `space.0`, `border.0` and `radius.0` for nothing.
- **A placeholder is the quieter text,** `text.2`, and no longer the disabled grey, so it keeps 4.5:1. It is the one value that changed among the custom properties that kept their names.
- **Every token says what it is for.** A description on each role, each step of a scale and each group of an element; the palette's steps are described by `pnpm palette`, from words kept in its config, and an app's generated palette carries them too.
- **An app's override of a palette step that its palette does not hold stops the build,** naming the path and the steps that exist.
- **Toghen moved:** `@toghen/postcss` 0.2.0 and `@toghen/lib` 0.2.2. The stylesheet they write is the same, byte for byte.

## 0.2.0 — 2026-12-18

- **An app may live in one shadow root, and the kit goes with it.** The tokens, the page's text and the button rules are written on `:root, :host`; the build writes `fonts.css`, the faces alone, for the document to link, and the package exports it; the shell, the tree, the table and the calendar look in their own tree. `dev/shadow.html` is the proof. Nothing changes for an app in a document.

## 0.1.2 — 2026-11-07

- **The workflow takes its pnpm from `packageManager`.** The 0.1.1 run stopped at the pnpm setup, which refused a second version named in the workflow, so 0.1.1 is a tag with no package behind it. Nothing else changed.

## 0.1.1 — 2026-11-07

- **Released by tag.** A tag `vX.Y.Z` publishes to npm from the GitHub mirror, with provenance; `scripts/release.sh` checks that `package.json`, the tag and this file name one version, then pushes. Codeberg is the source and one push reaches both remotes.
- **A licence, MIT**, and `package.json` names the repository, the homepage and where to file a bug.

## 0.1.0 — 2026-11-07

Published by hand, the first version.

- **Elements.** Calendar, combobox, icon, menu, shell, splitter, table, tabs, toolbar, tooltip and tree as web components, with the helpers an app's own element imports: keys, commands, dates, colour.
- **One stylesheet from W3C design tokens**, resolved by Toghen and written with `@toghen/postcss`, in the layers `ins.tokens`, `ins.base` and `ins.components`, light and dark by `light-dark()`.
- **An app is wired from one `insufferable.config.json`.** `insufferable init` writes a starter; `insufferable build` composes the app's resolver over the system's, generates its palette from a brand hue, writes its stylesheet, fonts, scripts and types, and stops by name on a mistake: an unknown key, a bad prefix or icon name, a missing file, an `ins.*` token the system does not define.
- **Icons are a font cut from SVG**, Tabler's outlines through unstroke, each icon's name a ligature so it reads in Figma and FigCraft. An app names the icons it uses, adds its own SVGs beside its config, and gets `<prefix>-icons` in woff2 and TTF.
- **The FigCraft library** is synced from the tokens and the component files with `@toghen/figma`.
