# insufferable — Guide

How to use insufferable in an app, and how to make it look like the app's own. The reasons it is built this way are in [specs.md](./specs.md); this is the practice. Each element is told by its document, `src/components/<element>.md`, beside its code, and shown by its page, `dev/<element>.html`: every stylesheet has a page of its name, which a test holds. In a clone, run `pnpm install` and `pnpm build`, serve the folder and open `dev/index.html`. The pages, `specs.md` and the example are in [the repository](https://codeberg.org/egildo/insufferable) and not in the package.

Install it from npm, Node 24 or later:

```sh
npm install insufferable
```

The method behind the practice, and how to write an element of your own in the same manner, is [manual.md](./manual.md).

## Use it as it is

Link the stylesheet and import the scripts of the elements the page uses.

```html
<link rel="stylesheet" href="node_modules/insufferable/dist/insufferable.css">
<script type="module" src="node_modules/insufferable/dist/components/tabs.js"></script>
```

Most of the system is native markup with a class: `<button class="solid">`, `<div role="note" class="danger">`, `<fieldset class="segmented">`. A custom element, such as `<insufferable-tabs>`, is only there where script is needed, and wraps native markup that works without it. An element takes attributes in and sends commands out, and it never keeps your state: see the element contract in specs.md. Which control to use, and how to do a thing in plain HTML that needs no kit, is in the [recipes](https://codeberg.org/egildo/insufferable/src/branch/main/docs/recipes/README.md), in the repository and not in the package.

Some are markup alone, with no script. `<small class="tag">String</small>` is a kind beside a name. `<small class="status ok"></small> Synced` is a status mark, `ok`, `warn`, `danger`, `off` or `new`, and its word; inside the mark the word is read and not shown. `<data value="3">3</data>` after the name of a button, a tab, a summary, a label, a legend, a heading in a `<header>` or a tree row's name is a count. `<kbd>Esc</kbd>` is a key, and `<kbd><kbd>Ctrl</kbd>+<kbd>P</kbd></kbd>` a chord. `<hr>` is a break. A row of buttons with one tab stop is `<insufferable-toolbar>`, with its script, `components/toolbar.js`: a button in it with `aria-pressed` toggles, and one with `aria-expanded` and `aria-controls` shows and hides what it names.

The page follows the system's colour scheme, light or dark, with no script. To choose the scheme in your app, set `color-scheme` on the page or on any container: `html { color-scheme: dark; }`, or `light`, or `light dark` for the system's. Every role follows it, a subtree included, but a container that only sets the scheme keeps the page's ground and words around it. A dark panel on a light page paints its own: `<aside style="color-scheme: dark; background: var(--ins-color-surface); color: var(--ins-color-text-1)">`. A switch is your state: it sets that one property, however you keep the choice.

**An app in a shadow root.** An app that hosts someone else's document may live whole in one shadow root, to keep its chrome and the document apart, and the kit goes with it. Adopt the stylesheet in the root, once, and link `fonts.css` in the document, since no browser draws with a face that is declared in a shadow root:

```html
<link rel="stylesheet" href="node_modules/insufferable/dist/fonts.css">
```

In a module, for its `await`:

```js
const at = new URL('./node_modules/insufferable/dist/insufferable.css', document.baseURI).href;
const sheet = new CSSStyleSheet({ baseURL: at }); // where the addresses of its fonts start from
sheet.replaceSync(await (await fetch(at)).text());
root.adoptedStyleSheets = [sheet];
```

The shorter way, `import sheet from '…/insufferable.css' with { type: 'css' }`, is the platform's own, and Safari does not have it yet.

Your own rules go in a stylesheet adopted after ours, on `:host` where a page would say `:root` or `html`. Commands are heard at the shadow root, and not at the document. What you slot into the root inherits from the host and from every ancestor of its slot, until you cut it there. [`dev/shadow.html`](./dev/shadow.html) is the kit whole in one shadow root, and shows the cut.

## Make it yours, in three steps up

**1. Override a few values.** An app's own CSS after the stylesheet wins over every layer of ours, with no `!important`. Set a role, and with the accent its four companions, or what is chosen, hovered and pressed stays ultramarine:

```css
:root {
  --ins-color-accent: light-dark(#9a3d12, #f0a070);
  --ins-color-accent-strong: light-dark(#7c2f0b, #f5b88f); /* under the pointer */
  --ins-color-accent-deep: light-dark(#5f2308, #fad0b3); /* pressed */
  --ins-color-accent-tint: light-dark(#fbeee6, #4a2412); /* the ground of what is chosen */
  --ins-color-on-accent: light-dark(#ffffff, #1c1a18); /* the words on the accent */
  --ins-radius-1: 0;
}
```

This costs nothing, and measures nothing: you check the contrast yourself. [`dev/demo.html`](./dev/demo.html) is restyled this way when its Theme switch is turned: the switch is on every page of `dev/`.

**2. Write a config.** One file holds your choices, and the build does the rest. In a new folder, `init` writes a starter config, an empty `icons/` folder and a page to look at, and refuses if a config is already there:

```sh
npx insufferable init
npx insufferable build
```

Serve the folder to look at the page, as with `python3 -m http.server`: opened as a file, Chrome and Safari do not run its scripts.

The config is `insufferable.config.json`, beside your page. [`examples/app`](./examples/app) has this one, which names two files of its own, `shape.tokens.json` and `icons/quince-mark.svg`: copy them with it, or leave out `tokens` and `quince-mark`.

```json
{
  "prefix": "quince",
  "icons": ["check", "chevron-down", "quince-mark", "search", "settings", "x"],
  "theme": {
    "brand": { "hue": 38, "lock": "#9a3d12" },
    "neutral": { "hue": 80, "chroma": 0.005 },
    "fonts": { "serif": "Georgia" }
  },
  "tokens": ["shape.tokens.json"]
}
```

Every key may be left out, and a config of `{}` builds our own look in your folder. Every path is read from the config's folder. `npx insufferable build` takes the config in the current folder; name another as its argument.

- **`prefix`** names your elements: `quince-tabs` for `insufferable-tabs`, in the stylesheet and in the scripts. It is lower case letters and digits, starting with a letter. Custom properties, tokens, commands and classes keep their names. If you change it later, rename the elements in your pages, your own CSS and your scripts too: the build does not read them, and says nothing.
- **`theme`** is your palette, fonts and colour roles, generated on every build into `theme/` beside the config. The brand is a hue, and optionally a colour pinned to the `600` step. The neutral is the hue and chroma of the grey: a trace of chroma, near 0.005, is the difference between a dead grey and a paper. The fonts are family names, each followed by the system's fallbacks; you load the faces, and the build only writes the names.
- **`tokens`** lists token files of yours, which win over ours. They can change the ladder, the radii and the type, but not a colour role: a role is written once for each scheme, in `light` and in `dark`, and one in a file listed here changes nothing, without a word from the build. Override our tokens by their own paths, and put a token of your own in a group of your own: `acme.card.padding` becomes a custom property, and a new path under `ins` stops the build.
- **`light`** and **`dark`** list partial files for one scheme. Each names only the roles it changes, and wins over ours and over the generated theme's in that scheme.
- **`icons`** names the icons you ship, below.
- **`out`** is where the build writes, when not beside the config. `theme/` stays beside the config.

The theme is measured. The build checks the pairs of colours listed in `src/color.ts`, in light and dark: 4.5:1 for text, 3:1 for the edge of a control. A basic element's document lists the pairs it owes under "Contrast"; a pair the list does not hold is not gated. A brand colour that falls short moves along its ramp, darker in light and lighter in dark, and the build says how far. A colour in a file of yours is measured as it ends up, and is never moved: if a pair falls short the build stops. What you write in your own CSS, and an element's token you point at another role, nobody measures but you.

**What the build writes,** always in this shape, so your page always imports from the same place:

```
insufferable.resolver.json    generated: do not edit
theme/                        generated, when the config has a theme
insufferable.css
fonts.css                     the faces alone, for the document of an app in a shadow root
fonts/
  quince-icons.woff2          the icon font, for the browser
  quince-icons.ttf            the icon font, to install
  archivo-*.woff2, ibm-plex-serif-*.woff2, geist-mono-*.woff2
components/
  tabs.js, tabs.d.ts          every element, under your prefix
color.js, commands.js, dates.js, elements.js, keys.js, each with its .d.ts
icons.js, icons.d.ts          your icons, or ours when you name none
```

```html
<link rel="stylesheet" href="insufferable.css">
<script type="module" src="components/tabs.js"></script>
```

**A mistake stops the build,** and the message names it. A mistake in the config stops it before anything is written; a token path, once the tokens are read, stops it before the stylesheet.

- **An unknown key:** the key, and the keys it accepts.
- **A token file that is not there:** its path, as read from the config's folder.
- **A token under `ins` that the system does not define,** as `ins.radius.3`: the path and the file, and the rule that a path under `ins` must exist in the system and that your own tokens take your own group.
- **A value that cannot be read, or that points at no token:** the token, and your files that write it.
- **A prefix or an icon name that cannot be one:** the value and the rule.
- **An icon that is neither Tabler's nor a file of yours:** its name.
- **A drawing of yours off the 24px grid:** the icon and its file.
- **A theme whose brand cannot hold the contrast:** each pair that falls short, and the theme is refused.
- **A colour of yours that breaks a pair:** the scheme, the two roles, the file that sets each, the ratio and what is owed. A see-through colour in one of these roles stops the build too, since nobody can say what is behind it, and so does `currentColor`, which has no value until it is used.
- **A `resolver` beside other keys:** that your own resolver replaces the composed one, and the other keys do not apply.

**Your icons.** The system ships the icons its elements use, by Tabler's names. `icons` replaces that list with yours, plus five our elements draw for themselves: `arrow-down`, `arrow-up`, `chevron-left`, `chevron-right` and `selector`. A name Tabler has is Tabler's icon. Any other name is a file of yours, `icons/<name>.svg` beside the config, wherever `out` points: strokes on a 24px grid, `viewBox="0 0 24 24"`, as Tabler draws them, with `stroke="currentColor"` and no fill. A file of yours wins over a Tabler icon of the same name. The build draws every icon at your `ins.border.icon` weight, writes `<quince-icon name="quince-mark">` into the stylesheet and lists your icons in `icons.js`, so the icon element warns against your icons and not ours. A name is lower case letters and digits with single hyphens between them.

**The icon font, for a designer.** The font is named after your prefix, `<prefix>-icons`, so it never collides with Tabler's own font or with another app's on the same Mac. To name icons in FigCraft or Figma, install `fonts/<prefix>-icons.ttf`: open it in Font Book and choose Install. Then set a text layer's font to `quince-icons` and type an icon's name: each name is a ligature, and `search` typed in the font is the magnifying glass. Install the file again when the weight or the list of icons changes.

**3. Name your own resolver,** when the config cannot say what you need. Say so in the config, with nothing beside it but `out`:

```json
{ "resolver": "my.resolver.json" }
```

The build then reads your W3C Resolver document as it is, composes nothing and generates no theme. The document keeps the name `insufferable`, since the stylesheet refers to every token by it, and it carries the prefix and the icons in its own extension, `"$extensions": { "dev.insufferable": { "prefix": "quince", "icons": ["search"] } }`. You then keep what the config kept for you: the paths into our package, the theme modifier, and the icon font's name, `ins.font.family.icon` set to `<prefix>-icons`, which the build checks. The checks on token paths and on contrast hold here too. A theme the config made does not come along as it is, since only the generator may add a step to the palette: copy the files of `theme/` to ones of your own, put the palette under a group of yours, and name its steps by that group, `{quince.brand.600}` for `{palette.brand.600}`. Most apps never need this.

## What you may change

- **Any role or step of a scale** by its token: the colours under `ins.color`, the text styles `ins.typography`, the focus ring `ins.ring`, and the steps of `ins.space`, `ins.radius`, `ins.border`, `ins.size`, `ins.motion`, `ins.shadow` and `ins.font`.
- **The ladder.** Every dimension is cut from `ins.quanta`, the Fibonacci and Lucas numbers in rem. Change what a step names, not the numbers.
- **A token of one element,** as `ins.button.borderRadius`, where one element alone should differ. It stays an alias: point it at another step, and write no literal.
- **The weight of the icons,** `ins.border.icon`, the stroke on their 24px grid (1.5 by default). The build draws the icon font from the icons' SVGs at that weight, so an app's own build gets the weight it chose.
- **The icons themselves,** by name, Tabler's or your own SVGs.
- **The prefix of the elements,** and with it the name of the icon font.
- **Tokens of your own,** in a group of your own.
- **The density,** by two custom properties on your root or your shadow root's host: `--ins-size-control: var(--ins-quanta-lu-29)` and `--ins-font-size-md: var(--ins-quanta-fi-13)` give a button 29px of height, a field half a pixel more, and text at 13px. The page's text style is written on `body` and the host, not on the root, so the rem stays the reader's and nothing else shrinks with the text. The default stays 34px and 16px.
- **The ink,** `ink`, `inkStrong`, `inkDeep` and `onInk`: the ground of the main action, the solid button, at rest, under the pointer and pressed, and the text on it. Set all four: one you leave out stays the house's, and the button turns grey when it is pressed. The accent is for what is selected, focused, pressed and linked, so a brand colours the selection, not the main action.

**A brand near red.** The focus ring is the accent, and a refused field is edged in the danger's red. Under a terracotta, a coral or a wine the two look alike, and nobody can tell the box that was refused from the one that has the focus. Put the ring in the ink, in your stylesheet or as `ins.ring.color` in a token file of yours, as [the example app](https://codeberg.org/egildo/insufferable/src/branch/main/examples/app/shape.tokens.json) does:

```css
:root, :host { --ins-ring-color: var(--ins-color-text-1); }
```

A plain note is tinted with the accent too, so beside such a red it reads as a danger. Make it grey:

```css
:root, :host {
  --ins-callout-background-color: var(--ins-color-fill);
  --ins-callout-border-inline-start-color: var(--ins-color-line-strong);
}
```

What you should keep: a role with its companions (the accent with its strong, deep and tint, and the text on it), since they are named apart so that each pair can be measured, and the names of tokens, for the FigCraft files.

## Not yet

A FigCraft library built from an app's own tokens; an app's own stylesheets passed through the build.
